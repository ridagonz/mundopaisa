import type { Metadata } from 'next';
import Link from 'next/link';
import { TarjetaNoticia } from '@/components/publico/TarjetaNoticia';
import { buscarNoticias, ultimasNoticias } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Buscador',
  description: 'Busca noticias publicadas en Mundo Paisa.',
  alternates: { canonical: `${SITE_URL}/buscar` },
  robots: { index: false, follow: true },
};

export default async function PaginaBuscar({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const consulta = (q ?? '').trim();
  const resultados = consulta.length >= 2 ? await buscarNoticias(consulta, 24) : [];
  const sugeridas = consulta.length >= 2 ? [] : await ultimasNoticias(12);

  return (
    <div className="contenedor-portal py-8">
      <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-verde">
        Buscador
      </h1>

      <form action="/buscar" method="get" className="mt-5 flex max-w-xl">
        <label htmlFor="q" className="sr-only">Buscar noticias</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={consulta}
          placeholder="Escribe un tema, un municipio, un nombre…"
          className="h-12 flex-1 rounded-l-nota border border-r-0 border-tinta-200 px-4 text-base outline-none focus:border-verde"
        />
        <button
          type="submit"
          className="rounded-r-nota bg-verde px-6 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-verde-600"
        >
          Buscar
        </button>
      </form>

      {consulta.length >= 2 ? (
        <>
          <p className="mt-6 border-b border-tinta-100 pb-3 text-sm text-tinta-600">
            {resultados.length > 0 ? (
              <>
                <strong className="font-display font-bold text-verde">{resultados.length}</strong>{' '}
                {resultados.length === 1 ? 'resultado' : 'resultados'} para{' '}
                <strong className="font-semibold">«{consulta}»</strong>
              </>
            ) : (
              <>
                No encontramos noticias para <strong className="font-semibold">«{consulta}»</strong>.
                Prueba con otras palabras.
              </>
            )}
          </p>

          {resultados.length > 0 && (
            <div className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {resultados.map((n) => (
                <TarjetaNoticia key={n.id} noticia={n} />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <p className="mt-6 border-b border-tinta-100 pb-3 font-display text-sm font-bold uppercase tracking-wide text-tinta-400">
            Lo último publicado
          </p>
          <div className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {sugeridas.map((n) => (
              <TarjetaNoticia key={n.id} noticia={n} />
            ))}
          </div>
        </>
      )}

      <p className="mt-10 text-center text-sm text-tinta-400">
        ¿No encuentras lo que buscas?{' '}
        <Link href="/" className="font-semibold text-verde underline">
          Vuelve a la portada
        </Link>
      </p>
    </div>
  );
}
