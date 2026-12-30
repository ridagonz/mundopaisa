import { FormularioAccion } from '@/components/admin/FormularioAccion';
import { guardarAjustes } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { obtenerAjustes, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ajustes del sitio' };

export default async function PaginaAjustes() {
  await exigirRol(['admin']);
  const a = await obtenerAjustes();

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Ajustes del sitio
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Identidad del medio, redes sociales y herramientas de medición. Los cambios se reflejan en
          todo el portal en cuanto guardas.
        </p>
      </header>

      <FormularioAccion accion={guardarAjustes} textoBoton="Guardar ajustes" className="max-w-3xl">
        <div className="space-y-5">
          <section className="rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Identidad
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta-campo">Nombre del medio</label>
                <input name="site_name" defaultValue={a.site_name} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">Lema</label>
                <input name="tagline" defaultValue={a.tagline} className="campo" />
              </div>
            </div>
            <div className="mt-3">
              <label className="etiqueta-campo">Descripción (metadescripción de la portada)</label>
              <textarea name="description" rows={3} defaultValue={a.description} className="campo resize-y" />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta-campo">Correo de contacto</label>
                <input name="contact_email" type="email" defaultValue={a.contact_email} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">WhatsApp (solo números)</label>
                <input name="whatsapp" defaultValue={a.whatsapp} placeholder="573001234567" className="campo" />
              </div>
            </div>
          </section>

          <section className="rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Redes sociales
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta-campo">Instagram</label>
                <input name="instagram" type="url" defaultValue={a.instagram} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">Facebook</label>
                <input name="facebook" type="url" defaultValue={a.facebook} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">TikTok</label>
                <input name="tiktok" type="url" defaultValue={a.tiktok} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">YouTube</label>
                <input name="youtube" type="url" defaultValue={a.youtube} className="campo" />
              </div>
              <div>
                <label className="etiqueta-campo">X</label>
                <input name="x" type="url" defaultValue={a.x} className="campo" />
              </div>
            </div>
            <p className="mt-2 text-xs text-tinta-400">
              Deja vacío el que no uses: ese icono no aparece en el portal.
            </p>
          </section>

          <section className="rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Medición y monetización
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta-campo">Google Tag Manager</label>
                <input name="gtm_id" defaultValue={a.gtm_id} placeholder="GTM-XXXXXXX" className="campo" />
                <p className="mt-1 text-xs text-tinta-400">
                  Si pones GTM, el GA4 se gestiona desde allí.
                </p>
              </div>
              <div>
                <label className="etiqueta-campo">Google Analytics 4</label>
                <input name="ga4_id" defaultValue={a.ga4_id} placeholder="G-XXXXXXXXXX" className="campo" />
                <p className="mt-1 text-xs text-tinta-400">
                  Solo se carga si no hay GTM configurado.
                </p>
              </div>
              <div className="sm:col-span-2">
                <label className="etiqueta-campo">Google AdSense (ID de cliente)</label>
                <input name="adsense_client" defaultValue={a.adsense_client} placeholder="ca-pub-0000000000000000" className="campo" />
              </div>
            </div>
          </section>

          <section className="rounded-nota border border-tinta-200 bg-white p-4">
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Contenido de demostración
            </h2>
            <label className="flex items-center gap-2 text-sm text-tinta-700">
              <input
                type="checkbox"
                name="show_demo_badge"
                defaultChecked={a.show_demo_badge}
                className="h-4 w-4 accent-[#C89F4B]"
              />
              Mostrar la etiqueta «Demo» en las noticias de ejemplo
            </label>
            <p className="mt-2 text-xs text-tinta-400">
              Déjala activa mientras el portal tenga contenido de prueba. Cuando publiques solo
              noticias reales, borra las de demostración desde el listado de noticias.
            </p>
          </section>

          <section className="rounded-nota border border-verde-100 bg-verde-50 p-4">
            <h2 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Configuración del servidor
            </h2>
            <dl className="space-y-1.5 text-sm">
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold text-tinta-700">URL del sitio:</dt>
                <dd className="font-mono text-xs text-tinta-600">{SITE_URL}</dd>
              </div>
              <div className="flex flex-wrap gap-2">
                <dt className="font-semibold text-tinta-700">Zona horaria:</dt>
                <dd className="text-tinta-600">America/Bogota</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-tinta-600">
              La URL del sitio, las claves de Supabase y la clave de la IA se definen en las
              variables de entorno del despliegue (Vercel), no aquí: así nunca quedan expuestas en
              el navegador.
            </p>
          </section>
        </div>
      </FormularioAccion>
    </div>
  );
}
