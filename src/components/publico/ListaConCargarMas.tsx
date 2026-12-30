'use client';

import { useState } from 'react';
import { TarjetaNoticia } from './TarjetaNoticia';
import type { ArticleCard } from '@/types/db';

/**
 * Listado cronológico con botón "Cargar más".
 * Pide las siguientes páginas a /api/noticias, sin recargar la página.
 */
export function ListaConCargarMas({
  iniciales,
  porPagina = 9,
  categoria,
}: {
  iniciales: ArticleCard[];
  porPagina?: number;
  categoria?: string;
}) {
  const [noticias, setNoticias] = useState<ArticleCard[]>(iniciales);
  const [cargando, setCargando] = useState(false);
  const [hayMas, setHayMas] = useState(iniciales.length >= porPagina);
  const [error, setError] = useState<string | null>(null);

  async function cargarMas() {
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        offset: String(noticias.length),
        limit: String(porPagina),
      });
      if (categoria) params.set('categoria', categoria);

      const r = await fetch(`/api/noticias?${params}`);
      if (!r.ok) throw new Error('No se pudo cargar');
      const datos = (await r.json()) as { noticias: ArticleCard[] };

      setNoticias((prev) => {
        const vistos = new Set(prev.map((n) => n.id));
        return [...prev, ...datos.noticias.filter((n) => !vistos.has(n.id))];
      });
      if (datos.noticias.length < porPagina) setHayMas(false);
    } catch {
      setError('No fue posible cargar más noticias. Inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {noticias.map((n) => (
          <TarjetaNoticia key={n.id} noticia={n} conEntradilla />
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-6 text-center text-sm text-urgente">
          {error}
        </p>
      )}

      {hayMas && (
        <div className="mt-9 flex justify-center">
          <button type="button" onClick={cargarMas} disabled={cargando} className="boton-primario">
            {cargando ? 'Cargando…' : 'Cargar más noticias'}
          </button>
        </div>
      )}
    </>
  );
}
