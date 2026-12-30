import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/db';

/** Perfil del usuario con sesión, o null. */
export async function perfilActual(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return (data as Profile) ?? null;
}

/** Exige sesión activa; si no la hay, lleva al acceso. */
export async function exigirSesion(): Promise<Profile> {
  const perfil = await perfilActual();
  if (!perfil) redirect('/admin/acceso');
  if (!perfil.is_active) redirect('/admin/acceso?error=inactivo');
  return perfil;
}

/** Exige uno de los roles indicados. */
export async function exigirRol(roles: UserRole[]): Promise<Profile> {
  const perfil = await exigirSesion();
  if (!roles.includes(perfil.role)) redirect('/admin?error=sin-permiso');
  return perfil;
}

export { ETIQUETA_ROL, PERMISOS } from '@/lib/roles';
