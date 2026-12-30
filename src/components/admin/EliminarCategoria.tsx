'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { eliminarCategoria } from '@/app/admin/acciones';

/**
 * Elimina una categoría preguntando antes a dónde se mueven sus noticias.
 * Nunca se borra contenido por arrastre.
 */
export function EliminarCategoria({
  id,
  nombre,
  cantidad,
  otras,
}: {
  id: string;
  nombre: string;
  cantidad: number;
  otras: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [destino, setDestino] = useState('');
  const [pendiente, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="font-display text-xs font-bold uppercase text-urgente hover:underline"
      >
        Eliminar categoría
      </button>
    );
  }

  return (
    <div className="rounded-nota bg-urgente-100 p-3">
      <p className="text-sm font-medium text-urgente-700">
        Vas a eliminar «{nombre}».
        {cantidad > 0
          ? ` Tiene ${cantidad} ${cantidad === 1 ? 'noticia' : 'noticias'}: elige a dónde pasan.`
          : ' No tiene noticias asociadas.'}
      </p>

      {cantidad > 0 && (
        <select
          value={destino}
          onChange={(e) => setDestino(e.target.value)}
          className="campo mt-2"
        >
          <option value="">Dejarlas sin sección</option>
          {otras.map((o) => (
            <option key={o.id} value={o.id}>Mover a «{o.name}»</option>
          ))}
        </select>
      )}

      {error && <p className="mt-2 text-sm text-urgente-700">{error}</p>}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={pendiente}
          onClick={() =>
            iniciar(async () => {
              const r = await eliminarCategoria(id, destino || null);
              if (!r.ok) {
                setError(r.mensaje);
                return;
              }
              setAbierto(false);
              router.refresh();
            })
          }
          className="rounded-nota bg-urgente px-3 py-1.5 font-display text-xs font-bold uppercase text-white"
        >
          {pendiente ? 'Eliminando…' : 'Confirmar'}
        </button>
        <button
          type="button"
          onClick={() => setAbierto(false)}
          className="rounded-nota border border-tinta-300 bg-white px-3 py-1.5 font-display text-xs font-bold uppercase text-tinta-600"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
