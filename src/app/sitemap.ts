import type { MetadataRoute } from 'next';
import { noticiasParaSitemap, categoriasMenu } from '@/lib/queries';
import { SITE_URL, PAGINAS_INSTITUCIONALES } from '@/lib/site';

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [noticias, categorias] = await Promise.all([
    noticiasParaSitemap(2000),
    categoriasMenu(),
  ]);

  const fijas: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE_URL}/videos`, changeFrequency: 'daily', priority: 0.7 },
  ];

  const secciones: MetadataRoute.Sitemap = categorias.map((c) => ({
    url: `${SITE_URL}/${c.slug}`,
    changeFrequency: 'hourly',
    priority: 0.8,
  }));

  const institucionales: MetadataRoute.Sitemap = PAGINAS_INSTITUCIONALES.map((p) => ({
    url: `${SITE_URL}/institucional/${p.slug}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  const articulos: MetadataRoute.Sitemap = noticias.map((n) => ({
    url: `${SITE_URL}/noticia/${n.slug}`,
    lastModified: new Date(n.updated_at ?? n.published_at),
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...fijas, ...secciones, ...institucionales, ...articulos];
}
