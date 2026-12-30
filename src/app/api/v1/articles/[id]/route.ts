import { NextResponse } from 'next/server';
import { z } from 'zod';
import { autorizarPeticion } from '@/lib/api-tokens';
import { createServiceClient } from '@/lib/supabase/server';
import { limpiarHtml, limpiarTexto } from '@/lib/sanitize';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/v1/articles/:id — una noticia por id o por slug. */
export async function GET(request: Request, { params }: Ctx) {
  const auth = await autorizarPeticion(request, 'articles:read');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const { id } = await params;
  const servicio = createServiceClient()!;
  const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  const { data, error } = await servicio
    .from('articles')
    .select('*, category:categories(name,slug), article_tags(tag:tags(name,slug))')
    .eq(esUuid ? 'id' : 'slug', id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'No existe esa noticia.' }, { status: 404 });

  return NextResponse.json({ article: data });
}

/** PATCH /api/v1/articles/:id — actualizar una noticia existente. */
const esquema = z.object({
  title: z.string().min(8).max(300).optional(),
  body: z.string().optional(),
  dek: z.string().max(600).optional().nullable(),
  category: z.string().optional().nullable(),
  status: z.enum(['draft', 'review', 'scheduled', 'published', 'archived']).optional(),
  scheduled_at: z.string().datetime().optional().nullable(),
  published_at: z.string().datetime().optional().nullable(),
  cover_url: z.string().url().optional().nullable(),
  cover_alt: z.string().max(300).optional().nullable(),
  cover_credit: z.string().max(200).optional().nullable(),
  is_breaking: z.boolean().optional(),
  corrections: z.string().max(2000).optional().nullable(),
  seo_title: z.string().max(120).optional().nullable(),
  seo_description: z.string().max(300).optional().nullable(),
});

export async function PATCH(request: Request, { params }: Ctx) {
  const auth = await autorizarPeticion(request, 'articles:write');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const { id } = await params;
  const servicio = createServiceClient()!;
  const cuerpo = esquema.safeParse(await request.json().catch(() => ({})));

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

  if (
    (d.status === 'published' || d.status === 'scheduled') &&
    !auth.scopes.includes('articles:publish')
  ) {
    return NextResponse.json(
      { error: 'Este token no puede publicar ni programar. Permiso necesario: articles:publish.' },
      { status: 403 }
    );
  }

  const cambios: Record<string, unknown> = {};
  if (d.title !== undefined) cambios.title = limpiarTexto(d.title);
  if (d.body !== undefined) cambios.body = limpiarHtml(d.body);
  if (d.dek !== undefined) cambios.dek = d.dek ? limpiarTexto(d.dek) : null;
  if (d.cover_url !== undefined) cambios.cover_url = d.cover_url;
  if (d.cover_alt !== undefined) cambios.cover_alt = d.cover_alt;
  if (d.cover_credit !== undefined) cambios.cover_credit = d.cover_credit;
  if (d.is_breaking !== undefined) cambios.is_breaking = d.is_breaking;
  if (d.corrections !== undefined) cambios.corrections = d.corrections;
  if (d.seo_title !== undefined) cambios.seo_title = d.seo_title;
  if (d.seo_description !== undefined) cambios.seo_description = d.seo_description;

  if (d.status !== undefined) {
    cambios.status = d.status;
    if (d.status === 'published') {
      cambios.published_at = d.published_at ?? new Date().toISOString();
      cambios.scheduled_at = null;
    }
    if (d.status === 'scheduled') cambios.scheduled_at = d.scheduled_at;
  }

  if (d.category !== undefined) {
    if (d.category === null) {
      cambios.category_id = null;
    } else {
      const { data: cat } = await servicio
        .from('categories')
        .select('id')
        .or(`slug.eq.${slugify(d.category)},name.ilike.${d.category}`)
        .maybeSingle();
      cambios.category_id = (cat as { id: string } | null)?.id ?? null;
    }
  }

  if (!Object.keys(cambios).length) {
    return NextResponse.json({ error: 'No se envió ningún campo para actualizar.' }, { status: 400 });
  }

  const { data, error } = await servicio
    .from('articles')
    .update(cambios)
    .eq('id', id)
    .select('id,slug,status')
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'No existe esa noticia.' }, { status: 404 });

  return NextResponse.json({ ok: true, article: data });
}

/** DELETE /api/v1/articles/:id — envía a la papelera (reversible). */
export async function DELETE(request: Request, { params }: Ctx) {
  const auth = await autorizarPeticion(request, 'articles:write');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const { id } = await params;
  const servicio = createServiceClient()!;

  const { error } = await servicio
    .from('articles')
    .update({ deleted_at: new Date().toISOString(), status: 'archived' })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, mensaje: 'Noticia enviada a la papelera.' });
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
