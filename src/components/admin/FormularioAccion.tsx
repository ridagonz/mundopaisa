'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { cx } from '@/lib/utils';
import type { Resultado } from '@/app/admin/acciones';

/**
 * Envuelve un formulario que llama a una acción de servidor y muestra el
 * resultado sin recargar la página.
 */
export function FormularioAccion({
  accion,
  children,
  textoBoton = 'Guardar',
  className,
  alTerminar,
  reiniciarAlGuardar = false,
}: {
  accion: (datos: FormData) => Promise<Resultado>;
  children: React.ReactNode;
  textoBoton?: string;
  className?: string;
  alTerminar?: (r: Resultado) => void;
  reiniciarAlGuardar?: boolean;
}) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [resultado, setResultado] = useState<Resultado | null>(null);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const datos = new FormData(formulario);

    iniciar(async () => {
      const r = await accion(datos);
      setResultado(r);
      if (r.ok) {
        if (reiniciarAlGuardar) formulario.reset();
        router.refresh();
      }
      alTerminar?.(r);
      setTimeout(() => setResultado(null), 4000);
    });
  }

  return (
    <form onSubmit={enviar} className={className}>
      {children}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pendiente} className="boton-primario">
          {pendiente ? 'Guardando…' : textoBoton}
        </button>
        {resultado && (
          <p
            role="status"
            className={cx(
              'rounded-nota px-3 py-1.5 text-sm font-medium',
              resultado.ok ? 'bg-verde-100 text-verde-700' : 'bg-urgente-100 text-urgente-700'
            )}
          >
            {resultado.mensaje}
          </p>
        )}
      </div>
    </form>
  );
}

/** Botón suelto que ejecuta una acción de servidor con confirmación opcional. */
export function BotonAccion({
  accion,
  texto,
  confirmar,
  variante = 'secundario',
}: {
  accion: () => Promise<Resultado>;
  texto: string;
  confirmar?: string;
  variante?: 'primario' | 'secundario' | 'peligro';
}) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();

  const clases = {
    primario: 'boton-primario',
    secundario: 'boton-secundario',
    peligro:
      'inline-flex items-center rounded-nota border border-urgente px-3 py-1.5 font-display text-xs font-bold uppercase text-urgente transition-colors hover:bg-urgente hover:text-white',
  }[variante];

  return (
    <button
      type="button"
      disabled={pendiente}
      className={clases}
      onClick={() => {
        if (confirmar && !confirm(confirmar)) return;
        iniciar(async () => {
          await accion();
          router.refresh();
        });
      }}
    >
      {pendiente ? '…' : texto}
    </button>
  );
}
