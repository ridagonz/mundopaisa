import type { Metadata } from 'next';
import Link from 'next/link';
import { TarjetaNoticia } from '@/components/publico/TarjetaNoticia';
import { noticiasPorEtiqueta } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const nombre = slug.replace(/-/g, ' ');
  return {
    title: `Etiqueta: ${nombre}`,
    description: `Noticias etiquetadas como ${nombre} en Mundo Paisa.`,
    alternates: { canonical: `${SITE_URL}/etiqueta/${slug}` },
  };
}

export default async function PaginaEtiqueta({ params }: Props) {
  const { slug } = await params;
  const noticias = await noticiasPorEtiqueta(slug, 40);

  return (
    <div className="contenedor-portal py-8">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 font-display text-[11px] font-semibold uppercase tracking-wide text-tinta-400">
        <Link href="/" className="transition-colors hover:text-verde">Inicio</Link>
        <span aria-hidden>›</span>
        <span className="text-tinta-600">Etiqueta</span>
      </nav>

      <header className="border-b-2 border-verde py-4">
        <p className="font-display text-xs font-bold uppercase tracking-wider text-oro-700">Etiqueta</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-verde sm:text-4xl">
          #{slug.replace(/-/g, ' ')}
        </h1>
      </header>

      {!noticias.length ? (
        <p className="py-20 text-center text-tinta-600">No hay noticias con esta etiqueta.</p>
      ) : (
        <div className="grid gap-x-6 gap-y-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {noticias.map((n) => (
            <TarjetaNoticia key={n.id} noticia={n} />
          ))}
        </div>
      )}
    </div>
  );
}
