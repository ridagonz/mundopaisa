import { GestorBloques } from '@/components/admin/GestorBloques';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Category, HomeBlock } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Bloques del home' };

export default async function PaginaBloques() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const [{ data: bloques }, { data: categorias }] = await Promise.all([
    supabase.from('home_blocks').select('*').order('position'),
    supabase.from('categories').select('*').order('position'),
  ]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Bloques de la portada
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Arrastra para cambiar el orden en que aparecen en el home, desactiva los que no quieras
          mostrar y elige la sección que alimenta cada uno. El carrusel y la columna de últimas
          noticias van siempre arriba y se configuran aparte.
        </p>
      </header>

      <GestorBloques
        bloques={(bloques ?? []) as HomeBlock[]}
        categorias={(categorias ?? []) as Category[]}
      />
    </div>
  );
}
