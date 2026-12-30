import Link from 'next/link';
import { TituloSeccion } from './TituloSeccion';
import {
  TarjetaDestacada, TarjetaNoticia, TarjetaLista, TarjetaVideoVertical,
} from './TarjetaNoticia';
import { ListaConCargarMas } from './ListaConCargarMas';
import { IconoInstagram, IconoFacebook, IconoTikTok } from './Iconos';
import { ultimasNoticias, noticiasPorCategoria, loMasLeido, noticiasConVideo } from '@/lib/queries';
import { tiempoRelativo } from '@/lib/utils';
import type { HomeBlock, SiteSettings } from '@/types/db';

/* ---------------- Últimas noticias ---------------- */
export async function BloqueUltimas({ titulo }: { titulo: string }) {
  const noticias = await ultimasNoticias(9, 5);
  if (!noticias.length) return null;

  return (
    <section className="py-8">
      <TituloSeccion titulo={titulo} />
      <ListaConCargarMas iniciales={noticias} porPagina={9} />
    </section>
  );
}

/* ---------------- Lo más leído ---------------- */
export async function BloqueMasLeido({ titulo }: { titulo: string }) {
  const lista = await loMasLeido(24, 5);
  if (!lista.length) return null;

  return (
    <section aria-labelledby="mas-leido">
      <div className="seccion-titulo">
        <h2 id="mas-leido">{titulo}</h2>
        <span className="ml-auto font-display text-[10px] font-bold uppercase tracking-wider text-tinta-400">
          Últimas 24 h
        </span>
      </div>

      <ol className="space-y-0">
        {lista.map((n, i) => (
          <li key={n.id} className="flex gap-3 border-b border-tinta-100 py-3 last:border-0">
            <span className="shrink-0 font-display text-[28px] font-extrabold leading-none text-oro">
              {i + 1}
            </span>
            <div className="min-w-0">
              {n.category_name && <span className="kicker">{n.category_name}</span>}
              <h3 className="mt-0.5 text-titular-sm">
                <Link href={`/noticia/${n.slug}`} className="enlace-titular recorte-3">
                  {n.title}
                </Link>
              </h3>
              <p className="mt-1 font-display text-[11px] text-tinta-400">
                {tiempoRelativo(n.published_at)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- Una principal + cuatro ---------------- */
export async function BloqueLeadMasCuatro({
  titulo,
  slugCategoria,
  acento,
}: {
  titulo: string;
  slugCategoria: string;
  acento?: string;
}) {
  const noticias = await noticiasPorCategoria(slugCategoria, 5);
  if (noticias.length < 2) return null;

  const [principal, ...resto] = noticias;

  return (
    <section className="py-8">
      <TituloSeccion titulo={titulo} enlace={`/${slugCategoria}`} acento={acento} />
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TarjetaDestacada noticia={principal} />
        </div>
        <div className="lg:col-span-5">
          {resto.map((n) => (
            <TarjetaLista key={n.id} noticia={n} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Cuadrícula de categoría ---------------- */
export async function BloqueCuadricula({
  titulo,
  slugCategoria,
  cantidad = 4,
  columnas = 4,
  acento,
}: {
  titulo: string;
  slugCategoria: string;
  cantidad?: number;
  columnas?: 3 | 4;
  acento?: string;
}) {
  const noticias = await noticiasPorCategoria(slugCategoria, cantidad);
  if (!noticias.length) return null;

  // Nunca se dejan columnas vacías: la rejilla se ajusta a lo que hay.
  const efectivas = Math.min(columnas, noticias.length);
  const rejilla =
    efectivas >= 4
      ? 'sm:grid-cols-2 lg:grid-cols-4'
      : efectivas === 3
        ? 'sm:grid-cols-2 lg:grid-cols-3'
        : efectivas === 2
          ? 'sm:grid-cols-2'
          : 'sm:grid-cols-2 lg:grid-cols-2';

  return (
    <section className="py-8">
      <TituloSeccion titulo={titulo} enlace={`/${slugCategoria}`} acento={acento} />
      <div className={`grid gap-x-6 gap-y-8 ${rejilla}`}>
        {noticias.map((n) => (
          <TarjetaNoticia key={n.id} noticia={n} />
        ))}
      </div>
    </section>
  );
}

/* ---------------- Noticias en video (9:16) ---------------- */
export async function BloqueVideos({ titulo }: { titulo: string }) {
  const noticias = await noticiasConVideo(10);
  if (!noticias.length) return null;

  return (
    <section className="-mx-4 my-8 bg-verde-900 px-4 py-9 sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6">
      <div className="mx-auto w-full max-w-portal">
        <div className="mb-5 flex items-baseline gap-3 border-b-2 border-oro pb-2">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
            {titulo}
          </h2>
          <Link
            href="/videos"
            className="ml-auto font-display text-xs font-bold uppercase tracking-wide text-oro transition-colors hover:text-white"
          >
            Ver todos →
          </Link>
        </div>

        <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 sin-barra">
          {noticias.map((n) => (
            <div key={n.id} className="snap-start">
              <TarjetaVideoVertical noticia={n} />
            </div>
          ))}
        </div>

        <p className="mt-3 font-display text-[11px] uppercase tracking-wider text-white/40">
          Desliza para ver más · formato vertical 9:16
        </p>
      </div>
    </section>
  );
}

/* ---------------- Síguenos en redes ---------------- */
export function BloqueRedes({ ajustes }: { ajustes: SiteSettings }) {
  const redes = [
    {
      nombre: 'Instagram',
      usuario: '@elmundopaisa',
      href: ajustes.instagram,
      Icono: IconoInstagram,
      clase: 'from-[#833AB4] via-[#E1306C] to-[#F77737]',
    },
    {
      nombre: 'Facebook',
      usuario: 'Mundo Paisa',
      href: ajustes.facebook,
      Icono: IconoFacebook,
      clase: 'from-[#1877F2] to-[#0C4FA8]',
    },
    {
      nombre: 'TikTok',
      usuario: '@mundo.paisa',
      href: ajustes.tiktok,
      Icono: IconoTikTok,
      clase: 'from-[#111] to-[#333]',
    },
  ].filter((r) => r.href);

  if (!redes.length) return null;

  return (
    <section className="py-8">
      <TituloSeccion titulo="Síguenos en redes" />
      <div className="grid gap-4 sm:grid-cols-3">
        {redes.map(({ nombre, usuario, href, Icono, clase }) => (
          <a
            key={nombre}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center gap-4 rounded-nota bg-gradient-to-br ${clase} p-5 text-white transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Icono size={24} />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-base font-extrabold uppercase tracking-tight">
                {nombre}
              </span>
              <span className="block truncate text-sm text-white/80">{usuario}</span>
            </span>
            <span className="ml-auto font-display text-xs font-bold uppercase tracking-wide opacity-70 transition-opacity group-hover:opacity-100">
              Seguir →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Enrutador de bloques ---------------- */
export async function RenderizarBloque({
  bloque,
  ajustes,
}: {
  bloque: HomeBlock & { category?: { slug: string; name: string } | null };
  ajustes: SiteSettings;
}) {
  const slug = bloque.category?.slug ?? (bloque.settings?.categoria as string | undefined);
  const cantidad = Number(bloque.settings?.cantidad ?? 4);
  const columnas = (Number(bloque.settings?.columnas ?? 4) === 3 ? 3 : 4) as 3 | 4;

  switch (bloque.type) {
    case 'latest':
      return <BloqueUltimas titulo={bloque.title} />;
    case 'lead_plus_four':
      return slug ? <BloqueLeadMasCuatro titulo={bloque.title} slugCategoria={slug} /> : null;
    case 'grid':
      return slug ? (
        <BloqueCuadricula titulo={bloque.title} slugCategoria={slug} cantidad={cantidad} columnas={columnas} />
      ) : null;
    case 'video':
      return <BloqueVideos titulo={bloque.title} />;
    case 'social':
      return <BloqueRedes ajustes={ajustes} />;
    default:
      return null;
  }
}
