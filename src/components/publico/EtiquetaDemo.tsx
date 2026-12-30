import { cx } from '@/lib/utils';

/**
 * Marca visible para el contenido de demostración.
 * Garantiza que ninguna pieza de ejemplo se confunda con una noticia real.
 */
export function EtiquetaDemo({
  sobreFoto = false,
  className,
}: {
  sobreFoto?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 px-2 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.1em]',
        sobreFoto
          ? 'bg-white/90 text-verde-900'
          : 'rounded-nota bg-oro-100 text-oro-700 ring-1 ring-oro-300',
        className
      )}
      title="Pieza de demostración: no corresponde a un hecho real"
    >
      Demo
    </span>
  );
}

/** Aviso a página completa para las noticias de ejemplo. */
export function AvisoDemo() {
  return (
    <div className="mb-6 flex gap-3 rounded-nota border-l-4 border-oro bg-oro-50 px-4 py-3">
      <span className="mt-0.5 font-display text-base font-extrabold text-oro-700">!</span>
      <p className="text-sm leading-relaxed text-tinta-800">
        <strong className="font-display font-bold uppercase tracking-wide text-oro-700">
          Contenido de demostración.
        </strong>{' '}
        Esta pieza se creó únicamente para probar el diseño y el funcionamiento del portal.
        No describe hechos reales ni debe citarse como información periodística.
      </p>
    </div>
  );
}
