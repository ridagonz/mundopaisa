import { notFound } from 'next/navigation';
import { EditorNoticia } from '@/components/admin/EditorNoticia';
import { HistorialNoticia } from '@/components/admin/HistorialNoticia';
import { exigirSesion } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Article, Category, Tag } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Editar noticia' };

export default async function EditarNoticia({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfil = await exigirSesion();
  const supabase = await createClient();

  const [{ data: noticia }, { data: categorias }, { data: revisiones }] = await Promise.all([
    supabase.from('articles').select('*, article_tags(tag:tags(*))').eq('id', id).maybeSingle(),
    supabase.from('categories').select('*').order('position'),
    supabase
      .from('article_revisions')
      .select('id,article_id,editor_name,action,snapshot,created_at')
      .eq('article_id', id)
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  if (!noticia) notFound();

  const fila = noticia as Record<string, unknown>;
  const relaciones = (fila.article_tags ?? []) as Array<{ tag: Tag }>;
  const conEtiquetas = {
    ...(fila as unknown as Article),
    tags: relaciones.map((r) => r.tag).filter(Boolean),
  };

  return (
    <>
      <EditorNoticia
        noticia={conEtiquetas}
        categorias={(categorias ?? []) as Category[]}
        rol={perfil.role}
        autorPorDefecto={perfil.full_name}
      />
      <HistorialNoticia revisiones={(revisiones ?? []) as never[]} />
    </>
  );
}
