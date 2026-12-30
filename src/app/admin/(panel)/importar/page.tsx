import { ImportadorIA } from '@/components/admin/ImportadorIA';
import { exigirSesion } from '@/lib/auth';
import { iaConfigurada, proveedorIA, nombreModelo } from '@/lib/ia';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Crear noticia desde un enlace' };

export default async function PaginaImportar() {
  await exigirSesion();
  const lista = iaConfigurada();

  return (
    <div className="max-w-3xl">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Crear noticia desde un enlace
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-tinta-600">
          Pega la dirección de una noticia, un comunicado de prensa o una publicación. El sistema
          lee el contenido público, identifica los hechos y redacta un borrador original en
          español colombiano. <strong>Siempre queda como borrador pendiente de tu revisión.</strong>
        </p>
      </header>

      {!lista ? (
        <div className="rounded-nota border-l-4 border-urgente bg-urgente-100 p-5">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-urgente-700">
            Falta configurar la IA
          </p>
          <p className="mt-2 text-sm leading-relaxed text-tinta-800">
            Esta función necesita una clave del proveedor de inteligencia artificial. Añade la
            variable de entorno{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
              {proveedorIA() === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'OPENAI_API_KEY'}
            </code>{' '}
            en el despliegue (Vercel → Settings → Environment Variables) y vuelve a desplegar.
          </p>
          <p className="mt-2 text-xs text-tinta-600">
            Proveedor configurado: <strong>{proveedorIA()}</strong> · modelo previsto:{' '}
            <strong>{nombreModelo()}</strong>. Puedes cambiarlos con las variables{' '}
            <code className="font-mono">IA_PROVEEDOR</code> e{' '}
            <code className="font-mono">IA_MODELO</code>.
          </p>
        </div>
      ) : (
        <ImportadorIA />
      )}

      <section className="mt-8 rounded-nota border border-verde-100 bg-verde-50 p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
          Qué hace y qué no hace
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wide text-verde-600">Sí hace</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-tinta-700">
              <li>Lee el contenido público del enlace.</li>
              <li>Redacta un texto original con palabras propias.</li>
              <li>Sugiere sección, etiquetas, URL y metadatos SEO.</li>
              <li>Separa hechos confirmados de lo que falta verificar.</li>
              <li>Avisa si ya existe una noticia parecida.</li>
              <li>Deja el enlace a la fuente original.</li>
            </ul>
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wide text-urgente">No hace</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-tinta-700">
              <li>No publica: siempre deja borrador.</li>
              <li>No inventa cifras, nombres ni declaraciones.</li>
              <li>No copia párrafos del original.</li>
              <li>No descarga ni usa fotos de otros medios.</li>
              <li>No entra a páginas con muro de pago o login.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
