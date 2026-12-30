'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { exigirRol } from '@/lib/auth';
import { generarToken } from '@/lib/api-tokens';
import { limpiarTexto } from '@/lib/sanitize';

export type ResultadoToken = {
  ok: boolean;
  mensaje: string;
  /** Token en claro: se devuelve una sola vez, al crearlo. */
  token?: string;
};

export async function crearToken(datos: FormData): Promise<ResultadoToken> {
  const perfil = await exigirRol(['admin']);
  const supabase = await createClient();

  const nombre = limpiarTexto(datos.get('name') as string);
  if (nombre.length < 3) return { ok: false, mensaje: 'Ponle un nombre al token.' };

  const scopes = datos.getAll('scopes').map(String).filter(Boolean);
  if (!scopes.length) return { ok: false, mensaje: 'Elige al menos un permiso.' };

  const { token, prefijo, hash } = generarToken();

  const { error } = await supabase.from('api_tokens').insert({
    name: nombre,
    token_prefix: prefijo,
    token_hash: hash,
    scopes,
    created_by: perfil.id,
  });

  if (error) return { ok: false, mensaje: `No se pudo crear: ${error.message}` };

  revalidatePath('/admin/api');
  return {
    ok: true,
    mensaje: 'Token creado. Cópialo ahora: no se vuelve a mostrar.',
    token,
  };
}

export async function revocarToken(id: string): Promise<ResultadoToken> {
  await exigirRol(['admin']);
  const supabase = await createClient();
  const { error } = await supabase.from('api_tokens').update({ is_active: false }).eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/admin/api');
  return { ok: true, mensaje: 'Token revocado.' };
}

export async function eliminarToken(id: string): Promise<ResultadoToken> {
  await exigirRol(['admin']);
  const supabase = await createClient();
  const { error } = await supabase.from('api_tokens').delete().eq('id', id);
  if (error) return { ok: false, mensaje: error.message };
  revalidatePath('/admin/api');
  return { ok: true, mensaje: 'Token eliminado.' };
}
