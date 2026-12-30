import Link from 'next/link';

export function TituloSeccion({
  titulo,
  enlace,
  textoEnlace = 'Ver todo',
  acento,
}: {
  titulo: string;
  enlace?: string;
  textoEnlace?: string;
  acento?: string;
}) {
  return (
    <div className="seccion-titulo" style={acento ? { borderBottomColor: acento } : undefined}>
      <h2>{titulo}</h2>
      {enlace && (
        <Link
          href={enlace}
          className="ml-auto font-display text-xs font-bold uppercase tracking-wide text-tinta-400 transition-colors hover:text-verde"
        >
          {textoEnlace} →
        </Link>
      )}
    </div>
  );
}
