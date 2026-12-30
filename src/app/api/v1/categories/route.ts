import { NextResponse } from 'next/server';
import { z } from 'zod';
import { autorizarPeticion } from '@/lib/api-tokens';
import { createServiceClient } from '@/lib/supabase/server';
import { limpiarTexto } from '@/lib/sanitize';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/** GET /api/v1/categories — listar secciones. */
export async function GET(request: Request) {
  const auth = await autorizarPeticion(request, 'categories:read');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const servicio = createServiceClient()!;
  const { data, error } = await servicio
    .from('categories')
    .select('id,name,slug,description,position,is_active,show_in_menu')
    .order('position');

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data ?? [] });
}

/** POST /api/v1/categories — crear una sección. */
const esquema = z.object({
  name: z.string().min(3).max(80),
  slug: z.string().max(80).optional(),
  description: z.string().max(400).optional().nullable(),
  position: z.number().int().optional(),
  show_in_menu: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const auth = await autorizarPeticion(request, 'articles:write');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });

  const servicio = createServiceClient()!;
  const cuerpo = esquema.safeParse(await request.json().catch(() => ({})));
  if (!cuerpo.success) {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
  }

  const d = cuerpo.data;
  const { data, error } = await servicio
    .from('categories')
    .insert({
      name: limpiarTexto(d.name),
      slug: slugify(d.slug || d.name),
      description: d.description ?? null,
      position: d.position ?? 99,
      show_in_menu: d.show_in_menu,
    })
    .select('id,name,slug')
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.code === '23505' ? 'Ya existe una categoría con esa URL.' : error.message },
      { status: error.code === '23505' ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true, category: data }, { status: 201 });
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}
