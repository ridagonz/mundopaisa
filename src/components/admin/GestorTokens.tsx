'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { crearToken, revocarToken, eliminarToken } from '@/app/admin/tokens';
import { SCOPES } from '@/lib/scopes';
import { fechaCorta } from '@/lib/utils';
import type { ApiToken } from '@/types/db';

export function GestorTokens({ tokens }: { tokens: ApiToken[] }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [nuevo, setNuevo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  function crear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const datos = new FormData(formulario);
    setError(null);

    iniciar(async () => {
      const r = await crearToken(datos);
      if (!r.ok) {
        setError(r.mensaje);
        return;
      }
      setNuevo(r.token ?? null);
      formulario.reset();
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {nuevo && (
        <div className="rounded-nota border-2 border-oro bg-oro-50 p-4">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-oro-700">
            Tu nuevo token
          </p>
          <p className="mt-1 text-sm text-tinta-700">
            Cópialo ahora y guárdalo en n8n. Por seguridad no se vuelve a mostrar.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-nota bg-white px-3 py-2 font-mono text-xs text-verde-900">
              {nuevo}
            </code>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(nuevo);
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2500);
              }}
              className="boton-primario"
            >
              {copiado ? '¡Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => setNuevo(null)} className="boton-secundario">
              Ya lo guardé
            </button>
          </div>
        </div>
      )}

      <section className="rounded-nota border border-tinta-200 bg-white p-4">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
          Crear un token
        </h2>

        <form onSubmit={crear}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="etiqueta-campo">Para qué es *</label>
              <input id="name" name="name" required placeholder="n8n · ingesta de comunicados" className="campo" />
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className="etiqueta-campo">Permisos</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {SCOPES.map((s) => (
                <label key={s.valor} className="flex items-center gap-2 text-sm text-tinta-700">
                  <input
                    type="checkbox"
                    name="scopes"
                    value={s.valor}
                    defaultChecked={s.valor === 'articles:write' || s.valor === 'articles:read'}
                    className="h-4 w-4 accent-[#0B3021]"
                  />
                  {s.texto}
                  <code className="ml-auto font-mono text-[10px] text-tinta-400">{s.valor}</code>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="mt-3 rounded-nota bg-urgente-100 px-3 py-2 text-sm text-urgente-700">
              {error}
            </p>
          )}

          <button type="submit" disabled={pendiente} className="boton-primario mt-4">
            {pendiente ? 'Creando…' : 'Crear token'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
          Tokens existentes ({tokens.length})
        </h2>

        {tokens.length === 0 ? (
          <p className="rounded-nota border border-dashed border-tinta-200 p-8 text-center text-sm text-tinta-400">
            Todavía no hay tokens creados.
          </p>
        ) : (
          <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
            <ul className="divide-y divide-tinta-100">
              {tokens.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-semibold text-tinta">{t.name}</p>
                    <p className="font-mono text-[11px] text-tinta-400">{t.token_prefix}…</p>
                    <p className="mt-0.5 text-[11px] text-tinta-400">
                      {t.scopes.join(' · ')}
                    </p>
                  </div>

                  <div className="text-right text-[11px] text-tinta-400">
                    <p>Creado {fechaCorta(t.created_at)}</p>
                    <p>{t.last_used_at ? `Último uso ${fechaCorta(t.last_used_at)}` : 'Sin usar'}</p>
                  </div>

                  <span
                    className={`rounded-nota px-2 py-1 font-display text-[10px] font-bold uppercase ${
                      t.is_active ? 'bg-verde-100 text-verde-700' : 'bg-tinta-100 text-tinta-400'
                    }`}
                  >
                    {t.is_active ? 'Activo' : 'Revocado'}
                  </span>

                  <div className="flex gap-1">
                    {t.is_active && (
                      <button
                        type="button"
                        onClick={() =>
                          iniciar(async () => {
                            await revocarToken(t.id);
                            router.refresh();
                          })
                        }
                        className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-oro-700 hover:bg-oro-50"
                      >
                        Revocar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirm('¿Eliminar este token? Las automatizaciones que lo usen dejarán de funcionar.')) return;
                        iniciar(async () => {
                          await eliminarToken(t.id);
                          router.refresh();
                        });
                      }}
                      className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-urgente hover:bg-urgente-100"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
