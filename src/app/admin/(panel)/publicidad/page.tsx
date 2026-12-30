import Image from 'next/image';
import { FormularioAccion, BotonAccion } from '@/components/admin/FormularioAccion';
import { guardarAnuncio, eliminarAnuncio } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { aInputLocal, fechaCorta, formatearNumero } from '@/lib/utils';
import type { Ad } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Publicidad' };

const ESPACIOS: Array<{ valor: string; texto: string; medida: string }> = [
  { valor: 'header_top', texto: 'Banner superior', medida: '970×90 o 728×90' },
  { valor: 'below_carousel', texto: 'Debajo del carrusel', medida: '970×250' },
  { valor: 'sidebar_top', texto: 'Lateral superior', medida: '300×250' },
  { valor: 'sidebar_sticky', texto: 'Lateral fijo', medida: '300×600' },
  { valor: 'between_blocks_1', texto: 'Entre bloques (1)', medida: '970×250' },
  { valor: 'between_blocks_2', texto: 'Entre bloques (2)', medida: '970×250' },
  { valor: 'article_inline', texto: 'Dentro del artículo', medida: '640×360' },
  { valor: 'article_bottom', texto: 'Pie del artículo', medida: '640×360' },
  { valor: 'footer', texto: 'Pie de página', medida: '970×90' },
];

function vigente(a: Ad) {
  const ahora = Date.now();
  if (!a.is_active) return false;
  if (a.start_at && new Date(a.start_at).getTime() > ahora) return false;
  if (a.end_at && new Date(a.end_at).getTime() < ahora) return false;
  return true;
}

export default async function PaginaPublicidad() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { data } = await supabase.from('ads').select('*').order('slot');
  const anuncios = (data ?? []) as Ad[];

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Publicidad
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Campañas por espacio. Un espacio sin campaña vigente no ocupa lugar en la página: no se
          muestra ningún recuadro vacío. Para AdSense, pega el código del anuncio en el campo HTML
          y configura tu identificador de cliente en Ajustes del sitio.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-2">
          <div className="sticky top-4 rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Nueva campaña
            </h2>
            <FormularioAccion accion={guardarAnuncio} textoBoton="Crear campaña" reiniciarAlGuardar>
              <div className="space-y-3">
                <div>
                  <label htmlFor="name" className="etiqueta-campo">Nombre interno *</label>
                  <input id="name" name="name" required className="campo" placeholder="Campaña enero · Marca X" />
                </div>
                <div>
                  <label htmlFor="slot" className="etiqueta-campo">Espacio *</label>
                  <select id="slot" name="slot" required className="campo">
                    {ESPACIOS.map((e) => (
                      <option key={e.valor} value={e.valor}>
                        {e.texto} ({e.medida})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="image_url" className="etiqueta-campo">URL de la imagen</label>
                  <input id="image_url" name="image_url" type="url" className="campo" />
                </div>
                <div>
                  <label htmlFor="link_url" className="etiqueta-campo">Enlace de destino</label>
                  <input id="link_url" name="link_url" type="url" className="campo" />
                </div>
                <div>
                  <label htmlFor="alt" className="etiqueta-campo">Texto alternativo</label>
                  <input id="alt" name="alt" className="campo" />
                </div>
                <div>
                  <label htmlFor="html" className="etiqueta-campo">O código HTML (AdSense)</label>
                  <textarea id="html" name="html" rows={3} className="campo resize-y font-mono text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="start_at" className="etiqueta-campo">Inicio</label>
                    <input id="start_at" name="start_at" type="datetime-local" className="campo" />
                  </div>
                  <div>
                    <label htmlFor="end_at" className="etiqueta-campo">Fin</label>
                    <input id="end_at" name="end_at" type="datetime-local" className="campo" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-tinta-700">
                  <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-[#0B3021]" />
                  Activa
                </label>
              </div>
            </FormularioAccion>
          </div>
        </section>

        <section className="space-y-3 lg:col-span-3">
          <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
            Campañas ({anuncios.length})
          </h2>

          {anuncios.length === 0 ? (
            <p className="rounded-nota border border-dashed border-tinta-200 p-10 text-center text-sm text-tinta-400">
              No hay campañas. Todos los espacios están ocultos en el portal.
            </p>
          ) : (
            anuncios.map((a) => {
              const espacio = ESPACIOS.find((e) => e.valor === a.slot);
              const activa = vigente(a);
              return (
                <div key={a.id} className="rounded-nota border border-tinta-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-extrabold text-verde">{a.name}</span>
                    <span className="rounded-nota bg-tinta-100 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-tinta-600">
                      {espacio?.texto ?? a.slot}
                    </span>
                    <span
                      className={`rounded-nota px-2 py-0.5 font-display text-[10px] font-bold uppercase ${
                        activa ? 'bg-verde-100 text-verde-700' : 'bg-tinta-100 text-tinta-400'
                      }`}
                    >
                      {activa ? 'En pantalla' : 'Oculta'}
                    </span>
                    <span className="ml-auto text-xs text-tinta-400">
                      {formatearNumero(a.impressions)} impresiones
                    </span>
                  </div>

                  {a.image_url && (
                    <div className="mb-3 overflow-hidden rounded-nota border border-tinta-100">
                      <Image
                        src={a.image_url}
                        alt=""
                        width={800}
                        height={200}
                        className="h-auto w-full"
                        unoptimized
                      />
                    </div>
                  )}

                  <FormularioAccion accion={guardarAnuncio} textoBoton="Guardar">
                    <input type="hidden" name="id" value={a.id} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="etiqueta-campo">Nombre</label>
                        <input name="name" defaultValue={a.name} className="campo" />
                      </div>
                      <div>
                        <label className="etiqueta-campo">Espacio</label>
                        <select name="slot" defaultValue={a.slot} className="campo">
                          {ESPACIOS.map((e) => (
                            <option key={e.valor} value={e.valor}>{e.texto}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="etiqueta-campo">Imagen</label>
                        <input name="image_url" type="url" defaultValue={a.image_url ?? ''} className="campo" />
                      </div>
                      <div>
                        <label className="etiqueta-campo">Enlace</label>
                        <input name="link_url" type="url" defaultValue={a.link_url ?? ''} className="campo" />
                      </div>
                      <div>
                        <label className="etiqueta-campo">Inicio</label>
                        <input name="start_at" type="datetime-local" defaultValue={aInputLocal(a.start_at)} className="campo" />
                      </div>
                      <div>
                        <label className="etiqueta-campo">Fin</label>
                        <input name="end_at" type="datetime-local" defaultValue={aInputLocal(a.end_at)} className="campo" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className="etiqueta-campo">Texto alternativo</label>
                      <input name="alt" defaultValue={a.alt ?? ''} className="campo" />
                    </div>
                    <div className="mt-3">
                      <label className="etiqueta-campo">Código HTML</label>
                      <textarea name="html" rows={2} defaultValue={a.html ?? ''} className="campo resize-y font-mono text-xs" />
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm text-tinta-700">
                      <input type="checkbox" name="is_active" defaultChecked={a.is_active} className="h-4 w-4 accent-[#0B3021]" />
                      Activa
                    </label>
                    {(a.start_at || a.end_at) && (
                      <p className="mt-2 text-xs text-tinta-400">
                        {a.start_at && `Desde ${fechaCorta(a.start_at)} `}
                        {a.end_at && `hasta ${fechaCorta(a.end_at)}`}
                      </p>
                    )}
                  </FormularioAccion>

                  <div className="mt-3 border-t border-tinta-100 pt-3">
                    <BotonAccion
                      accion={async () => {
                        'use server';
                        return eliminarAnuncio(a.id);
                      }}
                      texto="Eliminar campaña"
                      variante="peligro"
                      confirmar={`¿Eliminar la campaña «${a.name}»?`}
                    />
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
