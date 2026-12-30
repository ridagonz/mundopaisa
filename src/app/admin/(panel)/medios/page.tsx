import { GaleriaMedios } from '@/components/admin/GaleriaMedios';
import { exigirSesion } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { MediaItem } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Imágenes y videos' };

export default async function PaginaMedios() {
  await exigirSesion();
  const supabase = await createClient();
  const { data } = await supabase
    .from('media')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(120);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Imágenes y videos
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Archivos subidos al portal. Copia la dirección de cualquiera para usarla en una noticia,
          en un anuncio o en una página. Sube solo material propio o con autorización de uso.
        </p>
      </header>

      <GaleriaMedios medios={(data ?? []) as MediaItem[]} />
    </div>
  );
}
