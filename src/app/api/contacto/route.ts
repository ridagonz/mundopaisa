import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createPublicClient } from '@/lib/supabase/server';

const esquema = z.object({
  kind: z.enum(['contacto', 'tip', 'pauta']).default('contacto'),
  name: z.string().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional().nullable(),
  subject: z.string().max(160).optional().nullable(),
  message: z.string().min(10).max(4000),
  website: z.string().optional(), // trampa antispam
});

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }

  const datos = esquema.safeParse(cuerpo);
  if (!datos.success) {
    return NextResponse.json(
      { error: 'Revisa los campos del formulario: hay datos incompletos o con formato incorrecto.' },
      { status: 400 }
    );
  }

  // Si el campo trampa viene lleno, es un robot: se responde ok sin guardar.
  if (datos.data.website) {
    return NextResponse.json({ ok: true });
  }

  const supabase = createPublicClient();
  const { error } = await supabase.from('inbox_messages').insert({
    kind: datos.data.kind,
    name: datos.data.name,
    email: datos.data.email,
    phone: datos.data.phone ?? null,
    subject: datos.data.subject ?? null,
    message: datos.data.message,
  });

  if (error) {
    return NextResponse.json(
      { error: 'No pudimos guardar tu mensaje. Inténtalo de nuevo en unos minutos.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
