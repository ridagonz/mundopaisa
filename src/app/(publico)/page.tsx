import Link from 'next/link';
import { CarruselPrincipal } from '@/components/publico/CarruselPrincipal';
import { TarjetaLista } from '@/components/publico/TarjetaNoticia';
import { EspacioPublicitario } from '@/components/publico/EspacioPublicitario';
import { BloqueMasLeido, RenderizarBloque } from '@/components/publico/BloquesHome';
import { noticiasDestacadas, ultimasNoticias, bloquesHome } from '@/lib/queries';
import { obtenerAjustes, SITE_URL } from '@/lib/site';

// La portada se revalida cada minuto: el ritmo de un portal de noticias.
export const revalidate = 60;

export default async function Portada() {
  const [destacadas, ultimas, bloques, ajustes] = await Promise.all([
    noticiasDestacadas(),
    ultimasNoticias(5),
    bloquesHome(),
    obtenerAjustes(),
  ]);

  const sinPortada = !destacadas.length && !ultimas.length;

  const datosSitio = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: ajustes.site_name,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/buscar?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosSitio) }}
      />

      <div className="contenedor-portal">
        <EspacioPublicitario espacio="header_top" className="mb-2 mt-4" />

        {sinPortada ? (
          <div className="my-20 rounded-nota border border-dashed border-tinta-200 py-16 text-center">
            <p className="font-display text-lg font-bold text-verde">Aún no hay noticias publicadas</p>
            <p className="mt-2 text-sm text-tinta-600">
              Entra a{' '}
              <Link href="/admin" className="font-semibold text-verde underline">
                /admin
              </Link>{' '}
              y publica la primera para que aparezca aquí.
            </p>
          </div>
        ) : (
          <>
            {/* ---------- Bloque principal: carrusel 70% + últimas 30% ---------- */}
            <section className="grid gap-6 py-5 lg:grid-cols-12 lg:gap-7">
              <div className="lg:col-span-8">
                <CarruselPrincipal noticias={destacadas} />
              </div>

              <aside className="lg:col-span-4" aria-labelledby="ultimas-columna">
                <div className="seccion-titulo">
                  <h2 id="ultimas-columna">Últimas noticias</h2>
                  <span className="ml-auto flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-wider text-urgente">
                    <span className="h-1.5 w-1.5 rounded-full bg-urgente animate-latido" aria-hidden />
                    En vivo
                  </span>
                </div>

                {/* La primera lleva miniatura; el resto van compactas para que
                    la columna acompañe la altura del carrusel sin recortes. */}
                <div>
                  {ultimas.slice(0, 4).map((n, i) => (
                    <TarjetaLista key={n.id} noticia={n} conMiniatura={i === 0} />
                  ))}
                </div>

                <Link
                  href="/buscar"
                  className="mt-3 block border-t border-tinta-100 pt-3 text-center font-display text-xs font-bold uppercase tracking-wide text-verde transition-colors hover:text-oro-700"
                >
                  Ver todas las noticias →
                </Link>
              </aside>
            </section>

            <EspacioPublicitario espacio="below_carousel" />

            {/* ---------- Cuerpo de la portada ---------- */}
            <div className="grid gap-x-9 lg:grid-cols-12">
              <div className="lg:col-span-9">
                {bloques.map((b, i) => (
                  <div key={b.id}>
                    <RenderizarBloque bloque={b} ajustes={ajustes} />
                    {i === 1 && <EspacioPublicitario espacio="between_blocks_1" />}
                    {i === 4 && <EspacioPublicitario espacio="between_blocks_2" />}
                  </div>
                ))}
              </div>

              <aside className="lg:col-span-3">
                <div className="sticky top-20 space-y-8 py-8">
                  <BloqueMasLeido titulo="Lo más leído" />
                  <EspacioPublicitario espacio="sidebar_top" className="my-0" />

                  <div className="rounded-nota border border-verde-100 bg-verde-50 p-5">
                    <p className="font-display text-sm font-extrabold uppercase tracking-tight text-verde">
                      ¿Tienes una noticia?
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-tinta-600">
                      Cuéntanos lo que pasa en tu barrio, tu municipio o tu vereda. La redacción revisa
                      cada mensaje.
                    </p>
                    <Link
                      href="/institucional/envianos-una-noticia"
                      className="boton-primario mt-4 w-full"
                    >
                      Enviar noticia
                    </Link>
                  </div>

                  <EspacioPublicitario espacio="sidebar_sticky" className="my-0" />
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </>
  );
}
