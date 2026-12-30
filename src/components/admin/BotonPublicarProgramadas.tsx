'use client';

import { useState, useTransition } from 'react';
import { publicarProgramadas } from '@/app/admin/acciones';

export function BotonPublicarProgramadas() {
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={pendiente}
        onClick={() =>
          iniciar(async () => {
            const r = await publicarProgramadas();
            setMensaje(r.mensaje);
          })
        }
        className="boton-secundario w-full"
      >
        {pendiente ? 'Revisando…' : 'Publicar las que ya vencieron'}
      </button>
      {mensaje && <p className="mt-2 text-xs text-tinta-600">{mensaje}</p>}
    </div>
  );
}
