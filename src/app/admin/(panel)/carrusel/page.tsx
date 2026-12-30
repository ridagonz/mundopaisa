import { GestorCarrusel, type Candidata } from '@/components/admin/GestorCarrusel';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Carrusel principal' };

const COLUMNAS = 'id,title,slug,cover_url,published_at,is_demo,category:categories(name)';

function normalizar(fila: Record<string, unknown>): Candidata {
  const cat = Array.isArray(fila.category) ? fila.category[0] : fila.category;
  return { ...(fila as unknown as Candidata), category: (cat as { name: string }) ?? null };
}

export default async function PaginaCarrusel() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const [{ data: slots }, { data: publicadas }] = await Promise.all([
    supabase
      .from('featured_slots')
      .select(`position, article:articles(${COLUMNAS})`)
      .order('position'),
    supabase
      .from('articles')
      .select(COLUMNAS)
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('published_at', { ascending: false })
      .limit(60),
  ]);

  const seleccionadas: Candidata[] = [];
  for (const s of (slots ?? []) as Array<{ article: unknown }>) {
    const a = Array.isArray(s.article) ? s.article[0] : s.article;
    if (a) seleccionadas.push(normalizar(a as Record<string, unknown>));
  }

  const disponibles = (publicadas ?? []).map((f) => normalizar(f as Record<string, unknown>));

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Carrusel principal
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Elige hasta cinco noticias y ordénalas arrastrando. La posición 1 es la que abre la
          portada. Los espacios vacíos se rellenan solos con lo más reciente.
        </p>
      </header>

      <GestorCarrusel seleccionadas={seleccionadas} disponibles={disponibles} />
    </div>
  );
}
