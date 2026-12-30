import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TarjetaDestacada, TarjetaLista } from '@/components/publico/TarjetaNoticia';
import { ListaConCargarMas } from '@/components/publico/ListaConCargarMas';
import { EspacioPublicitario } from '@/components/publico/EspacioPublicitario';
import { BloqueMasLeido } from '@/components/publico/BloquesHome';
import { categoriaPorSlug, noticiasPorCategoria, categoriasMenu } from '@/lib/queries';
import { SITE_URL, RUTAS_RESERVADAS, obtenerAjustes } from '@/lib/site';

export const revalidate = 120;

type Props = { params: Promise<{ categoria: string }> };

export async function generateStaticParams() {
  const categorias = await categoriasMenu();
  return categorias.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria: slug } = await params;
  const categoria = await categoriaPorSlug(slug);
  if (!categoria) return { title: 'Sección no encontrada' };

  const ajustes = await obtenerAjustes();
  const titulo = categoria.seo_title || `${categoria.name} · Noticias`;
  const descripcion =
    categoria.seo_description ||
    categoria.description ||
    `Todas las noticias de ${categoria.name} en ${ajustes.site_name}.`;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `${SITE_URL}/${categoria.slug}` },
    openGraph: {
      type: 'website',
      title: titulo,
      description: descripcion,
      url: `${SITE_URL}/${categoria.slug}`,
    },
  };
}

export default async function PaginaCategoria({ params }: Props) {
  const { categoria: slug } = await params;
  if (RUTAS_RESERVADAS.has(slug)) notFound();

  const categoria = await categoriaPorSlug(slug);
  if (!categoria || !categoria.is_active) notFound();

  const noticias = await noticiasPorCategoria(slug, 13);
  const [principal, ...resto] = noticias;
  const destacadasLaterales = resto.slice(0, 4);
  const cuadricula = resto.slice(4);

  const migas = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: categoria.name, item: `${SITE_URL}/${categoria.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(migas) }} />

      <div className="contenedor-portal">
        <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 pt-5 font-display text-[11px] font-semibold uppercase tracking-wide text-tinta-400">
          <Link href="/" className="transition-colors hover:text-verde">Inicio</Link>
          <span aria-hidden>›</span>
          <span className="text-tinta-600">{categoria.name}</span>
        </nav>

        <header className="border-b-2 border-verde py-5">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-verde sm:text-4xl">
            {categoria.name}
          </h1>
          {categoria.description && (
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-tinta-600">
              {categoria.description}
            </p>
          )}
        </header>

        <EspacioPublicitario espacio="header_top" />

        {!noticias.length ? (
          <p className="py-20 text-center text-tinta-600">
            Todavía no hay noticias publicadas en esta sección.
          </p>
        ) : (
          <div className="grid gap-x-9 lg:grid-cols-12">
            <div className="py-7 lg:col-span-9">
              <div className="grid gap-x-8 gap-y-6 border-b border-tinta-100 pb-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <TarjetaDestacada noticia={principal} prioridad />
                </div>
                <div className="lg:col-span-5">
                  {destacadasLaterales.map((n) => (
                    <TarjetaLista key={n.id} noticia={n} />
                  ))}
                </div>
              </div>

              {cuadricula.length > 0 && (
                <div className="pt-8">
                  <ListaConCargarMas iniciales={cuadricula} porPagina={8} categoria={slug} />
                </div>
              )}
            </div>

            <aside className="pb-8 lg:col-span-3 lg:py-7">
              <div className="sticky top-20 space-y-8">
                <BloqueMasLeido titulo="Lo más leído" />
                <EspacioPublicitario espacio="sidebar_sticky" className="my-0" />
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
