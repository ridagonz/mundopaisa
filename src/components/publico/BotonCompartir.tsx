'use client';

import { useEffect, useRef, useState } from 'react';
import {
  IconoCompartir, IconoWhatsApp, IconoFacebook, IconoX, IconoTelegram, IconoEnlace,
} from './Iconos';
import { cx } from '@/lib/utils';

/**
 * Compartir en WhatsApp, Facebook, X, Telegram y copiar enlace.
 * Usa la hoja nativa del sistema cuando el navegador la ofrece (móvil).
 */
export function BotonCompartir({
  url,
  titulo,
  variante = 'icono',
  className,
}: {
  url?: string;
  titulo?: string;
  variante?: 'icono' | 'barra' | 'texto';
  className?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [enlace, setEnlace] = useState(url ?? '');
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!url && typeof window !== 'undefined') setEnlace(window.location.href);
  }, [url]);

  useEffect(() => {
    function fuera(e: MouseEvent) {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    }
    if (abierto) document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  const t = titulo ?? (typeof document !== 'undefined' ? document.title : 'Mundo Paisa');
  const u = encodeURIComponent(enlace);
  const te = encodeURIComponent(t);

  const redes = [
    { nombre: 'WhatsApp', href: `https://wa.me/?text=${te}%20${u}`, Icono: IconoWhatsApp, color: 'hover:bg-[#25D366] hover:text-white' },
    { nombre: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icono: IconoFacebook, color: 'hover:bg-[#1877F2] hover:text-white' },
    { nombre: 'X', href: `https://twitter.com/intent/tweet?text=${te}&url=${u}`, Icono: IconoX, color: 'hover:bg-black hover:text-white' },
    { nombre: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${te}`, Icono: IconoTelegram, color: 'hover:bg-[#229ED9] hover:text-white' },
  ];

  async function copiar() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      setCopiado(false);
    }
  }

  async function compartirNativo() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: t, url: enlace });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  // Barra horizontal fija (pie del artículo)
  if (variante === 'barra') {
    return (
      <div className={cx('flex flex-wrap items-center gap-2', className)}>
        <span className="mr-1 font-display text-xs font-bold uppercase tracking-wider text-tinta-400">
          Compartir
        </span>
        {redes.map(({ nombre, href, Icono, color }) => (
          <a
            key={nombre}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Compartir en ${nombre}`}
            className={cx(
              'flex h-9 w-9 items-center justify-center rounded-nota border border-tinta-200 text-tinta-600 transition-colors',
              color
            )}
          >
            <Icono size={18} />
          </a>
        ))}
        <button
          type="button"
          onClick={copiar}
          aria-label="Copiar enlace"
          className="flex h-9 items-center gap-1.5 rounded-nota border border-tinta-200 px-3 text-tinta-600 transition-colors hover:border-verde hover:text-verde"
        >
          <IconoEnlace size={17} />
          <span className="font-display text-xs font-semibold">{copiado ? '¡Copiado!' : 'Copiar'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={caja}>
      <button
        type="button"
        onClick={async () => {
          const nativo = await compartirNativo();
          if (!nativo) setAbierto((v) => !v);
        }}
        aria-expanded={abierto}
        aria-haspopup="menu"
        aria-label="Compartir esta página"
        className={cx(
          variante === 'texto'
            ? 'inline-flex items-center gap-2 rounded-nota border border-white/25 px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-white transition-colors hover:border-oro hover:text-oro'
            : 'inline-flex h-9 w-9 items-center justify-center rounded-nota text-white/90 transition-colors hover:bg-white/10 hover:text-oro',
          className
        )}
      >
        <IconoCompartir size={variante === 'texto' ? 15 : 18} />
        {variante === 'texto' && <span>Compartir</span>}
      </button>

      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 animate-entrada rounded-nota border border-tinta-200 bg-white p-2 shadow-barra"
        >
          {redes.map(({ nombre, href, Icono }) => (
            <a
              key={nombre}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              className="flex items-center gap-3 rounded-nota px-3 py-2 text-sm text-tinta-800 transition-colors hover:bg-verde-50"
              onClick={() => setAbierto(false)}
            >
              <Icono size={18} className="text-verde" />
              {nombre}
            </a>
          ))}
          <button
            type="button"
            onClick={copiar}
            role="menuitem"
            className="flex w-full items-center gap-3 rounded-nota px-3 py-2 text-left text-sm text-tinta-800 transition-colors hover:bg-verde-50"
          >
            <IconoEnlace size={18} className="text-verde" />
            {copiado ? 'Enlace copiado' : 'Copiar enlace'}
          </button>
        </div>
      )}
    </div>
  );
}
