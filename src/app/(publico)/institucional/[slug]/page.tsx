import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FormularioContacto } from '@/components/publico/FormularioContacto';
import { paginaPorSlug } from '@/lib/queries';
import { limpiarHtml } from '@/lib/sanitize';
import { SITE_URL, PAGINAS_INSTITUCIONALES } from '@/lib/site';
import { fechaCorta, textoPlano } from '@/lib/utils';

export const revalidate = 600;

type Props = { params: Promise<{ slug: string }> };

const CON_FORMULARIO: Record<string, 'contacto' | 'tip' | 'pauta'> = {
  contacto: 'contacto',
  'envianos-una-noticia': 'tip',
  'pauta-con-nosotros': 'pauta',
};

export async function generateStaticParams() {
  return PAGINAS_INSTITUCIONALES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pagina = await paginaPorSlug(slug);
  if (!pagina) return { title: 'Página no encontrada' };

  return {
    title: pagina.seo_title || pagina.title,
    description: pagina.seo_description || textoPlano(pagina.body, 160),
    alternates: { canonical: `${SITE_URL}/institucional/${pagina.slug}` },
  };
}

export default async function PaginaInstitucional({ params }: Props) {
  const { slug } = await params;
  const pagina = await paginaPorSlug(slug);
  if (!pagina) notFound();

  const formulario = CON_FORMULARIO[slug];

  return (
    <div className="contenedor-portal py-8">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 font-display text-[11px] font-semibold uppercase tracking-wide text-tinta-400">
        <Link href="/" className="transition-colors hover:text-verde">Inicio</Link>
        <span aria-hidden>›</span>
        <span className="text-tinta-600">{pagina.title}</span>
      </nav>

      <div className="grid gap-10 py-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h1 className="text-titular-lg text-verde">{pagina.title}</h1>
          <p className="mt-2 font-display text-xs uppercase tracking-wide text-tinta-400">
            Actualizada el {fechaCorta(pagina.updated_at)}
          </p>

          <div
            className="cuerpo-noticia mt-6 max-w-lectura"
            dangerouslySetInnerHTML={{ __html: limpiarHtml(pagina.body) }}
          />

          {formulario && (
            <div className="mt-10 max-w-lectura">
              <FormularioContacto tipo={formulario} />
            </div>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-nota border border-tinta-200 p-5">
            <p className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-tinta-400">
              El medio
            </p>
            <ul className="space-y-2 text-sm">
              {PAGINAS_INSTITUCIONALES.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/institucional/${p.slug}`}
                    className={
                      p.slug === slug
                        ? 'font-display font-bold text-verde'
                        : 'text-tinta-600 transition-colors hover:text-verde'
                    }
                  >
                    {p.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
