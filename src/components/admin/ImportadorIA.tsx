'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cx } from '@/lib/utils';

type Respuesta = {
  ok: true;
  id: string;
  slug: string;
  categoria: string | null;
  imagen_sugerida: string | null;
  hechos_confirmados: string[];
  por_verificar: string[];
  nota_editorial: string;
  duplicados: Array<{ id: string; title: string; slug: string; reason: string }>;
};

export function ImportadorIA() {
  const [modo, setModo] = useState<'url' | 'texto'>('url');
  const [url, setUrl] = useState('');
  const [texto, setTexto] = useState('');
  const [fuente, setFuente] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Respuesta | null>(null);

  async function procesar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      const r = await fetch('/api/admin/importar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: modo === 'url' ? url : null,
          texto: modo === 'texto' ? texto : null,
          fuente_nombre: fuente || null,
        }),
      });

      const datos = await r.json();
      if (!r.ok) throw new Error(datos.error ?? 'No se pudo generar el borrador.');
      setResultado(datos as Respuesta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado.');
    } finally {
      setCargando(false);
    }
  }

  if (resultado) {
    return (
      <div className="space-y-4">
        <div className="rounded-nota border-l-4 border-verde bg-verde-50 p-5">
          <p className="font-display text-lg font-extrabold text-verde">Borrador creado</p>
          <p className="mt-1 text-sm text-tinta-700">
            Quedó guardado como borrador
            {resultado.categoria ? ` en la sección «${resultado.categoria}»` : ''}. Revísalo,
            verifica los datos y añade la imagen antes de publicar.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/admin/noticias/${resultado.id}`} className="boton-primario">
              Abrir y revisar
            </Link>
            <button
              type="button"
              onClick={() => {
                setResultado(null);
                setUrl('');
                setTexto('');
              }}
              className="boton-secundario"
            >
              Procesar otro
            </button>
          </div>
        </div>

        {resultado.duplicados.length > 0 && (
          <div className="rounded-nota border-l-4 border-urgente bg-urgente-100 p-4">
            <p className="font-display text-sm font-bold uppercase tracking-wide text-urgente-700">
              Puede estar duplicada
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {resultado.duplicados.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/noticias/${d.id}`} className="font-medium text-verde underline">
                    {d.title}
                  </Link>
                  <span className="ml-1 text-xs text-tinta-600">({d.reason})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-nota border border-tinta-200 bg-white p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-verde-600">
              Hechos que respalda la fuente
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-tinta-700">
              {resultado.hechos_confirmados.length ? (
                resultado.hechos_confirmados.map((h, i) => <li key={i}>{h}</li>)
              ) : (
                <li className="list-none text-tinta-400">Sin datos.</li>
              )}
            </ul>
          </div>

          <div className="rounded-nota border border-oro bg-oro-50 p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-oro-700">
              Verifica antes de publicar
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-tinta-700">
              {resultado.por_verificar.length ? (
                resultado.por_verificar.map((h, i) => <li key={i}>{h}</li>)
              ) : (
                <li className="list-none text-tinta-400">Nada pendiente señalado.</li>
              )}
            </ul>
          </div>
        </div>

        {resultado.nota_editorial && (
          <p className="rounded-nota bg-tinta-100 px-4 py-3 text-sm text-tinta-700">
            <strong className="font-display font-bold">Nota: </strong>
            {resultado.nota_editorial}
          </p>
        )}

        {resultado.imagen_sugerida && (
          <div className="rounded-nota border border-tinta-200 bg-white p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-tinta-600">
              Imagen encontrada en la fuente
            </p>
            <p className="mt-1 break-all font-mono text-xs text-tinta-400">
              {resultado.imagen_sugerida}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-tinta-700">
              No se adoptó automáticamente. Úsala solo si el medio autoriza su reproducción; de lo
              contrario, sube una fotografía propia o de un banco con licencia.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={procesar} className="rounded-nota border border-tinta-200 bg-white p-5">
      <div className="mb-4 flex gap-1 border-b border-tinta-200">
        {([
          { id: 'url', texto: 'Desde un enlace' },
          { id: 'texto', texto: 'Pegar el texto' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setModo(t.id)}
            className={cx(
              '-mb-px border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors',
              modo === t.id ? 'border-verde text-verde' : 'border-transparent text-tinta-400'
            )}
          >
            {t.texto}
          </button>
        ))}
      </div>

      {modo === 'url' ? (
        <div>
          <label htmlFor="url" className="etiqueta-campo">
            Dirección de la noticia o comunicado
          </label>
          <input
            id="url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.ejemplo.com/noticia"
            className="campo"
          />
          <p className="mt-1 text-xs text-tinta-400">
            Si la página bloquea el acceso automático o exige suscripción, usa la pestaña
            «Pegar el texto».
          </p>
        </div>
      ) : (
        <div>
          <label htmlFor="texto" className="etiqueta-campo">
            Texto del comunicado o la noticia
          </label>
          <textarea
            id="texto"
            required
            rows={12}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Pega aquí el contenido completo…"
            className="campo resize-y"
          />
          <p className="mt-1 text-xs text-tinta-400">{texto.length} caracteres (mínimo 200)</p>
        </div>
      )}

      <div className="mt-4">
        <label htmlFor="fuente" className="etiqueta-campo">Nombre de la fuente (opcional)</label>
        <input
          id="fuente"
          value={fuente}
          onChange={(e) => setFuente(e.target.value)}
          placeholder="Alcaldía de Medellín, Gobernación de Antioquia, EFE…"
          className="campo"
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-nota bg-urgente-100 px-3 py-2 text-sm text-urgente-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={cargando} className="boton-primario mt-5">
        {cargando ? 'Leyendo y redactando…' : 'Generar borrador'}
      </button>

      {cargando && (
        <p className="mt-2 text-xs text-tinta-400">
          Puede tardar entre 15 y 40 segundos.
        </p>
      )}
    </form>
  );
}
