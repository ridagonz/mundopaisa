'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconoFlechaIzq, IconoFlechaDer, IconoPausa, IconoReproducir, IconoReloj } from './Iconos';
import { EtiquetaDemo } from './EtiquetaDemo';
import { cx, fechaCorta, soloHora, recortar } from '@/lib/utils';
import type { ArticleCard } from '@/types/db';

const INTERVALO = 6000;

/**
 * Carrusel editorial con las cinco noticias principales del día.
 * Rotación automática, flechas, indicadores, pausa, arrastre táctil y
 * respeto por la preferencia de movimiento reducido del sistema.
 */
export function CarruselPrincipal({ noticias }: { noticias: ArticleCard[] }) {
  const [actual, setActual] = useState(0);
  const [enPausa, setEnPausa] = useState(false);
  const [sobre, setSobre] = useState(false);
  const [movimientoReducido, setMovimientoReducido] = useState(false);
  const inicioX = useRef<number | null>(null);

  const total = noticias.length;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMovimientoReducido(mq.matches);
    const cambio = (e: MediaQueryListEvent) => setMovimientoReducido(e.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);

  const ir = useCallback((i: number) => setActual(((i % total) + total) % total), [total]);
  const siguiente = useCallback(() => ir(actual + 1), [actual, ir]);
  const anterior = useCallback(() => ir(actual - 1), [actual, ir]);

  // Rotación automática
  useEffect(() => {
    if (total <= 1 || enPausa || sobre || movimientoReducido) return;
    const id = setTimeout(siguiente, INTERVALO);
    return () => clearTimeout(id);
  }, [actual, enPausa, sobre, movimientoReducido, siguiente, total]);

  // Navegación con teclado cuando el carrusel tiene el foco
  function teclado(e: React.KeyboardEvent) {
    if (e.key === 'ArrowRight') { e.preventDefault(); siguiente(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); anterior(); }
  }

  // Arrastre táctil
  function tocarInicio(e: React.TouchEvent) { inicioX.current = e.touches[0].clientX; }
  function tocarFin(e: React.TouchEvent) {
    if (inicioX.current === null) return;
    const delta = e.changedTouches[0].clientX - inicioX.current;
    if (Math.abs(delta) > 45) (delta < 0 ? siguiente : anterior)();
    inicioX.current = null;
  }

  if (!total) return null;

  return (
    <section
      className="relative overflow-hidden rounded-nota bg-verde-900"
      aria-roledescription="carrusel"
      aria-label="Noticias principales del día"
      onKeyDown={teclado}
      onMouseEnter={() => setSobre(true)}
      onMouseLeave={() => setSobre(false)}
      onTouchStart={tocarInicio}
      onTouchEnd={tocarFin}
      tabIndex={0}
    >
      {/* Vertical en móvil, panorámica en tableta y altura fija en escritorio,
          para que quede a la par de la columna de últimas noticias. */}
      <div className="relative aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-[576px]">
        {noticias.map((n, i) => {
          const visible = i === actual;
          return (
            <article
              key={n.id}
              className={cx(
                'absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none',
                visible ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              )}
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}`}
              aria-hidden={!visible}
            >
              {n.cover_url ? (
                <Image
                  src={n.cover_url}
                  alt={n.cover_alt ?? n.title}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className={cx(
                    'object-cover transition-transform duration-[8000ms] ease-out motion-reduce:transition-none',
                    visible ? 'scale-105' : 'scale-100'
                  )}
                />
              ) : (
                <div className="h-full w-full bg-verde-800" />
              )}

              <div className="absolute inset-0 velo-foto" />

              <div className="absolute inset-x-0 bottom-0 p-5 pb-16 sm:p-7 sm:pb-16 lg:p-9 lg:pb-16">
                <div className="flex flex-wrap items-center gap-2">
                  {n.category && (
                    <Link
                      href={`/${n.category.slug}`}
                      tabIndex={visible ? 0 : -1}
                      className="inline-block bg-oro px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-verde-900 transition-colors hover:bg-white"
                    >
                      {n.category.name}
                    </Link>
                  )}
                  {n.is_breaking && (
                    <span className="inline-block bg-urgente px-2.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-white">
                      Última hora
                    </span>
                  )}
                  {n.is_demo && <EtiquetaDemo sobreFoto />}
                </div>

                <h2 className="mt-3 max-w-4xl text-titular-xl text-white drop-shadow-sm">
                  <Link
                    href={`/noticia/${n.slug}`}
                    tabIndex={visible ? 0 : -1}
                    className="transition-colors hover:text-oro-300 focus-visible:text-oro-300"
                  >
                    {n.title}
                  </Link>
                </h2>

                {n.dek && (
                  <p className="mt-3 hidden max-w-2xl text-[15px] leading-relaxed text-white/85 recorte-2 sm:block">
                    {recortar(n.dek, 190)}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[12px] font-medium text-white/70">
                  <span className="flex items-center gap-1.5">
                    <IconoReloj size={14} />
                    {fechaCorta(n.published_at)} · {soloHora(n.published_at)}
                  </span>
                  <Link
                    href={`/noticia/${n.slug}`}
                    tabIndex={visible ? 0 : -1}
                    className="font-bold uppercase tracking-wide text-oro transition-colors hover:text-white"
                  >
                    Leer la noticia completa →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* ---------- Controles ---------- */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-t from-verde-900/90 to-transparent px-4 pb-3 pt-6 sm:px-6">
        <div className="flex items-center gap-2" role="tablist" aria-label="Elegir noticia">
          {noticias.map((n, i) => (
            <button
              key={n.id}
              type="button"
              role="tab"
              aria-selected={i === actual}
              aria-label={`Noticia ${i + 1}: ${recortar(n.title, 60)}`}
              onClick={() => ir(i)}
              className={cx(
                'group relative flex h-7 items-center justify-center rounded-nota font-display text-[11px] font-bold transition-all duration-300',
                i === actual
                  ? 'w-9 bg-oro text-verde-900'
                  : 'w-7 bg-white/20 text-white/80 hover:bg-white/35'
              )}
            >
              {i + 1}
              {/* Barra de progreso de la diapositiva activa */}
              {i === actual && !enPausa && !sobre && !movimientoReducido && (
                <span
                  key={`p-${actual}`}
                  className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-verde-900/40"
                  style={{ animation: `progresoCarrusel ${INTERVALO}ms linear forwards` }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEnPausa((v) => !v)}
            aria-label={enPausa ? 'Reanudar rotación automática' : 'Pausar rotación automática'}
            aria-pressed={enPausa}
            className="flex h-9 w-9 items-center justify-center rounded-nota bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            {enPausa ? <IconoReproducir size={15} /> : <IconoPausa size={15} />}
          </button>
          <button
            type="button"
            onClick={anterior}
            aria-label="Noticia anterior"
            className="flex h-9 w-9 items-center justify-center rounded-nota bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            <IconoFlechaIzq size={17} />
          </button>
          <button
            type="button"
            onClick={siguiente}
            aria-label="Noticia siguiente"
            className="flex h-9 w-9 items-center justify-center rounded-nota bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            <IconoFlechaDer size={17} />
          </button>
        </div>
      </div>

      {/* Anuncio para lectores de pantalla */}
      <p className="sr-only" aria-live="polite">
        Noticia {actual + 1} de {total}: {noticias[actual]?.title}
      </p>

      <style>{`
        @keyframes progresoCarrusel { from { transform: scaleX(0) } to { transform: scaleX(1) } }
      `}</style>
    </section>
  );
}
