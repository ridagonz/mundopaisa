import Image from 'next/image';
import { notFound } from 'next/navigation';
import { exigirSesion } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { limpiarHtml } from '@/lib/sanitize';
import { fechaLarga } from '@/lib/utils';
import type { Article } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vista previa', robots: { index: false, follow: false } };

/** Previsualización fiel de cómo se verá la noticia antes de publicarla. */
export default async function VistaPrevia({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirSesion();
  const supabase = await createClient();

  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(name,slug)')
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();
  const noticia = data as Article & { category: { name: string; slug: string } | null };

  return (
    <div className="-mx-4 -my-6 min-h-screen bg-white sm:-mx-6 lg:-my-8">
      <div className="sticky top-0 z-10 bg-oro px-4 py-2 text-center font-display text-xs font-extrabold uppercase tracking-[0.12em] text-verde-900">
        Vista previa · así se verá la noticia · estado actual: {noticia.status}
      </div>

      <article className="mx-auto max-w-3xl px-4 py-8">
        {noticia.category && (
          <span className="bg-verde px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-white">
            {noticia.category.name}
          </span>
        )}

        <h1 className="mt-4 text-titular-xl text-tinta">{noticia.title}</h1>

        {noticia.dek && (
          <p className="mt-4 font-serif text-xl leading-relaxed text-tinta-600">{noticia.dek}</p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-tinta-100 py-3 font-display text-[12px] text-tinta-600">
          <span className="font-bold uppercase tracking-wide text-verde">{noticia.author_name}</span>
          <span>{fechaLarga(noticia.published_at ?? noticia.scheduled_at ?? noticia.created_at)}</span>
          <span className="text-tinta-400">{noticia.reading_minutes} min de lectura</span>
        </div>

        {noticia.cover_url && (
          <figure className="mt-6">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-nota bg-tinta-100">
              <Image
                src={noticia.cover_url}
                alt={noticia.cover_alt ?? ''}
                fill
                sizes="768px"
                className="object-cover"
                unoptimized
              />
            </div>
            {noticia.cover_credit && (
              <figcaption className="mt-2 text-xs text-tinta-400">
                Foto: {noticia.cover_credit}
              </figcaption>
            )}
          </figure>
        )}

        <div
          className="cuerpo-noticia mt-8"
          dangerouslySetInnerHTML={{ __html: limpiarHtml(noticia.body) }}
        />
      </article>
    </div>
  );
}
