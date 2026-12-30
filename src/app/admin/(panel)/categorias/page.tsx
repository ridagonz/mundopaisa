import { FormularioAccion } from '@/components/admin/FormularioAccion';
import { EliminarCategoria } from '@/components/admin/EliminarCategoria';
import { guardarCategoria } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Category } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Categorías' };

export default async function PaginaCategorias() {
  await exigirRol(['admin', 'editor']);
  const supabase = await createClient();

  const { data } = await supabase.from('categories').select('*').order('position');
  const categorias = (data ?? []) as Category[];

  // Conteo de noticias por categoría
  const { data: conteos } = await supabase
    .from('articles')
    .select('category_id')
    .is('deleted_at', null);

  const porCategoria = new Map<string, number>();
  for (const f of (conteos ?? []) as Array<{ category_id: string | null }>) {
    if (f.category_id) porCategoria.set(f.category_id, (porCategoria.get(f.category_id) ?? 0) + 1);
  }

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Categorías
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Secciones del portal. El número de orden decide su posición en el menú. Al eliminar una,
          decides a qué sección pasan sus noticias.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-2">
          <div className="sticky top-4 rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Nueva categoría
            </h2>
            <FormularioAccion accion={guardarCategoria} textoBoton="Crear" reiniciarAlGuardar>
              <div className="space-y-3">
                <div>
                  <label htmlFor="name" className="etiqueta-campo">Nombre *</label>
                  <input id="name" name="name" required className="campo" placeholder="Medellín" />
                </div>
                <div>
                  <label htmlFor="slug" className="etiqueta-campo">URL (opcional)</label>
                  <input id="slug" name="slug" className="campo" placeholder="medellin" />
                </div>
                <div>
                  <label htmlFor="description" className="etiqueta-campo">Descripción</label>
                  <textarea id="description" name="description" rows={2} className="campo resize-y" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="position" className="etiqueta-campo">Orden</label>
                    <input id="position" name="position" type="number" defaultValue={categorias.length} className="campo" />
                  </div>
                  <div>
                    <label htmlFor="color" className="etiqueta-campo">Color</label>
                    <input id="color" name="color" type="color" defaultValue="#0B3021" className="h-[38px] w-full rounded-nota border border-tinta-200" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-tinta-700">
                  <input type="checkbox" name="show_in_menu" defaultChecked className="h-4 w-4 accent-[#0B3021]" />
                  Mostrar en el menú principal
                </label>
                <label className="flex items-center gap-2 text-sm text-tinta-700">
                  <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-[#0B3021]" />
                  Activa
                </label>
              </div>
            </FormularioAccion>
          </div>
        </section>

        <section className="space-y-3 lg:col-span-3">
          {categorias.map((c) => (
            <div key={c.id} className="rounded-nota border border-tinta-200 bg-white p-4">
              <FormularioAccion accion={guardarCategoria} textoBoton="Guardar">
                <input type="hidden" name="id" value={c.id} />
                <div className="mb-3 flex items-center gap-2">
                  <span
                    className="h-6 w-1.5 rounded-sm"
                    style={{ backgroundColor: c.color }}
                    aria-hidden
                  />
                  <span className="font-display text-base font-extrabold uppercase tracking-tight text-verde">
                    {c.name}
                  </span>
                  <span className="ml-auto text-xs text-tinta-400">
                    {porCategoria.get(c.id) ?? 0} noticias · /{c.slug}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="etiqueta-campo">Nombre</label>
                    <input name="name" defaultValue={c.name} className="campo" />
                  </div>
                  <div>
                    <label className="etiqueta-campo">URL</label>
                    <input name="slug" defaultValue={c.slug} className="campo" />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="etiqueta-campo">Descripción</label>
                  <textarea name="description" rows={2} defaultValue={c.description ?? ''} className="campo resize-y" />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="etiqueta-campo">Orden</label>
                    <input name="position" type="number" defaultValue={c.position} className="campo" />
                  </div>
                  <div>
                    <label className="etiqueta-campo">Color</label>
                    <input name="color" type="color" defaultValue={c.color} className="h-[38px] w-full rounded-nota border border-tinta-200" />
                  </div>
                  <label className="flex items-end gap-2 pb-2 text-sm text-tinta-700">
                    <input type="checkbox" name="show_in_menu" defaultChecked={c.show_in_menu} className="h-4 w-4 accent-[#0B3021]" />
                    En el menú
                  </label>
                  <label className="flex items-end gap-2 pb-2 text-sm text-tinta-700">
                    <input type="checkbox" name="is_active" defaultChecked={c.is_active} className="h-4 w-4 accent-[#0B3021]" />
                    Activa
                  </label>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer font-display text-xs font-bold uppercase tracking-wide text-tinta-400">
                    SEO de la sección
                  </summary>
                  <div className="mt-3 grid gap-3">
                    <input name="seo_title" defaultValue={c.seo_title ?? ''} placeholder="Metatítulo" className="campo" />
                    <textarea name="seo_description" rows={2} defaultValue={c.seo_description ?? ''} placeholder="Metadescripción" className="campo resize-y" />
                  </div>
                </details>
              </FormularioAccion>

              <div className="mt-3 border-t border-tinta-100 pt-3">
                <EliminarCategoria
                  id={c.id}
                  nombre={c.name}
                  cantidad={porCategoria.get(c.id) ?? 0}
                  otras={categorias.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, name: x.name }))}
                />
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
