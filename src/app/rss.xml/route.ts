import { ultimasNoticias } from '@/lib/queries';
import { obtenerAjustes, SITE_URL } from '@/lib/site';
import { escaparXml } from '@/lib/utils';

export const revalidate = 600;

export async function GET() {
  const [noticias, ajustes] = await Promise.all([ultimasNoticias(40), obtenerAjustes()]);

  const items = noticias
    .map((n) => {
      const url = `${SITE_URL}/noticia/${n.slug}`;
      return `    <item>
      <title>${escaparXml(n.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(n.published_at ?? Date.now()).toUTCString()}</pubDate>
      <description>${escaparXml(n.dek ?? '')}</description>
      ${n.category ? `<category>${escaparXml(n.category.name)}</category>` : ''}
      ${n.cover_url ? `<enclosure url="${escaparXml(n.cover_url)}" type="image/jpeg" />` : ''}
      <dc:creator>${escaparXml(n.author_name)}</dc:creator>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escaparXml(ajustes.site_name)} · ${escaparXml(ajustes.tagline)}</title>
    <link>${SITE_URL}</link>
    <description>${escaparXml(ajustes.description)}</description>
    <language>es-CO</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/brand/logo-mundopaisa.webp</url>
      <title>${escaparXml(ajustes.site_name)}</title>
      <link>${SITE_URL}</link>
    </image>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=1200',
    },
  });
}
