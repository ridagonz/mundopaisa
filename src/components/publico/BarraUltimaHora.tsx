'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IconoPausa, IconoReproducir, IconoRayo } from './Iconos';
import { cx } from '@/lib/utils';
import type { BreakingItem } from '@/types/db';

/**
 * Franja de última hora. El movimiento se detiene con el botón, al pasar el
 * puntero y cuando el sistema pide movimiento reducido.
 */
export function BarraUltimaHora({ titulares }: { titulares: BreakingItem[] }) {
  const [enPausa, setEnPausa] = useState(false);
  const [sobre, setSobre] = useState(false);
  const [movimientoReducido, setMovimientoReducido] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMovimientoReducido(mq.matches);
    const cambio = (e: MediaQueryListEvent) => setMovimientoReducido(e.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);

  if (!titulares.length) return null;

  const detenido = enPausa || sobre || movimientoReducido;
  // Se duplica la lista para que el desplazamiento sea continuo.
  const serie = [...titulares, ...titulares];

  return (
    <div className="border-b border-tinta-100 bg-tinta-50">
      <div className="contenedor-portal flex items-stretch">
        <div className="flex shrink-0 items-center gap-1.5 bg-urgente px-3 py-2.5 text-white sm:px-4">
          <IconoRayo size={15} className="animate-latido" />
          <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.1em] sm:text-xs">
            Última hora
          </span>
        </div>

        <div
          className="relative flex-1 overflow-hidden"
          onMouseEnter={() => setSobre(true)}
          onMouseLeave={() => setSobre(false)}
        >
          <div
            className={cx(
              'flex w-max items-center gap-0 py-2.5 animate-marquesina',
              detenido && '![animation-play-state:paused]'
            )}
            style={movimientoReducido ? { animation: 'none' } : undefined}
          >
            {serie.map((t, i) => {
              const contenido = (
                <span className="flex items-center gap-3 whitespace-nowrap px-5 text-[13px] font-medium text-tinta-800 transition-colors hover:text-verde sm:text-sm">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-oro" aria-hidden />
                  {t.text}
                </span>
              );
              return t.url ? (
                <Link key={`${t.id}-${i}`} href={t.url} aria-hidden={i >= titulares.length}>
                  {contenido}
                </Link>
              ) : (
                <span key={`${t.id}-${i}`} aria-hidden={i >= titulares.length}>
                  {contenido}
                </span>
              );
            })}
          </div>

          {/* Desvanecido lateral para que el texto no se corte en seco */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-tinta-50 to-transparent" />
        </div>

        <button
          type="button"
          onClick={() => setEnPausa((v) => !v)}
          aria-label={enPausa ? 'Reanudar titulares' : 'Detener titulares'}
          aria-pressed={enPausa}
          className="flex shrink-0 items-center justify-center border-l border-tinta-200 px-3 text-tinta-400 transition-colors hover:text-verde"
        >
          {enPausa ? <IconoReproducir size={15} /> : <IconoPausa size={15} />}
        </button>
      </div>
    </div>
  );
}
