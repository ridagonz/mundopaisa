'use client';

import Image from 'next/image';
import { useState, useTransition } from 'react';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { guardarCarrusel } from '@/app/admin/acciones';
import { cx, fechaCorta } from '@/lib/utils';

export type Candidata = {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  published_at: string | null;
  category: { name: string } | null;
  is_demo: boolean;
};

function Fila({ noticia, posicion, onQuitar }: { noticia: Candidata; posicion: number; onQuitar: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: noticia.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx(
        'flex items-center gap-3 border-b border-tinta-100 bg-white p-3 last:border-0',
        isDragging && 'relative z-10 shadow-barra'
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Mover la noticia en posición ${posicion}`}
        className="cursor-grab touch-none rounded px-1.5 py-1 text-tinta-400 hover:bg-tinta-100 active:cursor-grabbing"
      >
        ⠿
      </button>

      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-nota bg-oro font-display text-sm font-extrabold text-verde-900">
        {posicion}
      </span>

      {noticia.cover_url ? (
        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-nota bg-tinta-100">
          <Image src={noticia.cover_url} alt="" fill sizes="80px" className="object-cover" unoptimized />
        </div>
      ) : (
        <div className="h-12 w-20 shrink-0 rounded-nota bg-tinta-100" />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-semibold text-tinta">{noticia.title}</p>
        <p className="text-xs text-tinta-400">
          {noticia.category?.name ?? 'Sin sección'} · {fechaCorta(noticia.published_at)}
          {noticia.is_demo && ' · demo'}
        </p>
      </div>

      <button
        type="button"
        onClick={onQuitar}
        className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-urgente hover:bg-urgente-100"
      >
        Quitar
      </button>
    </li>
  );
}

export function GestorCarrusel({
  seleccionadas,
  disponibles,
}: {
  seleccionadas: Candidata[];
  disponibles: Candidata[];
}) {
  const [lista, setLista] = useState<Candidata[]>(seleccionadas);
  const [busqueda, setBusqueda] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const idsUsados = new Set(lista.map((n) => n.id));
  const resultados = disponibles
    .filter((n) => !idsUsados.has(n.id))
    .filter((n) => !busqueda || n.title.toLowerCase().includes(busqueda.toLowerCase()))
    .slice(0, 12);

  function alSoltar(evento: DragEndEvent) {
    const { active, over } = evento;
    if (!over || active.id === over.id) return;
    setLista((items) => {
      const desde = items.findIndex((i) => i.id === active.id);
      const hasta = items.findIndex((i) => i.id === over.id);
      return arrayMove(items, desde, hasta);
    });
  }

  function guardar() {
    iniciar(async () => {
      const ids: Array<string | null> = Array.from({ length: 5 }, (_, i) => lista[i]?.id ?? null);
      const r = await guardarCarrusel(ids);
      setAviso(r.mensaje);
      setTimeout(() => setAviso(null), 4000);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Seleccionadas */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
            En el carrusel ({lista.length}/5)
          </h2>
          <button type="button" onClick={guardar} disabled={pendiente} className="boton-primario">
            {pendiente ? 'Guardando…' : 'Guardar orden'}
          </button>
        </div>

        <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
          {lista.length === 0 ? (
            <p className="p-8 text-center text-sm text-tinta-400">
              No hay noticias fijadas. El carrusel mostrará automáticamente las cinco más recientes.
            </p>
          ) : (
            <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={alSoltar}>
              <SortableContext items={lista.map((n) => n.id)} strategy={verticalListSortingStrategy}>
                <ul>
                  {lista.map((n, i) => (
                    <Fila
                      key={n.id}
                      noticia={n}
                      posicion={i + 1}
                      onQuitar={() => setLista((l) => l.filter((x) => x.id !== n.id))}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>

        {lista.length < 5 && (
          <p className="mt-2 rounded-nota bg-oro-50 px-3 py-2 text-xs text-oro-700">
            Quedan {5 - lista.length} espacios libres. Se completan solos con lo más reciente, sin
            repetir las que ya están fijadas.
          </p>
        )}

        {aviso && (
          <p role="status" className="mt-3 rounded-nota bg-verde-100 px-3 py-2 text-sm text-verde-700">
            {aviso}
          </p>
        )}
      </section>

      {/* Disponibles */}
      <section>
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
          Noticias publicadas
        </h2>

        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por titular…"
          className="campo mb-3"
        />

        <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
          {resultados.length === 0 ? (
            <p className="p-8 text-center text-sm text-tinta-400">Sin resultados.</p>
          ) : (
            <ul className="divide-y divide-tinta-100">
              {resultados.map((n) => (
                <li key={n.id} className="flex items-center gap-3 p-3">
                  {n.cover_url ? (
                    <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-nota bg-tinta-100">
                      <Image src={n.cover_url} alt="" fill sizes="64px" className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="h-11 w-16 shrink-0 rounded-nota bg-tinta-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-tinta">{n.title}</p>
                    <p className="text-xs text-tinta-400">
                      {n.category?.name ?? 'Sin sección'} · {fechaCorta(n.published_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={lista.length >= 5}
                    onClick={() => setLista((l) => [...l, n])}
                    className="shrink-0 rounded-nota bg-verde px-2.5 py-1 font-display text-[11px] font-bold text-white hover:bg-verde-600 disabled:opacity-40"
                  >
                    Añadir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
