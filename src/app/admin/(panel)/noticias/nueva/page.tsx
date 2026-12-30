import { EditorNoticia } from '@/components/admin/EditorNoticia';
import { exigirSesion } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nueva noticia' };

export default async function NuevaNoticia() {
  const perfil = await exigirSesion();
  const supabase = await createClient();
  const { data } = await supabase.from('categories').select('*').order('position');

  return (
    <EditorNoticia
      categorias={(data ?? []) as Category[]}
      rol={perfil.role}
      autorPorDefecto="Equipo Editorial Mundo Paisa"
    />
  );
}
