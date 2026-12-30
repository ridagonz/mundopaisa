import { createHash, randomBytes } from 'crypto';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * Tokens de API para automatizaciones (n8n, Zapier, scripts propios).
 * En la base solo se guarda el hash SHA-256: el token en claro se muestra
 * una única vez al crearlo.
 */

export function generarToken(): { token: string; prefijo: string; hash: string } {
  const secreto = randomBytes(24).toString('base64url');
  const token = `mp_${secreto}`;
  return {
    token,
    prefijo: token.slice(0, 10),
    hash: createHash('sha256').update(token).digest('hex'),
  };
}

export function hashDeToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export type Autorizacion =
  | { ok: true; tokenId: string; nombre: string; scopes: string[] }
  | { ok: false; estado: number; error: string };

/**
 * Comprueba el token de la cabecera Authorization: Bearer … o X-API-Key.
 * Requiere SUPABASE_SERVICE_ROLE_KEY: sin ella la API no opera y se dice
 * claramente, en lugar de aparentar que funciona.
 */
export async function autorizarPeticion(
  request: Request,
  scopeNecesario?: string
): Promise<Autorizacion> {
  const cabecera = request.headers.get('authorization') ?? '';
  const porCabecera = cabecera.toLowerCase().startsWith('bearer ')
    ? cabecera.slice(7).trim()
    : null;
  const token = porCabecera ?? request.headers.get('x-api-key')?.trim() ?? null;

  if (!token) {
    return {
      ok: false,
      estado: 401,
      error: 'Falta el token. Envíalo en la cabecera "Authorization: Bearer <token>".',
    };
  }

  const servicio = createServiceClient();
  if (!servicio) {
    return {
      ok: false,
      estado: 503,
      error:
        'La API de automatización no está configurada: falta la variable de entorno SUPABASE_SERVICE_ROLE_KEY en el despliegue.',
    };
  }

  const { data, error } = await servicio
    .from('api_tokens')
    .select('id,name,scopes,is_active')
    .eq('token_hash', hashDeToken(token))
    .maybeSingle();

  if (error) {
    return { ok: false, estado: 500, error: 'No se pudo verificar el token.' };
  }
  if (!data) {
    return { ok: false, estado: 401, error: 'Token no reconocido.' };
  }

  const registro = data as { id: string; name: string; scopes: string[]; is_active: boolean };
  if (!registro.is_active) {
    return { ok: false, estado: 403, error: 'Este token está revocado.' };
  }
  if (scopeNecesario && !registro.scopes.includes(scopeNecesario)) {
    return {
      ok: false,
      estado: 403,
      error: `El token no tiene el permiso «${scopeNecesario}».`,
    };
  }

  // Marca de último uso (sin bloquear la respuesta)
  void servicio
    .from('api_tokens')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', registro.id);

  return { ok: true, tokenId: registro.id, nombre: registro.name, scopes: registro.scopes };
}

export { SCOPES } from '@/lib/scopes';
