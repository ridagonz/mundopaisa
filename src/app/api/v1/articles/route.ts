import { NextResponse } from 'next/server';
import { z } from 'zod';
import { autorizarPeticion } from '@/lib/api-tokens';
import { createServiceClient } from '@/lib/supabase/server';
import { limpiarHtml, limpiarTexto } from '@/lib/sanitize';
import { slugify, slugConSufijo } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const COLUMNAS =
  'id,title,slug,dek,status,published_at,scheduled_at,cover_url,author_name,is_breaking,views,source_url,created_at,updated_at,category:categories(name,slug)';

/* ------------------------------------------------------------------
 * GET /api/v1/articles — consultar publicaciones
 * ----------------------------------------------------------------*/
export async function GET(request: Request) {
  const auth = await autorizarPeticion(request, 'articles:read');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const servicio = createServiceClient()!;
  const { searchParams } = new URL(request.url);

  const limite = Math.min(Number(searchParams.get('limit') ?? 20) || 20, 100);
  const desplazamiento = Math.max(Number(searchParams.get('offset') ?? 0) || 0, 0);
  const estado = searchParams.get('status');
  const categoria = searchParams.get('category');
  const desde = searchParams.get('since');

  let consulta = servicio
    .from('articles')
    .select(COLUMNAS, { count: 'exact' })
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })
    .range(desplazamiento, desplazamiento + limite - 1);

  if (estado) consulta = consulta.eq('status', estado);
  if (desde) consulta = consulta.gte('updated_at', desde);
  if (categoria) {
    const { data: cat } = await servicio
      .from('categories').select('id').eq('slug', categoria).maybeSingle();
    if (cat) consulta = consulta.eq('category_id', (cat as { id: string }).id);
  }

  const { data, count, error } = await consulta;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    total: count ?? 0,
    limit: limite,
    offset: desplazamiento,
    articles: data ?? [],
  });
}

/* ------------------------------------------------------------------
 * POST /api/v1/articles — crear noticia (borrador por defecto)
 * ----------------------------------------------------------------*/
const esquemaCrear = z.object({
  title: z.string().min(8).max(300),
  body: z.string().min(1),
  dek: z.string().max(600).optional().nullable(),
  slug: z.string().max(120).optional().nullable(),
  category: z.string().optional().nullable(),
  status: z.enum(['draft', 'review', 'scheduled', 'published']).optional().default('draft'),
  scheduled_at: z.string().datetime().optional().nullable(),
  published_at: z.string().datetime().optional().nullable(),
  cover_url: z.string().url().optional().nullable(),
  cover_alt: z.string().max(300).optional().nullable(),
  cover_credit: z.string().max(200).optional().nullable(),
  author_name: z.string().max(160).optional().nullable(),
  tags: z.array(z.string().max(60)).max(12).optional().default([]),
  source_name: z.string().max(160).optional().nullable(),
  source_url: z.string().url().optional().nullable(),
  video_url: z.string().url().optional().nullable(),
  video_vertical: z.boolean().optional().default(false),
  is_breaking: z.boolean().optional().default(false),
  seo_title: z.string().max(120).optional().nullable(),
  seo_description: z.string().max(300).optional().nullable(),
  external_id: z.string().max(120).optional().nullable(),
});

export async function POST(request: Request) {
  const auth = await autorizarPeticion(request, 'articles:write');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const servicio = createServiceClient()!;
  const cuerpo = esquemaCrear.safeParse(await request.json().catch(() => ({})));

  if (!cuerpo.success) {
    return NextResponse.json(
      {
        error: 'Datos inválidos.',
        detalles: cuerpo.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
      },
      { status: 400 }
    );
  }

  const d = cuerpo.data;

  // Publicar y programar exigen un permiso aparte
  if ((d.status === 'published' || d.status === 'scheduled') && !auth.scopes.includes('articles:publish')) {
    return NextResponse.json(
      { error: 'Este token no puede publicar ni programar. Permiso necesario: articles:publish.' },
      { status: 403 }
    );
  }

  // Aviso de posible duplicado (no bloquea)
  const { data: duplicados } = await servicio.rpc('find_possible_duplicates', {
    p_title: d.title,
    p_source_url: d.source_url ?? null,
  });

  let categoriaId: string | null = null;
  if (d.category) {
    const { data: cat } = await servicio
      .from('categories')
      .select('id')
      .or(`slug.eq.${slugify(d.category)},name.ilike.${d.category}`)
      .maybeSingle();
    categoriaId = (cat as { id: string } | null)?.id ?? null;
  }

  let slug = slugify(d.slug || d.title);
  const { data: choque } = await servicio.from('articles').select('id').eq('slug', slug).maybeSingle();
  if (choque) slug = slugConSufijo(slug);

  const { data: creada, error } = await servicio
    .from('articles')
    .insert({
      title: limpiarTexto(d.title),
      slug,
      dek: d.dek ? limpiarTexto(d.dek) : null,
      body: limpiarHtml(d.body),
      category_id: categoriaId,
      author_name: d.author_name ? limpiarTexto(d.author_name) : 'Equipo Editorial Mundo Paisa',
      status: d.status,
      scheduled_at: d.status === 'scheduled' ? d.scheduled_at : null,
      published_at: d.status === 'published' ? (d.published_at ?? new Date().toISOString()) : null,
      cover_url: d.cover_url ?? null,
      cover_alt: d.cover_alt ?? null,
      cover_credit: d.cover_credit ?? null,
      source_name: d.source_name ?? null,
      source_url: d.source_url ?? null,
      video_url: d.video_url ?? null,
      video_vertical: d.video_vertical,
      is_breaking: d.is_breaking,
      seo_title: d.seo_title ?? null,
      seo_description: d.seo_description ?? null,
    })
    .select('id,slug,status')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const nueva = creada as { id: string; slug: string; status: string };

  // Etiquetas
  for (const nombre of d.tags) {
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
      status: nueva.status,
      url: nueva.status === 'published' ? `/noticia/${nueva.slug}` : null,
      admin_url: `/admin/noticias/${nueva.id}`,
      posibles_duplicados: duplicados ?? [],
    },
    { status: 201 }
  );
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
