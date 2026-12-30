import { FormularioAccion, BotonAccion } from '@/components/admin/FormularioAccion';
import { guardarUltimaHora, eliminarUltimaHora } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { aInputLocal, fechaCorta } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Última hora' };

export default async function PaginaUltimaHora() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const [{ data: titulares }, { data: publicadas }] = await Promise.all([
    supabase.from('breaking_items').select('*').order('position'),
    supabase
      .from('articles')
      .select('id,title')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('published_at', { ascending: false })
      .limit(40),
  ]);

  const lista = (titulares ?? []) as Array<{
    id: string; text: string; url: string | null; article_id: string | null;
    position: number; is_active: boolean; expires_at: string | null;
  }>;

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Barra de última hora
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Los titulares que se desplazan bajo el menú. Puedes enlazarlos a una noticia del portal o
          a una dirección externa, y programar cuándo dejan de mostrarse.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Alta */}
        <section className="lg:col-span-2">
          <div className="rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Nuevo titular
            </h2>

            <FormularioAccion accion={guardarUltimaHora} textoBoton="Añadir" reiniciarAlGuardar>
              <div className="space-y-3">
                <div>
                  <label htmlFor="text" className="etiqueta-campo">Texto *</label>
                  <input id="text" name="text" required maxLength={160} className="campo" />
                </div>

                <div>
                  <label htmlFor="article_id" className="etiqueta-campo">Enlazar a una noticia</label>
                  <select id="article_id" name="article_id" className="campo">
                    <option value="">Sin enlace a noticia</option>
                    {(publicadas ?? []).map((a) => (
                      <option key={(a as { id: string }).id} value={(a as { id: string }).id}>
                        {(a as { title: string }).title.slice(0, 70)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="url" className="etiqueta-campo">O una dirección externa</label>
                  <input id="url" name="url" type="url" placeholder="https://…" className="campo" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="position" className="etiqueta-campo">Orden</label>
                    <input id="position" name="position" type="number" defaultValue={lista.length} className="campo" />
                  </div>
                  <div>
                    <label htmlFor="expires_at" className="etiqueta-campo">Caduca</label>
                    <input id="expires_at" name="expires_at" type="datetime-local" className="campo" />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-tinta-700">
                  <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-[#0B3021]" />
                  Visible en la barra
                </label>
              </div>
            </FormularioAccion>
          </div>
        </section>

        {/* Listado */}
        <section className="lg:col-span-3">
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
            Titulares actuales ({lista.length})
          </h2>

          <div className="space-y-3">
            {lista.length === 0 ? (
              <p className="rounded-nota border border-dashed border-tinta-200 p-8 text-center text-sm text-tinta-400">
                No hay titulares. La barra no se muestra en el portal mientras esté vacía.
              </p>
            ) : (
              lista.map((t) => (
                <div key={t.id} className="rounded-nota border border-tinta-200 bg-white p-4">
                  <FormularioAccion accion={guardarUltimaHora} textoBoton="Guardar">
                    <input type="hidden" name="id" value={t.id} />
                    <div className="space-y-3">
                      <div>
                        <label className="etiqueta-campo">Texto</label>
                        <input name="text" defaultValue={t.text} maxLength={160} className="campo" />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="etiqueta-campo">Orden</label>
                          <input name="position" type="number" defaultValue={t.position} className="campo" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="etiqueta-campo">Caduca</label>
                          <input
                            name="expires_at"
                            type="datetime-local"
                            defaultValue={aInputLocal(t.expires_at)}
                            className="campo"
                          />
                        </div>
                      </div>
                      <input type="hidden" name="url" value={t.url ?? ''} />
                      <input type="hidden" name="article_id" value={t.article_id ?? ''} />
                      <label className="flex items-center gap-2 text-sm text-tinta-700">
                        <input
                          type="checkbox"
                          name="is_active"
                          defaultChecked={t.is_active}
                          className="h-4 w-4 accent-[#0B3021]"
                        />
                        Visible
                      </label>
                      {t.expires_at && (
                        <p className="text-xs text-tinta-400">
                          Deja de mostrarse el {fechaCorta(t.expires_at)}
                        </p>
                      )}
                    </div>
                  </FormularioAccion>

                  <div className="mt-3 border-t border-tinta-100 pt-3">
                    <BotonAccion
                      accion={async () => {
                        'use server';
                        return eliminarUltimaHora(t.id);
                      }}
                      texto="Eliminar titular"
                      variante="peligro"
                      confirmar="¿Eliminar este titular de la barra?"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
