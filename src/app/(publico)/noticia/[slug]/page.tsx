import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BotonCompartir } from '@/components/publico/BotonCompartir';
import { EspacioPublicitario } from '@/components/publico/EspacioPublicitario';
import { TarjetaNoticia } from '@/components/publico/TarjetaNoticia';
import { AvisoDemo } from '@/components/publico/EtiquetaDemo';
import { RegistrarVisita } from '@/components/publico/RegistrarVisita';
import { Incrustado } from '@/components/publico/Incrustado';
import { IconoReloj, IconoInstagram, IconoFacebook, IconoTikTok } from '@/components/publico/Iconos';
import { noticiaPorSlug, noticiasRelacionadas, loMasLeido } from '@/lib/queries';
import { obtenerAjustes, SITE_URL } from '@/lib/site';
import { limpiarHtml } from '@/lib/sanitize';
import { fechaLarga, textoPlano, tiempoRelativo } from '@/lib/utils';

export const revalidate = 120;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const noticia = await noticiaPorSlug(slug);
  if (!noticia) return { title: 'Noticia no encontrada' };

  const titulo = noticia.seo_title || noticia.title;
  const descripcion = noticia.seo_description || noticia.dek || textoPlano(noticia.body, 160);
  const url = `${SITE_URL}/noticia/${noticia.slug}`;
  const imagen = noticia.cover_url ? [noticia.cover_url] : ['/brand/logo-mundopaisa.webp'];

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: noticia.canonical_url || url },
    openGraph: {
      type: 'article',
      title: titulo,
      description: descripcion,
      url,
      images: imagen,
      publishedTime: noticia.published_at ?? undefined,
      modifiedTime: noticia.updated_at,
      authors: [noticia.author_name],
      section: noticia.category?.name,
      tags: noticia.tags.map((t) => t.name),
    },
    twitter: { card: 'summary_large_image', title: titulo, description: descripcion, images: imagen },
  };
}

export default async function PaginaNoticia({ params }: Props) {
  const { slug } = await params;
  const noticia = await noticiaPorSlug(slug);
  if (!noticia) notFound();

  const [relacionadas, masLeido, ajustes] = await Promise.all([
    noticiasRelacionadas(noticia.id, noticia.category_id, 4),
    loMasLeido(24, 5),
    obtenerAjustes(),
  ]);

  const url = `${SITE_URL}/noticia/${noticia.slug}`;
  const cuerpo = limpiarHtml(noticia.body);
  const actualizada =
    noticia.published_at && new Date(noticia.updated_at) > new Date(noticia.published_at)
      ? noticia.updated_at
      : null;

  const datosNoticia = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: noticia.title.slice(0, 110),
    description: noticia.dek || textoPlano(noticia.body, 200),
    image: noticia.cover_url ? [noticia.cover_url] : [`${SITE_URL}/brand/logo-mundopaisa.webp`],
    datePublished: noticia.published_at,
    dateModified: noticia.updated_at,
    inLanguage: 'es-CO',
    isAccessibleForFree: true,
    articleSection: noticia.category?.name,
    keywords: noticia.tags.map((t) => t.name).join(', ') || undefined,
    wordCount: textoPlano(noticia.body, 1_000_000).split(/\s+/).length,
    author: [{ '@type': 'Organization', name: noticia.author_name, url: SITE_URL }],
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: ajustes.site_name,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/logo-mundopaisa.webp` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  const migas = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      ...(noticia.category
        ? [{
            '@type': 'ListItem',
            position: 2,
            name: noticia.category.name,
            item: `${SITE_URL}/${noticia.category.slug}`,
          }]
        : []),
      {
        '@type': 'ListItem',
        position: noticia.category ? 3 : 2,
        name: noticia.title,
        item: url,
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosNoticia) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(migas) }} />
      <RegistrarVisita articuloId={noticia.id} />

      <div className="contenedor-portal">
        {/* Migas de pan */}
        <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 pt-5 font-display text-[11px] font-semibold uppercase tracking-wide text-tinta-400">
          <Link href="/" className="transition-colors hover:text-verde">Inicio</Link>
          {noticia.category && (
            <>
              <span aria-hidden>›</span>
              <Link href={`/${noticia.category.slug}`} className="transition-colors hover:text-verde">
                {noticia.category.name}
              </Link>
            </>
          )}
          <span aria-hidden>›</span>
          <span className="text-tinta-600 line-clamp-1">{noticia.title}</span>
        </nav>

        <div className="grid gap-x-10 lg:grid-cols-12">
          {/* ---------------- Artículo ---------------- */}
          <article className="py-6 lg:col-span-8">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                {noticia.category && (
                  <Link
                    href={`/${noticia.category.slug}`}
                    className="bg-verde px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-white transition-colors hover:bg-oro hover:text-verde-900"
                  >
                    {noticia.category.name}
                  </Link>
                )}
                {noticia.is_breaking && (
                  <span className="bg-urgente px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-white">
                    Última hora
                  </span>
                )}
                {noticia.is_sponsored && (
                  <span className="border border-tinta-300 px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-tinta-600">
                    Contenido patrocinado
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-titular-xl text-tinta">{noticia.title}</h1>

              {noticia.dek && (
                <p className="mt-4 font-serif text-xl leading-relaxed text-tinta-600">{noticia.dek}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-tinta-100 py-3 font-display text-[12px] text-tinta-600">
                <span className="font-bold uppercase tracking-wide text-verde">{noticia.author_name}</span>
                <span className="flex items-center gap-1.5">
                  <IconoReloj size={13} />
                  <time dateTime={noticia.published_at ?? undefined}>
                    {fechaLarga(noticia.published_at)}
                  </time>
                </span>
                {actualizada && (
                  <span className="text-tinta-400">
                    Actualizada {tiempoRelativo(actualizada)}
                  </span>
                )}
                <span className="text-tinta-400">{noticia.reading_minutes} min de lectura</span>
              </div>

              <div className="mt-4">
                <BotonCompartir variante="barra" url={url} titulo={noticia.title} />
              </div>
            </header>

            {noticia.is_demo && (
              <div className="mt-6">
                <AvisoDemo />
              </div>
            )}

            {/* Imagen destacada */}
            {noticia.cover_url && (
              <figure className="mt-6">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-nota bg-tinta-100">
                  <Image
                    src={noticia.cover_url}
                    alt={noticia.cover_alt ?? noticia.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 820px"
                    className="object-cover"
                  />
                </div>
                {(noticia.cover_credit || noticia.cover_alt) && (
                  <figcaption className="mt-2 text-xs text-tinta-400">
                    {noticia.cover_alt}
                    {noticia.cover_credit && (
                      <span className="ml-1 font-medium">Foto: {noticia.cover_credit}</span>
                    )}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Video incrustado */}
            {noticia.video_url && (
              <div className="mt-7">
                <Incrustado url={noticia.video_url} vertical={noticia.video_vertical} titulo={noticia.title} />
              </div>
            )}

            {/* Cuerpo */}
            <div className="cuerpo-noticia mt-8 max-w-lectura" dangerouslySetInnerHTML={{ __html: cuerpo }} />

            <EspacioPublicitario espacio="article_inline" className="max-w-lectura" />

            {/* Fuente original */}
            {noticia.source_url && (
              <div className="mt-8 max-w-lectura rounded-nota border-l-4 border-verde bg-verde-50 px-4 py-3">
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-verde">
                  Fuente
                </p>
                <a
                  href={noticia.source_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-1 block break-words text-sm font-medium text-verde-600 underline underline-offset-2"
                >
                  {noticia.source_name || noticia.source_url}
                </a>
              </div>
            )}

            {/* Correcciones */}
            {noticia.corrections && (
              <div className="mt-6 max-w-lectura rounded-nota border-l-4 border-urgente bg-urgente-100 px-4 py-3">
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-urgente-700">
                  Corrección
                </p>
                <p className="mt-1 text-sm leading-relaxed text-tinta-800">{noticia.corrections}</p>
              </div>
            )}

            {/* Etiquetas */}
            {noticia.tags.length > 0 && (
              <div className="mt-8 max-w-lectura">
                <p className="mb-2 font-display text-[11px] font-bold uppercase tracking-wider text-tinta-400">
                  Etiquetas
                </p>
                <div className="flex flex-wrap gap-2">
                  {noticia.tags.map((t) => (
                    <Link
                      key={t.id}
                      href={`/etiqueta/${t.slug}`}
                      className="rounded-nota border border-tinta-200 px-2.5 py-1 font-display text-xs font-semibold text-tinta-600 transition-colors hover:border-verde hover:bg-verde-50 hover:text-verde"
                    >
                      #{t.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Compartir al pie */}
            <div className="mt-8 max-w-lectura border-t border-tinta-100 pt-5">
              <BotonCompartir variante="barra" url={url} titulo={noticia.title} />
            </div>

            {/* Redes del medio */}
            <div className="mt-6 flex max-w-lectura flex-wrap items-center gap-3 rounded-nota bg-verde-50 px-4 py-4">
              <p className="font-display text-sm font-bold uppercase tracking-tight text-verde">
                Sigue a {ajustes.site_name}
              </p>
              <div className="ml-auto flex gap-2">
                {[
                  { href: ajustes.instagram, Icono: IconoInstagram, nombre: 'Instagram' },
                  { href: ajustes.facebook, Icono: IconoFacebook, nombre: 'Facebook' },
                  { href: ajustes.tiktok, Icono: IconoTikTok, nombre: 'TikTok' },
                ]
                  .filter((r) => r.href)
                  .map(({ href, Icono, nombre }) => (
                    <a
                      key={nombre}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={nombre}
                      className="flex h-9 w-9 items-center justify-center rounded-nota bg-verde text-white transition-colors hover:bg-oro hover:text-verde-900"
                    >
                      <Icono size={18} />
                    </a>
                  ))}
              </div>
            </div>

            <EspacioPublicitario espacio="article_bottom" className="max-w-lectura" />
          </article>

          {/* ---------------- Columna lateral ---------------- */}
          <aside className="pb-8 lg:col-span-4 lg:py-6">
            <div className="sticky top-20 space-y-8">
              <EspacioPublicitario espacio="sidebar_top" className="my-0" />

              {masLeido.length > 0 && (
                <section>
                  <div className="seccion-titulo">
                    <h2>Lo más leído</h2>
                  </div>
                  <ol>
                    {masLeido.map((n, i) => (
                      <li key={n.id} className="flex gap-3 border-b border-tinta-100 py-3 last:border-0">
                        <span className="font-display text-2xl font-extrabold leading-none text-oro">
                          {i + 1}
                        </span>
                        <h3 className="text-titular-sm">
                          <Link href={`/noticia/${n.slug}`} className="enlace-titular recorte-3">
                            {n.title}
                          </Link>
                        </h3>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <EspacioPublicitario espacio="sidebar_sticky" className="my-0" />
            </div>
          </aside>
        </div>

        {/* ---------------- Relacionadas ---------------- */}
        {relacionadas.length > 0 && (
          <section className="border-t border-tinta-100 py-9">
            <div className="seccion-titulo">
              <h2>Noticias relacionadas</h2>
            </div>
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {relacionadas.map((n) => (
                <TarjetaNoticia key={n.id} noticia={n} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
