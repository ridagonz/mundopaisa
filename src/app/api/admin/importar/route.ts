import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { perfilActual } from '@/lib/auth';
import { extraerDeUrl } from '@/lib/extraer';
import { redactarBorrador, iaConfigurada, proveedorIA } from '@/lib/ia';
import { limpiarHtml, limpiarTexto } from '@/lib/sanitize';
import { slugify, slugConSufijo } from '@/lib/utils';

export const maxDuration = 60;

const esquema = z
  .object({
    url: z.string().optional().nullable(),
    texto: z.string().optional().nullable(),
    fuente_nombre: z.string().max(160).optional().nullable(),
  })
  .refine((d) => (d.url && d.url.trim()) || (d.texto && d.texto.trim().length > 200), {
    message: 'Pega una URL válida o al menos 200 caracteres de texto.',
  });

/**
 * Crea un borrador a partir de un enlace o de un texto pegado.
 * El resultado SIEMPRE se guarda como borrador pendiente de aprobación.
 */
export async function POST(request: Request) {
  const perfil = await perfilActual();
  if (!perfil) {
    return NextResponse.json({ error: 'Necesitas iniciar sesión.' }, { status: 401 });
  }

  if (!iaConfigurada()) {
    return NextResponse.json(
      {
        error:
          'La redacción asistida no está configurada. Falta la clave del proveedor de IA ' +
          `(${proveedorIA() === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'OPENAI_API_KEY'}) ` +
          'en las variables de entorno del despliegue.',
        codigo: 'ia_no_configurada',
      },
      { status: 503 }
    );
  }

  const cuerpo = esquema.safeParse(await request.json().catch(() => ({})));
  if (!cuerpo.success) {
    return NextResponse.json(
      { error: cuerpo.error.issues[0]?.message ?? 'Datos incompletos.' },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // 1 · Material de partida
  let material = (cuerpo.data.texto ?? '').trim();
  let fuenteUrl: string | null = null;
  let fuenteNombre = cuerpo.data.fuente_nombre ?? null;
  let fechaFuente: string | null = null;
  let imagenSugerida: string | null = null;
  let tituloOriginal = '';

  if (cuerpo.data.url?.trim()) {
    try {
      const extraido = await extraerDeUrl(cuerpo.data.url.trim());
      material = `${extraido.titulo}\n\n${extraido.descripcion}\n\n${extraido.texto}`;
      fuenteUrl = extraido.url;
      fuenteNombre = fuenteNombre || extraido.sitio;
      fechaFuente = extraido.fecha;
      imagenSugerida = extraido.imagen;
      tituloOriginal = extraido.titulo;
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : 'No se pudo leer la página.' },
        { status: 422 }
      );
    }
  }

  if (material.length < 200) {
    return NextResponse.json(
      { error: 'El material es demasiado corto para redactar una noticia.' },
      { status: 422 }
    );
  }

  // 2 · Posibles duplicados
  const { data: duplicados } = await supabase.rpc('find_possible_duplicates', {
    p_title: tituloOriginal || material.slice(0, 120),
    p_source_url: fuenteUrl,
  });

  // 3 · Categorías disponibles
  const { data: categorias } = await supabase
    .from('categories')
    .select('id,name,slug')
    .eq('is_active', true)
    .order('position');

  const nombresCategorias = (categorias ?? []).map((c) => (c as { name: string }).name);

  // 4 · Redacción
  let borrador;
  try {
    borrador = await redactarBorrador({
      material,
      categorias: nombresCategorias,
      fuenteNombre: fuenteNombre ?? undefined,
      fuenteUrl: fuenteUrl ?? undefined,
      fechaFuente: fechaFuente ?? undefined,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'La IA no pudo generar el borrador.' },
      { status: 502 }
    );
  }

  // 5 · Guardado como borrador
  const categoriaElegida = (categorias ?? []).find(
    (c) =>
      (c as { name: string }).name.toLowerCase() ===
      borrador.categoria_sugerida.trim().toLowerCase()
  ) as { id: string; name: string } | undefined;

  let slug = slugify(borrador.slug || borrador.titular);
  const { data: choque } = await supabase.from('articles').select('id').eq('slug', slug).maybeSingle();
  if (choque) slug = slugConSufijo(slug);

  const { data: creada, error } = await supabase
    .from('articles')
    .insert({
      title: limpiarTexto(borrador.titular),
      slug,
      dek: limpiarTexto(borrador.entradilla),
      body: limpiarHtml(borrador.cuerpo_html),
      category_id: categoriaElegida?.id ?? null,
      author_id: perfil.id,
      author_name: 'Equipo Editorial Mundo Paisa',
      status: 'draft',
      ai_generated: true,
      source_name: fuenteNombre,
      source_url: fuenteUrl,
      seo_title: limpiarTexto(borrador.seo_titulo),
      seo_description: limpiarTexto(borrador.seo_descripcion),
      // La imagen de la fuente se sugiere, no se adopta: el editor decide.
      cover_url: null,
    })
    .select('id,slug')
    .single();

  if (error) {
    return NextResponse.json(
      { error: `No se pudo guardar el borrador: ${error.message}` },
      { status: 500 }
    );
  }

  const nueva = creada as { id: string; slug: string };

  // Etiquetas
  for (const nombre of borrador.etiquetas.slice(0, 8)) {
    const slugEtiqueta = slugify(nombre);
    if (!slugEtiqueta) continue;
    const { data: existente } = await supabase
      .from('tags').select('id').eq('slug', slugEtiqueta).maybeSingle();
    let tagId = (existente as { id: string } | null)?.id;
    if (!tagId) {
      const { data: nuevaEtiqueta } = await supabase
        .from('tags').insert({ name: nombre, slug: slugEtiqueta }).select('id').single();
      tagId = (nuevaEtiqueta as { id: string } | null)?.id;
    }
    if (tagId) await supabase.from('article_tags').insert({ article_id: nueva.id, tag_id: tagId });
  }

  return NextResponse.json({
    ok: true,
    id: nueva.id,
    slug: nueva.slug,
    categoria: categoriaElegida?.name ?? null,
    imagen_sugerida: imagenSugerida,
    hechos_confirmados: borrador.hechos_confirmados,
    por_verificar: borrador.por_verificar,
    nota_editorial: borrador.nota_editorial,
    duplicados: duplicados ?? [],
  });
}
