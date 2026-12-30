'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { exigirSesion, exigirRol } from '@/lib/auth';
import { PERMISOS } from '@/lib/roles';
import { limpiarHtml, limpiarTexto, limpiarHtmlAnuncio } from '@/lib/sanitize';
import { slugify, slugConSufijo, desdeInputLocal } from '@/lib/utils';
import { avisarPublicacion } from '@/lib/webhooks';
import type { ArticleStatus } from '@/types/db';

export type Resultado = { ok: boolean; mensaje: string; id?: string; slug?: string };

function refrescarPortal(slug?: string) {
  revalidatePath('/', 'layout');
  revalidatePath('/admin/noticias');
  if (slug) revalidatePath(`/noticia/${slug}`);
}

/* =========================================================
 * NOTICIAS
 * =======================================================*/

export async function guardarNoticia(_previo: Resultado | null, datos: FormData): Promise<Resultado> {
  const perfil = await exigirSesion();
  const supabase = await createClient();

  const id = (datos.get('id') as string) || null;
  const titulo = limpiarTexto(datos.get('title') as string);
  if (titulo.length < 8) {
    return { ok: false, mensaje: 'El titular debe tener al menos 8 caracteres.' };
  }

  const estadoPedido = (datos.get('status') as ArticleStatus) || 'draft';
  // Un redactor no puede publicar ni programar: su trabajo pasa a revisión.
  const estado: ArticleStatus = PERMISOS.publicar(perfil.role)
    ? estadoPedido
    : estadoPedido === 'draft'
      ? 'draft'
      : 'review';

  const programada = desdeInputLocal((datos.get('scheduled_at') as string) || '');
  const publicadaManual = desdeInputLocal((datos.get('published_at') as string) || '');

  let slug = slugify((datos.get('slug') as string) || titulo);
  if (!slug) slug = slugConSufijo('noticia');

  // Garantiza unicidad del slug
  const { data: choque } = await supabase.from('articles').select('id').eq('slug', slug).maybeSingle();
  if (choque && (choque as { id: string }).id !== id) slug = slugConSufijo(slug);

  const categoriaId = (datos.get('category_id') as string) || null;

  const registro = {
    title: titulo,
    slug,
    dek: limpiarTexto(datos.get('dek') as string) || null,
    body: limpiarHtml(datos.get('body') as string),
    category_id: categoriaId || null,
    author_name: limpiarTexto(datos.get('author_name') as string) || 'Equipo Editorial Mundo Paisa',
    status: estado,
    scheduled_at: estado === 'scheduled' ? programada : null,
    published_at:
      estado === 'published'
        ? publicadaManual ?? new Date().toISOString()
        : estado === 'scheduled'
          ? null
          : publicadaManual,
    cover_url: (datos.get('cover_url') as string) || null,
    cover_alt: limpiarTexto(datos.get('cover_alt') as string) || null,
    cover_credit: limpiarTexto(datos.get('cover_credit') as string) || null,
    is_breaking: datos.get('is_breaking') === 'on',
    is_sponsored: datos.get('is_sponsored') === 'on',
    video_url: (datos.get('video_url') as string) || null,
    video_vertical: datos.get('video_vertical') === 'on',
    seo_title: limpiarTexto(datos.get('seo_title') as string) || null,
    seo_description: limpiarTexto(datos.get('seo_description') as string) || null,
    canonical_url: (datos.get('canonical_url') as string) || null,
    source_name: limpiarTexto(datos.get('source_name') as string) || null,
    source_url: (datos.get('source_url') as string) || null,
    corrections: limpiarTexto(datos.get('corrections') as string) || null,
  };

  let noticiaId = id;

  if (id) {
    const { error } = await supabase.from('articles').update(registro).eq('id', id);
    if (error) return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };
  } else {
    const { data, error } = await supabase
      .from('articles')
      .insert({ ...registro, author_id: perfil.id })
      .select('id')
      .single();
    if (error) return { ok: false, mensaje: `No se pudo crear: ${error.message}` };
    noticiaId = (data as { id: string }).id;
  }

  // Etiquetas
  const etiquetas = ((datos.get('tags') as string) || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 12);

  if (noticiaId) {
    await supabase.from('article_tags').delete().eq('article_id', noticiaId);
    for (const nombre of etiquetas) {
      const slugEtiqueta = slugify(nombre);
      if (!slugEtiqueta) continue;
      const { data: existente } = await supabase
        .from('tags').select('id').eq('slug', slugEtiqueta).maybeSingle();

      let tagId = (existente as { id: string } | null)?.id;
      if (!tagId) {
        const { data: nueva } = await supabase
          .from('tags').insert({ name: nombre, slug: slugEtiqueta }).select('id').single();
        tagId = (nueva as { id: string } | null)?.id;
      }
      if (tagId) await supabase.from('article_tags').insert({ article_id: noticiaId, tag_id: tagId });
    }
  }

  if (estado === 'published' && noticiaId) {
    await avisarPublicacion({ id: noticiaId, title: titulo, slug, published_at: registro.published_at });
  }

  refrescarPortal(slug);
  revalidatePath(`/admin/noticias/${noticiaId}`);

  return {
    ok: true,
    mensaje: id ? 'Cambios guardados.' : 'Noticia creada.',
    id: noticiaId ?? undefined,
    slug,
  };
}

export async function cambiarEstadoNoticia(id: string, estado: ArticleStatus): Promise<Resultado> {
  const perfil = await exigirSesion();
  if (!PERMISOS.publicar(perfil.role) && estado !== 'draft' && estado !== 'review') {
    return { ok: false, mensaje: 'Tu rol no puede publicar ni archivar noticias.' };
  }

  const supabase = await createClient();
  const cambios: Record<string, unknown> = { status: estado };
  if (estado === 'published') cambios.published_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('articles').update(cambios).eq('id', id).select('id,title,slug,published_at').maybeSingle();
  if (error) return { ok: false, mensaje: error.message };

  if (estado === 'published' && data) {
    const n = data as { id: string; title: string; slug: string; published_at: string | null };
    await avisarPublicacion(n);
  }

  refrescarPortal();
  return { ok: true, mensaje: `Estado actualizado a «${estado}».` };
}

/** Envía a la papelera (borrado reversible). */
export async function enviarAPapelera(id: string): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { error } = await supabase
    .from('articles')
    .update({ deleted_at: new Date().toISOString(), status: 'archived' })
    .eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  refrescarPortal();
  return { ok: true, mensaje: 'Noticia enviada a la papelera.' };
}

export async function restaurarNoticia(id: string): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { error } = await supabase
    .from('articles')
    .update({ deleted_at: null, status: 'draft' })
    .eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  refrescarPortal();
  return { ok: true, mensaje: 'Noticia restaurada como borrador.' };
}

export async function eliminarDefinitivamente(id: string): Promise<Resultado> {
  await exigirRol(['admin']);
  const supabase = await createClient();
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  refrescarPortal();
  return { ok: true, mensaje: 'Noticia eliminada definitivamente.' };
}

/* =========================================================
 * CARRUSEL
 * =======================================================*/

export async function guardarCarrusel(ids: Array<string | null>): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  for (let i = 0; i < 5; i++) {
    const { error } = await supabase
      .from('featured_slots')
      .upsert({ position: i + 1, article_id: ids[i] ?? null, updated_at: new Date().toISOString() });
    if (error) return { ok: false, mensaje: error.message };
  }

  revalidatePath('/');
  return { ok: true, mensaje: 'Carrusel actualizado.' };
}

/* =========================================================
 * ÚLTIMA HORA
 * =======================================================*/

export async function guardarUltimaHora(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const id = (datos.get('id') as string) || null;
  const registro = {
    text: limpiarTexto(datos.get('text') as string),
    url: (datos.get('url') as string) || null,
    article_id: (datos.get('article_id') as string) || null,
    position: Number(datos.get('position') ?? 0),
    is_active: datos.get('is_active') === 'on',
    expires_at: desdeInputLocal((datos.get('expires_at') as string) || ''),
  };

  if (registro.text.length < 5) return { ok: false, mensaje: 'El titular es demasiado corto.' };

  const { error } = id
    ? await supabase.from('breaking_items').update(registro).eq('id', id)
    : await supabase.from('breaking_items').insert(registro);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Titular de última hora guardado.' };
}

export async function eliminarUltimaHora(id: string): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { error } = await supabase.from('breaking_items').delete().eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Titular eliminado.' };
}

/* =========================================================
 * CATEGORÍAS
 * =======================================================*/

export async function guardarCategoria(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const id = (datos.get('id') as string) || null;
  const nombre = limpiarTexto(datos.get('name') as string);
  if (nombre.length < 3) return { ok: false, mensaje: 'El nombre es demasiado corto.' };

  const registro = {
    name: nombre,
    slug: slugify((datos.get('slug') as string) || nombre),
    description: limpiarTexto(datos.get('description') as string) || null,
    color: (datos.get('color') as string) || '#0B3021',
    position: Number(datos.get('position') ?? 0),
    show_in_menu: datos.get('show_in_menu') === 'on',
    is_active: datos.get('is_active') === 'on',
    seo_title: limpiarTexto(datos.get('seo_title') as string) || null,
    seo_description: limpiarTexto(datos.get('seo_description') as string) || null,
  };

  const { error } = id
    ? await supabase.from('categories').update(registro).eq('id', id)
    : await supabase.from('categories').insert(registro);

  if (error) {
    return {
      ok: false,
      mensaje: error.code === '23505' ? 'Ya existe una categoría con esa URL.' : error.message,
    };
  }

  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Categoría guardada.' };
}

/**
 * Elimina una categoría reasignando sus noticias.
 * Si no se indica destino, las noticias quedan sin categoría.
 */
export async function eliminarCategoria(id: string, destinoId: string | null): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const { error: errorReasignar } = await supabase
    .from('articles')
    .update({ category_id: destinoId })
    .eq('category_id', id);
  if (errorReasignar) return { ok: false, mensaje: errorReasignar.message };

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return { ok: false, mensaje: error.message };

  revalidatePath('/', 'layout');
  return {
    ok: true,
    mensaje: destinoId
      ? 'Categoría eliminada y sus noticias reasignadas.'
      : 'Categoría eliminada. Sus noticias quedaron sin sección.',
  };
}

export async function reordenarCategorias(orden: string[]): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  for (let i = 0; i < orden.length; i++) {
    const { error } = await supabase.from('categories').update({ position: i }).eq('id', orden[i]);
    if (error) return { ok: false, mensaje: error.message };
  }
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Orden del menú actualizado.' };
}

/* =========================================================
 * BLOQUES DEL HOME
 * =======================================================*/

export async function reordenarBloques(orden: string[]): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  for (let i = 0; i < orden.length; i++) {
    const { error } = await supabase.from('home_blocks').update({ position: i }).eq('id', orden[i]);
    if (error) return { ok: false, mensaje: error.message };
  }
  revalidatePath('/');
  return { ok: true, mensaje: 'Orden de la portada actualizado.' };
}

export async function alternarBloque(id: string, activo: boolean): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { error } = await supabase.from('home_blocks').update({ is_active: activo }).eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/');
  return { ok: true, mensaje: activo ? 'Bloque activado.' : 'Bloque desactivado.' };
}

export async function guardarBloque(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const id = datos.get('id') as string;

  const { error } = await supabase
    .from('home_blocks')
    .update({
      title: limpiarTexto(datos.get('title') as string),
      category_id: (datos.get('category_id') as string) || null,
      settings: {
        cantidad: Number(datos.get('cantidad') ?? 4),
        columnas: Number(datos.get('columnas') ?? 4),
      },
    })
    .eq('id', id);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/');
  return { ok: true, mensaje: 'Bloque actualizado.' };
}

/* =========================================================
 * PUBLICIDAD
 * =======================================================*/

export async function guardarAnuncio(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const id = (datos.get('id') as string) || null;

  const registro = {
    name: limpiarTexto(datos.get('name') as string),
    slot: datos.get('slot') as string,
    image_url: (datos.get('image_url') as string) || null,
    html: limpiarHtmlAnuncio(datos.get('html') as string) || null,
    link_url: (datos.get('link_url') as string) || null,
    alt: limpiarTexto(datos.get('alt') as string) || null,
    start_at: desdeInputLocal((datos.get('start_at') as string) || ''),
    end_at: desdeInputLocal((datos.get('end_at') as string) || ''),
    is_active: datos.get('is_active') === 'on',
  };

  if (!registro.name) return { ok: false, mensaje: 'Ponle un nombre a la campaña.' };
  if (!registro.image_url && !registro.html) {
    return { ok: false, mensaje: 'Sube una imagen o pega el código del anuncio.' };
  }

  const { error } = id
    ? await supabase.from('ads').update(registro).eq('id', id)
    : await supabase.from('ads').insert(registro);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Campaña guardada.' };
}

export async function eliminarAnuncio(id: string): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { error } = await supabase.from('ads').delete().eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Campaña eliminada.' };
}

/* =========================================================
 * PÁGINAS INSTITUCIONALES
 * =======================================================*/

export async function guardarPagina(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const id = (datos.get('id') as string) || null;

  const registro = {
    slug: slugify(datos.get('slug') as string),
    title: limpiarTexto(datos.get('title') as string),
    body: limpiarHtml(datos.get('body') as string),
    seo_title: limpiarTexto(datos.get('seo_title') as string) || null,
    seo_description: limpiarTexto(datos.get('seo_description') as string) || null,
    is_active: datos.get('is_active') === 'on',
  };

  const { error } = id
    ? await supabase.from('pages').update(registro).eq('id', id)
    : await supabase.from('pages').insert(registro);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath(`/institucional/${registro.slug}`);
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Página guardada.' };
}

/* =========================================================
 * AJUSTES DEL SITIO
 * =======================================================*/

export async function guardarAjustes(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin']);
  const supabase = await createClient();

  const valor = {
    site_name: limpiarTexto(datos.get('site_name') as string),
    tagline: limpiarTexto(datos.get('tagline') as string),
    description: limpiarTexto(datos.get('description') as string),
    contact_email: limpiarTexto(datos.get('contact_email') as string),
    whatsapp: limpiarTexto(datos.get('whatsapp') as string),
    instagram: (datos.get('instagram') as string) || '',
    facebook: (datos.get('facebook') as string) || '',
    tiktok: (datos.get('tiktok') as string) || '',
    youtube: (datos.get('youtube') as string) || '',
    x: (datos.get('x') as string) || '',
    ga4_id: limpiarTexto(datos.get('ga4_id') as string),
    gtm_id: limpiarTexto(datos.get('gtm_id') as string),
    adsense_client: limpiarTexto(datos.get('adsense_client') as string),
    show_demo_badge: datos.get('show_demo_badge') === 'on',
  };

  const { error } = await supabase
    .from('settings')
    .upsert({ key: 'site', value: valor, is_public: true, updated_at: new Date().toISOString() });

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/', 'layout');
  return { ok: true, mensaje: 'Ajustes guardados.' };
}

/* =========================================================
 * USUARIOS
 * =======================================================*/

export async function actualizarUsuario(datos: FormData): Promise<Resultado> {
  await exigirRol(['admin']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: limpiarTexto(datos.get('full_name') as string),
      role: datos.get('role') as string,
      is_active: datos.get('is_active') === 'on',
      bio: limpiarTexto(datos.get('bio') as string) || null,
    })
    .eq('id', datos.get('id') as string);

  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/admin/usuarios');
  return { ok: true, mensaje: 'Usuario actualizado.' };
}

/* =========================================================
 * BUZÓN
 * =======================================================*/

export async function marcarMensajeLeido(id: string, leido: boolean): Promise<Resultado> {
  await exigirSesion();
  const supabase = await createClient();
  const { error } = await supabase.from('inbox_messages').update({ is_read: leido }).eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/admin/mensajes');
  return { ok: true, mensaje: 'Mensaje actualizado.' };
}

/* =========================================================
 * PUBLICACIÓN PROGRAMADA (disparo manual)
 * =======================================================*/

export async function publicarProgramadas(): Promise<Resultado> {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('publish_due_articles');
  if (error) return { ok: false, mensaje: error.message };
  refrescarPortal();
  const n = Number(data ?? 0);
  return {
    ok: true,
    mensaje: n ? `Se publicaron ${n} noticia(s) programada(s).` : 'No había noticias pendientes de publicar.',
  };
}

export async function irA(ruta: string) {
  redirect(ruta);
}
