import type { Metadata, Viewport } from 'next';
import { Archivo, Source_Serif_4 } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { SITE_URL, obtenerAjustes } from '@/lib/site';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-archivo',
  display: 'swap',
});

const serif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const a = await obtenerAjustes();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${a.site_name} · ${a.tagline}`,
      template: `%s · ${a.site_name}`,
    },
    description: a.description,
    applicationName: a.site_name,
    generator: 'Next.js',
    keywords: [
      'noticias Medellín', 'noticias Antioquia', 'Eje Cafetero', 'noticias Colombia',
      'política', 'economía', 'Mundo Paisa',
    ],
    authors: [{ name: a.site_name }],
    publisher: a.site_name,
    alternates: {
      canonical: '/',
      types: { 'application/rss+xml': `${SITE_URL}/rss.xml` },
    },
    openGraph: {
      type: 'website',
      locale: 'es_CO',
      siteName: a.site_name,
      title: `${a.site_name} · ${a.tagline}`,
      description: a.description,
      url: SITE_URL,
      images: [{ url: '/brand/logo-mundopaisa.webp', width: 2000, height: 2000, alt: a.site_name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${a.site_name} · ${a.tagline}`,
      description: a.description,
      images: ['/brand/logo-mundopaisa.webp'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    icons: {
      icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/brand/logo-mundopaisa.webp', type: 'image/webp' }],
      apple: '/brand/logo-mundopaisa.webp',
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: '#0B3021',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ajustes = await obtenerAjustes();

  const datosOrganizacion = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: ajustes.site_name,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/brand/logo-mundopaisa.webp`,
      width: 2000,
      height: 2000,
    },
    description: ajustes.description,
    email: ajustes.contact_email || undefined,
    areaServed: ['Medellín', 'Antioquia', 'Eje Cafetero', 'Colombia'],
    sameAs: [ajustes.instagram, ajustes.facebook, ajustes.tiktok, ajustes.youtube, ajustes.x].filter(Boolean),
  };

  return (
    <html lang="es-CO" className={`${archivo.variable} ${serif.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title={`${ajustes.site_name} · RSS`} href="/rss.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(datosOrganizacion) }}
        />
      </head>
      <body className="min-h-screen bg-white">
        {/* Google Tag Manager — solo si está configurado en el panel */}
        {ajustes.gtm_id && (
          <>
            <Script id="gtm" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${ajustes.gtm_id}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${ajustes.gtm_id}`}
                height="0"
                width="0"
                style={{ display: 'none', visibility: 'hidden' }}
                title="Google Tag Manager"
              />
            </noscript>
          </>
        )}

        {/* Google Analytics 4 — solo si no hay GTM y hay ID configurado */}
        {!ajustes.gtm_id && ajustes.ga4_id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ajustes.ga4_id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());gtag('config','${ajustes.ga4_id}');`}
            </Script>
          </>
        )}

        {ajustes.adsense_client && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ajustes.adsense_client}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}

        {children}
      </body>
    </html>
  );
}
