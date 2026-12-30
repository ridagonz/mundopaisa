import { noticiasParaSitemap } from '@/lib/queries';
import { obtenerAjustes, SITE_URL } from '@/lib/site';
import { escaparXml } from '@/lib/utils';

export const revalidate = 600;

/**
 * Sitemap de Google News: únicamente las noticias de los últimos 2 días,
 * como exige la especificación.
 */
export async function GET() {
  const [noticias, ajustes] = await Promise.all([noticiasParaSitemap(1000), obtenerAjustes()]);

  const limite = Date.now() - 1000 * 60 * 60 * 48;
  const recientes = noticias.filter((n) => new Date(n.published_at).getTime() > limite);

  const entradas = recientes
    .map(
      (n) => `  <url>
    <loc>${SITE_URL}/noticia/${escaparXml(n.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escaparXml(ajustes.site_name)}</news:name>
        <news:language>es</news:language>
      </news:publication>
      <news:publication_date>${new Date(n.published_at).toISOString()}</news:publication_date>
      <news:title>${escaparXml(n.title)}</news:title>
    </news:news>${
      n.cover_url
        ? `
    <image:image><image:loc>${escaparXml(n.cover_url)}</image:loc></image:image>`
        : ''
    }
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entradas}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=1200',
    },
  });
}
