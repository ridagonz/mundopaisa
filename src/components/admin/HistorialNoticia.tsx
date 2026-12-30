import { fechaLarga } from '@/lib/utils';
import type { Revision } from '@/types/db';

const ETIQUETA_ACCION: Record<string, string> = {
  create: 'Creó la noticia',
  update: 'Editó el contenido',
  'status:published': 'Publicó',
  'status:draft': 'Pasó a borrador',
  'status:review': 'Envió a revisión',
  'status:scheduled': 'Programó la publicación',
  'status:archived': 'Archivó',
};

export function HistorialNoticia({ revisiones }: { revisiones: Revision[] }) {
  if (!revisiones.length) return null;

  return (
    <section className="mt-8 rounded-nota border border-tinta-200 bg-white p-5">
      <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
        Historial de cambios
      </h2>
      <ol className="space-y-2.5">
        {revisiones.map((r) => (
          <li key={r.id} className="flex flex-wrap items-baseline gap-x-2 border-b border-tinta-50 pb-2 text-sm last:border-0">
            <span className="font-display font-semibold text-tinta">
              {ETIQUETA_ACCION[r.action] ?? r.action}
            </span>
            <span className="text-tinta-600">· {r.editor_name ?? 'Sistema'}</span>
            <span className="ml-auto text-xs text-tinta-400">{fechaLarga(r.created_at)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-tinta-400">
        Se registra quién hizo cada cambio y cuándo. El contenido anterior no se restaura
        automáticamente: si necesitas recuperar una versión, pídela al administrador de la base de datos.
      </p>
    </section>
  );
}
