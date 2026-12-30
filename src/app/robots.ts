import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/', '/buscar'],
      },
      // Rastreadores de noticias: acceso completo al contenido público
      { userAgent: 'Googlebot-News', allow: '/', disallow: ['/admin/', '/api/'] },
      { userAgent: 'Googlebot-Image', allow: '/' },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/news-sitemap.xml`],
    host: SITE_URL,
  };
}
