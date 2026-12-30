import Image from 'next/image';
import Link from 'next/link';
import { cx } from '@/lib/utils';

/**
 * Logotipo oficial de Mundo Paisa. No se altera, recorta ni recolorea:
 * se usa siempre el archivo original del medio.
 */
export function Logo({
  tamano = 56,
  conTexto = true,
  compacto = false,
  className,
}: {
  tamano?: number;
  conTexto?: boolean;
  compacto?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cx('group flex items-center gap-3', className)}
      aria-label="Mundo Paisa · Ir a la portada"
    >
      <Image
        src="/brand/logo-mundopaisa.webp"
        alt="Mundo Paisa"
        width={tamano}
        height={tamano}
        priority
        className="shrink-0 rounded-full"
        style={{ width: tamano, height: tamano }}
      />
      {conTexto && (
        <span className="flex flex-col leading-none">
          <span
            className={cx(
              'font-display font-extrabold uppercase tracking-tight text-verde',
              compacto ? 'text-lg' : 'text-2xl sm:text-[1.75rem]'
            )}
          >
            Mundo<span className="text-oro-600">Paisa</span>
          </span>
          {!compacto && (
            <span className="mt-1 hidden font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-tinta-400 min-[420px]:block sm:text-[11px]">
              Noticias de Antioquia y el Eje Cafetero
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
