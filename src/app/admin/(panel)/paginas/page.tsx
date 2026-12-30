import Link from 'next/link';
import { FormularioAccion } from '@/components/admin/FormularioAccion';
import { guardarPagina } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { fechaCorta } from '@/lib/utils';
import type { SitePage } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Páginas del medio' };

export default async function PaginasInstitucionales() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();
  const { data } = await supabase.from('pages').select('*').order('position');
  const paginas = (data ?? []) as SitePage[];

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Páginas del medio
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Quiénes somos, política editorial, correcciones, privacidad, tratamiento de datos y demás.
          Acepta HTML sencillo: párrafos, listas, intertítulos y enlaces.
        </p>
      </header>

      <div className="space-y-4">
        {paginas.map((p) => (
          <details key={p.id} className="rounded-nota border border-tinta-200 bg-white">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 p-4">
              <span className="font-display text-base font-extrabold text-verde">{p.title}</span>
              <span className="rounded-nota bg-tinta-100 px-2 py-0.5 font-display text-[10px] text-tinta-600">
                /institucional/{p.slug}
              </span>
              {!p.is_active && (
                <span className="rounded-nota bg-urgente-100 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-urgente-700">
                  Oculta
                </span>
              )}
              <span className="ml-auto text-xs text-tinta-400">
                Actualizada {fechaCorta(p.updated_at)}
              </span>
            </summary>

            <div className="border-t border-tinta-100 p-4">
              <FormularioAccion accion={guardarPagina} textoBoton="Guardar página">
                <input type="hidden" name="id" value={p.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="etiqueta-campo">Título</label>
                    <input name="title" defaultValue={p.title} className="campo" />
                  </div>
                  <div>
                    <label className="etiqueta-campo">URL</label>
                    <input name="slug" defaultValue={p.slug} className="campo" />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="etiqueta-campo">Contenido (HTML)</label>
                  <textarea
                    name="body"
                    rows={14}
                    defaultValue={p.body}
                    className="campo resize-y font-mono text-xs leading-relaxed"
                  />
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="etiqueta-campo">Metatítulo</label>
                    <input name="seo_title" defaultValue={p.seo_title ?? ''} className="campo" />
                  </div>
                  <div>
                    <label className="etiqueta-campo">Metadescripción</label>
                    <input name="seo_description" defaultValue={p.seo_description ?? ''} className="campo" />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-tinta-700">
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={p.is_active}
                      className="h-4 w-4 accent-[#0B3021]"
                    />
                    Visible en el portal
                  </label>
                  <Link
                    href={`/institucional/${p.slug}`}
                    target="_blank"
                    className="font-display text-xs font-bold text-tinta-400 hover:text-verde"
                  >
                    Ver página →
                  </Link>
                </div>
              </FormularioAccion>
            </div>
          </details>
        ))}
      </div>

      <section className="mt-6 rounded-nota border border-tinta-200 bg-white p-4">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
          Crear una página nueva
        </h2>
        <FormularioAccion accion={guardarPagina} textoBoton="Crear página" reiniciarAlGuardar>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="etiqueta-campo">Título *</label>
              <input name="title" required className="campo" />
            </div>
            <div>
              <label className="etiqueta-campo">URL *</label>
              <input name="slug" required className="campo" placeholder="mi-pagina" />
            </div>
          </div>
          <div className="mt-3">
            <label className="etiqueta-campo">Contenido (HTML)</label>
            <textarea name="body" rows={6} className="campo resize-y font-mono text-xs" />
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-tinta-700">
            <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-[#0B3021]" />
            Visible
          </label>
        </FormularioAccion>
      </section>
    </div>
  );
}
