import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { autorizarPeticion } from '@/lib/api-tokens';
import { createServiceClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * POST /api/v1/publish-due
 * Publica las noticias programadas cuya hora ya pasó.
 * Pensado para una tarea periódica (Vercel Cron o un nodo Schedule de n8n).
 *
 * Acepta el token de API o, si está configurado CRON_SECRET, la cabecera
 * "Authorization: Bearer <CRON_SECRET>" que envía Vercel Cron.
 */
export async function POST(request: Request) {
  const cabecera = request.headers.get('authorization') ?? '';
  const esCron =
    Boolean(process.env.CRON_SECRET) && cabecera === `Bearer ${process.env.CRON_SECRET}`;

  if (!esCron) {
    const auth = await autorizarPeticion(request, 'articles:publish');
    if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.estado });
  }

  const servicio = createServiceClient();
  if (!servicio) {
    return NextResponse.json(
      { error: 'Falta SUPABASE_SERVICE_ROLE_KEY en el despliegue.' },
      { status: 503 }
    );
  }

  const { data, error } = await servicio.rpc('publish_due_articles');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const publicadas = Number(data ?? 0);
  if (publicadas > 0) revalidatePath('/', 'layout');

  return NextResponse.json({ ok: true, published: publicadas });
}

export async function GET(request: Request) {
  return POST(request);
}
