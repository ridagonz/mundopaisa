import type { Metadata } from 'next';
import { TarjetaVideoVertical } from '@/components/publico/TarjetaNoticia';
import { noticiasConVideo } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export const revalidate = 180;

export const metadata: Metadata = {
  title: 'Noticias en video',
  description:
    'Las noticias de Antioquia y el Eje Cafetero en formato video vertical: Instagram, Facebook, TikTok y YouTube.',
  alternates: { canonical: `${SITE_URL}/videos` },
};

export default async function PaginaVideos() {
  const noticias = await noticiasConVideo(40);

  return (
    <div className="bg-verde-900">
      <div className="contenedor-portal py-9">
        <header className="border-b-2 border-oro pb-4">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
            Noticias en video
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-white/60">
            Formato vertical 9:16, pensado para el celular. Lo que publicamos en Instagram, Facebook
            y TikTok, reunido aquí.
          </p>
        </header>

        {!noticias.length ? (
          <p className="py-20 text-center text-white/60">
            Todavía no hay noticias con video publicadas.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 py-8 sm:grid-cols-3 lg:grid-cols-5">
            {noticias.map((n) => (
              <div key={n.id} className="w-full [&>article]:w-full">
                <TarjetaVideoVertical noticia={n} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
