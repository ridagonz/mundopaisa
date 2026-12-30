import Image from 'next/image';
import { anuncioDeEspacio } from '@/lib/queries';
import { limpiarHtmlAnuncio } from '@/lib/sanitize';
import { cx } from '@/lib/utils';
import type { AdSlot } from '@/types/db';

/**
 * Espacio publicitario administrable.
 * Si no hay campaña vigente para la posición, no se renderiza nada:
 * el hueco no queda reservado ni se ve un recuadro vacío.
 */
export async function EspacioPublicitario({
  espacio,
  className,
  etiqueta = true,
}: {
  espacio: AdSlot;
  className?: string;
  etiqueta?: boolean;
}) {
  const anuncio = await anuncioDeEspacio(espacio);
  if (!anuncio) return null;

  const creatividad = anuncio.image_url ? (
    <Image
      src={anuncio.image_url}
      alt={anuncio.alt ?? anuncio.name}
      width={1200}
      height={300}
      className="h-auto w-full rounded-nota"
      sizes="(max-width: 1024px) 100vw, 970px"
    />
  ) : anuncio.html ? (
    <div dangerouslySetInnerHTML={{ __html: limpiarHtmlAnuncio(anuncio.html) }} />
  ) : null;

  if (!creatividad) return null;

  return (
    <aside className={cx('my-6', className)} aria-label="Publicidad">
      {etiqueta && (
        <p className="mb-1 text-center font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-tinta-400">
          Publicidad
        </p>
      )}
      {anuncio.link_url ? (
        <a
          href={anuncio.link_url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block"
        >
          {creatividad}
        </a>
      ) : (
        creatividad
      )}
    </aside>
  );
}
