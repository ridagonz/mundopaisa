import Image from 'next/image';
import Link from 'next/link';
import { EtiquetaDemo } from './EtiquetaDemo';
import { IconoReloj, IconoVideo } from './Iconos';
import { cx, tiempoRelativo, recortar } from '@/lib/utils';
import type { ArticleCard } from '@/types/db';

function Antetitulo({ noticia }: { noticia: ArticleCard }) {
  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-2">
      {noticia.category && (
        <span className="kicker kicker-barra">{noticia.category.name}</span>
      )}
      {noticia.is_breaking && (
        <span className="font-display text-kicker uppercase text-urgente">Última hora</span>
      )}
      {noticia.is_sponsored && (
        <span className="font-display text-kicker uppercase text-tinta-400">Contenido patrocinado</span>
      )}
      {noticia.is_demo && <EtiquetaDemo />}
    </div>
  );
}

function PieFecha({ noticia, claro = false }: { noticia: ArticleCard; claro?: boolean }) {
  return (
    <div
      className={cx(
        'mt-2 flex items-center gap-1.5 font-display text-[11px] font-medium',
        claro ? 'text-white/70' : 'text-tinta-400'
      )}
    >
      <IconoReloj size={12} />
      <time dateTime={noticia.published_at ?? undefined}>{tiempoRelativo(noticia.published_at)}</time>
      <span aria-hidden>·</span>
      <span>{noticia.reading_minutes} min</span>
    </div>
  );
}

/** Tarjeta grande: foto arriba, titular y entradilla. Para la noticia principal de un bloque. */
export function TarjetaDestacada({
  noticia,
  prioridad = false,
  proporcion = 'aspect-[16/9]',
}: {
  noticia: ArticleCard;
  prioridad?: boolean;
  proporcion?: string;
}) {
  return (
    <article className="group">
      <Link href={`/noticia/${noticia.slug}`} className="block overflow-hidden rounded-nota bg-tinta-100">
        <div className={cx('relative w-full', proporcion)}>
          {noticia.cover_url ? (
            <Image
              src={noticia.cover_url}
              alt={noticia.cover_alt ?? noticia.title}
              fill
              priority={prioridad}
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <div className="h-full w-full bg-verde-100" />
          )}
          {noticia.video_url && (
            <span className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-verde-900/85 px-2 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">
              <IconoVideo size={13} /> Video
            </span>
          )}
        </div>
      </Link>

      <div className="pt-3">
        <Antetitulo noticia={noticia} />
        <h3 className="text-titular-lg">
          <Link href={`/noticia/${noticia.slug}`} className="enlace-titular recorte-3">
            {noticia.title}
          </Link>
        </h3>
        {noticia.dek && (
          <p className="mt-2 text-[15px] leading-relaxed text-tinta-600 recorte-2">
            {recortar(noticia.dek, 170)}
          </p>
        )}
        <PieFecha noticia={noticia} />
      </div>
    </article>
  );
}

/** Tarjeta estándar de cuadrícula. */
export function TarjetaNoticia({
  noticia,
  conEntradilla = false,
  proporcion = 'aspect-[16/10]',
}: {
  noticia: ArticleCard;
  conEntradilla?: boolean;
  proporcion?: string;
}) {
  return (
    <article className="group">
      <Link href={`/noticia/${noticia.slug}`} className="block overflow-hidden rounded-nota bg-tinta-100">
        <div className={cx('relative w-full', proporcion)}>
          {noticia.cover_url ? (
            <Image
              src={noticia.cover_url}
              alt={noticia.cover_alt ?? noticia.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <div className="h-full w-full bg-verde-100" />
          )}
          {noticia.video_url && (
            <span className="absolute bottom-2 left-2 flex items-center gap-1 bg-verde-900/85 px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-white">
              <IconoVideo size={11} /> Video
            </span>
          )}
        </div>
      </Link>

      <div className="pt-2.5">
        <Antetitulo noticia={noticia} />
        <h3 className="text-titular-md">
          <Link href={`/noticia/${noticia.slug}`} className="enlace-titular recorte-3">
            {noticia.title}
          </Link>
        </h3>
        {conEntradilla && noticia.dek && (
          <p className="mt-1.5 text-sm leading-relaxed text-tinta-600 recorte-2">
            {recortar(noticia.dek, 130)}
          </p>
        )}
        <PieFecha noticia={noticia} />
      </div>
    </article>
  );
}

/** Fila compacta con miniatura a la derecha. Para columnas laterales y listados. */
export function TarjetaLista({
  noticia,
  conMiniatura = true,
  numero,
}: {
  noticia: ArticleCard;
  conMiniatura?: boolean;
  numero?: number;
}) {
  return (
    <article className="group flex gap-3 border-b border-tinta-100 py-3 last:border-0">
      {typeof numero === 'number' && (
        <span className="shrink-0 pt-0.5 font-display text-2xl font-extrabold leading-none text-oro">
          {numero}
        </span>
      )}

      <div className="min-w-0 flex-1">
        {noticia.category && <span className="kicker">{noticia.category.name}</span>}
        {noticia.is_demo && <EtiquetaDemo className="ml-1.5" />}
        <h3 className="mt-1 text-titular-sm">
          <Link href={`/noticia/${noticia.slug}`} className="enlace-titular recorte-3">
            {noticia.title}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-center gap-1.5 font-display text-[11px] font-medium text-tinta-400">
          <IconoReloj size={11} />
          <time dateTime={noticia.published_at ?? undefined}>{tiempoRelativo(noticia.published_at)}</time>
        </div>
      </div>

      {conMiniatura && noticia.cover_url && (
        <Link
          href={`/noticia/${noticia.slug}`}
          className="relative h-[72px] w-[96px] shrink-0 overflow-hidden rounded-nota bg-tinta-100"
          tabIndex={-1}
          aria-hidden
        >
          <Image
            src={noticia.cover_url}
            alt=""
            fill
            sizes="96px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        </Link>
      )}
    </article>
  );
}

/** Tarjeta de video vertical 9:16. */
export function TarjetaVideoVertical({ noticia }: { noticia: ArticleCard }) {
  return (
    <article className="group w-[180px] shrink-0 sm:w-[210px]">
      <Link
        href={`/noticia/${noticia.slug}`}
        className="relative block aspect-[9/16] w-full overflow-hidden rounded-nota bg-verde-900"
      >
        {noticia.cover_url ? (
          <Image
            src={noticia.cover_url}
            alt={noticia.cover_alt ?? noticia.title}
            fill
            sizes="210px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="h-full w-full bg-verde-800" />
        )}
        <div className="absolute inset-0 velo-foto" />

        <span className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-verde-900">
          <IconoVideo size={15} />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-3">
          {noticia.category && (
            <span className="mb-1.5 inline-block bg-oro px-1.5 py-0.5 font-display text-[9px] font-extrabold uppercase tracking-wider text-verde-900">
              {noticia.category.name}
            </span>
          )}
          <h3 className="font-display text-[13px] font-bold leading-snug text-white recorte-4">
            {noticia.title}
          </h3>
        </div>
      </Link>
    </article>
  );
}
