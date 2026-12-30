'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  cambiarEstadoNoticia, enviarAPapelera, restaurarNoticia, eliminarDefinitivamente,
} from '@/app/admin/acciones';
import { PERMISOS } from '@/lib/roles';
import type { ArticleStatus, UserRole } from '@/types/db';

export function AccionesFila({
  id,
  slug,
  estado,
  enPapelera,
  rol,
}: {
  id: string;
  slug: string;
  estado: string;
  enPapelera: boolean;
  rol: UserRole;
}) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [aviso, setAviso] = useState<string | null>(null);

  function ejecutar(accion: () => Promise<{ ok: boolean; mensaje: string }>) {
    iniciar(async () => {
      const r = await accion();
      setAviso(r.mensaje);
      router.refresh();
      setTimeout(() => setAviso(null), 3500);
    });
  }

  if (enPapelera) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={pendiente}
          onClick={() => ejecutar(() => restaurarNoticia(id))}
          className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-verde hover:bg-verde-50"
        >
          Restaurar
        </button>
        {PERMISOS.eliminar(rol) && (
          <button
            type="button"
            disabled={pendiente}
            onClick={() => {
              if (confirm('Esta acción elimina la noticia de forma definitiva. ¿Continuar?')) {
                ejecutar(() => eliminarDefinitivamente(id));
              }
            }}
            className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-urgente hover:bg-urgente-100"
          >
            Eliminar
          </button>
        )}
        {aviso && <span className="text-[11px] text-tinta-400">{aviso}</span>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/admin/noticias/${id}`}
        className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-tinta-600 hover:bg-tinta-100"
      >
        Editar
      </Link>

      {estado === 'published' ? (
        <>
          <Link
            href={`/noticia/${slug}`}
            target="_blank"
            className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-tinta-600 hover:bg-tinta-100"
          >
            Ver
          </Link>
          {PERMISOS.publicar(rol) && (
            <button
              type="button"
              disabled={pendiente}
              onClick={() => ejecutar(() => cambiarEstadoNoticia(id, 'draft' as ArticleStatus))}
              className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-oro-700 hover:bg-oro-50"
            >
              Despublicar
            </button>
          )}
        </>
      ) : (
        PERMISOS.publicar(rol) && (
          <button
            type="button"
            disabled={pendiente}
            onClick={() => ejecutar(() => cambiarEstadoNoticia(id, 'published' as ArticleStatus))}
            className="rounded-nota bg-verde px-2 py-1 font-display text-[11px] font-bold text-white hover:bg-verde-600"
          >
            Publicar
          </button>
        )
      )}

      {PERMISOS.publicar(rol) && (
        <button
          type="button"
          disabled={pendiente}
          onClick={() => {
            if (confirm('¿Enviar esta noticia a la papelera?')) ejecutar(() => enviarAPapelera(id));
          }}
          className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-urgente hover:bg-urgente-100"
        >
          Papelera
        </button>
      )}

      {aviso && <span className="ml-1 text-[11px] text-tinta-400">{aviso}</span>}
    </div>
  );
}
