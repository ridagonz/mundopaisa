import { createPublicClient } from '@/lib/supabase/server';
import type { SiteSettings } from '@/types/db';

/** URL canónica del sitio. Se define en NEXT_PUBLIC_SITE_URL (sin barra final). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/$/, '');

export const AJUSTES_POR_DEFECTO: SiteSettings = {
  site_name: 'Mundo Paisa',
  tagline: 'Noticias de Antioquia y el Eje Cafetero',
  description:
    'Mundo Paisa es un medio digital con la actualidad de Medellín, Antioquia, el Eje Cafetero y Colombia: política, economía, seguridad, cultura, deportes y entretenimiento.',
  contact_email: 'contacto@mundopaisa.co',
  whatsapp: '',
  instagram: 'https://www.instagram.com/elmundopaisa/',
  facebook: 'https://www.facebook.com/profile.php?id=61590949103665',
  tiktok: 'https://www.tiktok.com/@mundo.paisa',
  youtube: '',
  x: '',
  ga4_id: '',
  gtm_id: '',
  adsense_client: '',
  show_demo_badge: true,
};

/**
 * Lee los ajustes públicos del sitio desde la tabla settings y los mezcla
 * con los valores por defecto. Si la base no responde, el portal sigue en pie.
 */
export async function obtenerAjustes(): Promise<SiteSettings> {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from('settings').select('key,value').eq('key', 'site');
    const guardados = (data?.[0]?.value ?? {}) as Partial<SiteSettings>;
    return { ...AJUSTES_POR_DEFECTO, ...guardados };
  } catch {
    return AJUSTES_POR_DEFECTO;
  }
}

/** Menú institucional del pie de página. */
export const PAGINAS_INSTITUCIONALES = [
  { slug: 'quienes-somos', titulo: 'Quiénes somos' },
  { slug: 'equipo-editorial', titulo: 'Equipo editorial' },
  { slug: 'politica-editorial', titulo: 'Política editorial' },
  { slug: 'politica-de-correcciones', titulo: 'Política de correcciones' },
  { slug: 'contacto', titulo: 'Contacto' },
  { slug: 'pauta-con-nosotros', titulo: 'Pauta con nosotros' },
  { slug: 'envianos-una-noticia', titulo: 'Envíanos una noticia' },
  { slug: 'politica-de-privacidad', titulo: 'Política de privacidad' },
  { slug: 'tratamiento-de-datos', titulo: 'Tratamiento de datos personales' },
  { slug: 'terminos-y-condiciones', titulo: 'Términos y condiciones' },
];

export const RUTAS_RESERVADAS = new Set([
  'admin', 'api', 'buscar', 'videos', 'etiqueta', 'noticia', 'institucional',
  'sitemap.xml', 'news-sitemap.xml', 'robots.txt', 'rss.xml', 'login', '_next',
]);
