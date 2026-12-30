'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { reordenarBloques, alternarBloque, guardarBloque } from '@/app/admin/acciones';
import { cx } from '@/lib/utils';
import type { Category, HomeBlock } from '@/types/db';

const TIPOS: Record<string, string> = {
  latest: 'Listado cronológico con botón «cargar más»',
  most_read: 'Ranking de lo más leído (24 h)',
  lead_plus_four: 'Una noticia principal + cuatro secundarias',
  grid: 'Cuadrícula de la sección',
  video: 'Videos verticales 9:16',
  social: 'Síguenos en redes',
};

function Fila({
  bloque,
  categorias,
  onAlternar,
}: {
  bloque: HomeBlock;
  categorias: Category[];
  onAlternar: (activo: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bloque.id,
  });
  const [abierto, setAbierto] = useState(false);
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const necesitaCategoria = bloque.type === 'grid' || bloque.type === 'lead_plus_four';

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx(
        'border-b border-tinta-100 bg-white last:border-0',
        isDragging && 'relative z-10 shadow-barra',
        !bloque.is_active && 'opacity-60'
      )}
    >
      <div className="flex items-center gap-3 p-3">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Mover el bloque ${bloque.title}`}
          className="cursor-grab touch-none rounded px-1.5 py-1 text-tinta-400 hover:bg-tinta-100 active:cursor-grabbing"
        >
          ⠿
        </button>

        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold text-tinta">{bloque.title}</p>
          <p className="text-xs text-tinta-400">{TIPOS[bloque.type] ?? bloque.type}</p>
        </div>

        {necesitaCategoria && (
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-tinta-600 hover:bg-tinta-100"
          >
            {abierto ? 'Cerrar' : 'Configurar'}
          </button>
        )}

        <label className="flex shrink-0 items-center gap-2 text-xs text-tinta-600">
          <input
            type="checkbox"
            checked={bloque.is_active}
            onChange={(e) => onAlternar(e.target.checked)}
            className="h-4 w-4 accent-[#0B3021]"
          />
          Visible
        </label>
      </div>

      {abierto && necesitaCategoria && (
        <form
          className="border-t border-tinta-100 bg-tinta-50 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const datos = new FormData(e.currentTarget);
            iniciar(async () => {
              await guardarBloque(datos);
              setAbierto(false);
              router.refresh();
            });
          }}
        >
          <input type="hidden" name="id" value={bloque.id} />
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="etiqueta-campo">Título del bloque</label>
              <input name="title" defaultValue={bloque.title} className="campo" />
            </div>
            <div className="sm:col-span-2">
              <label className="etiqueta-campo">Sección</label>
              <select name="category_id" defaultValue={bloque.category_id ?? ''} className="campo">
                <option value="">Elige una sección</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            {bloque.type === 'grid' && (
              <>
                <div>
                  <label className="etiqueta-campo">Noticias</label>
                  <input
                    name="cantidad"
                    type="number"
                    min={2}
                    max={12}
                    defaultValue={Number(bloque.settings?.cantidad ?? 4)}
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta-campo">Columnas</label>
                  <select name="columnas" defaultValue={String(bloque.settings?.columnas ?? 4)} className="campo">
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </div>
              </>
            )}
          </div>
          <button type="submit" disabled={pendiente} className="boton-primario mt-3">
            {pendiente ? 'Guardando…' : 'Guardar bloque'}
          </button>
        </form>
      )}
    </li>
  );
}

export function GestorBloques({
  bloques,
  categorias,
}: {
  bloques: HomeBlock[];
  categorias: Category[];
}) {
  const router = useRouter();
  const [lista, setLista] = useState(bloques);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function alSoltar(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setLista((items) => {
      const desde = items.findIndex((i) => i.id === active.id);
      const hasta = items.findIndex((i) => i.id === over.id);
      return arrayMove(items, desde, hasta);
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
          Orden de la portada
        </h2>
        <button
          type="button"
          disabled={pendiente}
          onClick={() =>
            iniciar(async () => {
              const r = await reordenarBloques(lista.map((b) => b.id));
              setAviso(r.mensaje);
              router.refresh();
              setTimeout(() => setAviso(null), 3500);
            })
          }
          className="boton-primario"
        >
          {pendiente ? 'Guardando…' : 'Guardar orden'}
        </button>
      </div>

      <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
        <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={alSoltar}>
          <SortableContext items={lista.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <ul>
              {lista.map((b) => (
                <Fila
                  key={b.id}
                  bloque={b}
                  categorias={categorias}
                  onAlternar={(activo) => {
                    setLista((l) => l.map((x) => (x.id === b.id ? { ...x, is_active: activo } : x)));
                    iniciar(async () => {
                      await alternarBloque(b.id, activo);
                      router.refresh();
                    });
                  }}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      {aviso && (
        <p role="status" className="mt-3 rounded-nota bg-verde-100 px-3 py-2 text-sm text-verde-700">
          {aviso}
        </p>
      )}
    </div>
  );
}
