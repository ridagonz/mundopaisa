import { NextResponse } from 'next/server';
import { z } from 'zod';
import { autorizarPeticion } from '@/lib/api-tokens';
import { createServiceClient } from '@/lib/supabase/server';
import { extraerDeUrl } from '@/lib/extraer';
import { redactarBorrador, iaConfigurada, proveedorIA } from '@/lib/ia';
import { limpiarHtml, limpiarTexto } from '@/lib/sanitize';
import { slugify, slugConSufijo } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const esquema = z
  .object({
    url: z.string().url().optional().nullable(),
    text: z.string().optional().nullable(),
    source_name: z.string().max(160).optional().nullable(),
    category: z.string().optional().nullable(),
    cover_url: z.string().url().optional().nullable(),
    cover_credit: z.string().max(200).optional().nullable(),
  })
  .refine((d) => d.url || (d.text && d.text.trim().length > 200), {
    message: 'Envía "url" o un "text" de al menos 200 caracteres.',
  });

/**
 * POST /api/v1/ingest
 * Punto de entrada para n8n: recibe un enlace o un texto, redacta un
 * borrador con IA y lo deja SIEMPRE pendiente de aprobación editorial.
 */
export async function POST(request: Request) {
  const auth = await autorizarPeticion(request, 'ai:ingest');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  if (!iaConfigurada()) {
    return NextResponse.json(
      {
        error: `Falta la clave del proveedor de IA (${
          proveedorIA() === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'OPENAI_API_KEY'
        }) en las variables de entorno.`,
        codigo: 'ia_no_configurada',
      },
      { status: 503 }
    );
  }

  const cuerpo = esquema.safeParse(await request.json().catch(() => ({})));
  if (!cuerpo.success) {
    return NextResponse.json(
      { error: cuerpo.error.issues[0]?.message ?? 'Datos inválidos.' },
      { status: 400 }
    );
  }

  const servicio = createServiceClient()!;
  const d = cuerpo.data;

  let material = (d.text ?? '').trim();
  let fuenteUrl: string | null = null;
  let fuenteNombre = d.source_name ?? null;
  let fechaFuente: string | null = null;
  let imagenSugerida: string | null = null;
  let tituloOriginal = '';

  if (d.url) {
    try {
      const extraido = await extraerDeUrl(d.url);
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

  // Evita reprocesar la misma fuente
  if (fuenteUrl) {
    const { data: yaExiste } = await servicio
      .from('articles')
      .select('id,slug,status')
      .eq('source_url', fuenteUrl)
      .is('deleted_at', null)
      .maybeSingle();

    if (yaExiste) {
      const previa = yaExiste as { id: string; slug: string; status: string };
      return NextResponse.json(
        {
          ok: false,
          codigo: 'duplicado',
          mensaje: 'Ya existe una noticia creada a partir de esa misma fuente.',
          article: previa,
        },
        { status: 409 }
      );
    }
  }

  const { data: categorias } = await servicio
    .from('categories').select('id,name,slug').eq('is_active', true).order('position');

  let borrador;
  try {
    borrador = await redactarBorrador({
      material,
      categorias: (categorias ?? []).map((c) => (c as { name: string }).name),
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

  const nombreCategoria = d.category || borrador.categoria_sugerida;
  const categoriaElegida = (categorias ?? []).find(
    (c) =>
      (c as { name: string }).name.toLowerCase() === nombreCategoria.trim().toLowerCase() ||
      (c as { slug: string }).slug === slugify(nombreCategoria)
  ) as { id: string; name: string } | undefined;

  let slug = slugify(borrador.slug || borrador.titular);
  const { data: choque } = await servicio.from('articles').select('id').eq('slug', slug).maybeSingle();
  if (choque) slug = slugConSufijo(slug);

  const { data: creada, error } = await servicio
    .from('articles')
    .insert({
      title: limpiarTexto(borrador.titular),
      slug,
      dek: limpiarTexto(borrador.entradilla),
      body: limpiarHtml(borrador.cuerpo_html),
      category_id: categoriaElegida?.id ?? null,
      author_name: 'Equipo Editorial Mundo Paisa',
      status: 'draft',
      ai_generated: true,
      source_name: fuenteNombre,
      source_url: fuenteUrl,
      seo_title: limpiarTexto(borrador.seo_titulo),
      seo_description: limpiarTexto(borrador.seo_descripcion),
      cover_url: d.cover_url ?? null,
      cover_credit: d.cover_credit ?? null,
    })
    .select('id,slug,status')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const nueva = creada as { id: string; slug: string; status: string };

  for (const nombre of borrador.etiquetas.slice(0, 8)) {
    const slugEtiqueta = slugify(nombre);
    if (!slugEtiqueta) continue;
    const { data: existente } = await servicio
      .from('tags').select('id').eq('slug', slugEtiqueta).maybeSingle();
    let tagId = (existente as { id: string } | null)?.id;
    if (!tagId) {
      const { data: nuevaEtiqueta } = await servicio
        .from('tags').insert({ name: nombre, slug: slugEtiqueta }).select('id').single();
      tagId = (nuevaEtiqueta as { id: string } | null)?.id;
    }
    if (tagId) await servicio.from('article_tags').insert({ article_id: nueva.id, tag_id: tagId });
  }

  return NextResponse.json(
    {
      ok: true,
      id: nueva.id,
      slug: nueva.slug,
      status: 'draft',
      admin_url: `/admin/noticias/${nueva.id}`,
      category: categoriaElegida?.name ?? null,
      suggested_image: imagenSugerida,
      confirmed_facts: borrador.hechos_confirmados,
      to_verify: borrador.por_verificar,
      editorial_note: borrador.nota_editorial,
      original_title: tituloOriginal || null,
    },
    { status: 201 }
  );
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
