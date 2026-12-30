import { SITE_URL } from '@/lib/site';

/**
 * Avisa a n8n (u otro receptor) cuando una noticia se publica.
 * Se configura con la variable de entorno N8N_WEBHOOK_URL.
 * Si no está definida, no hace nada: no se simula el envío.
 */
export async function avisarPublicacion(noticia: {
  id: string;
  title: string;
  slug: string;
  category?: string | null;
  published_at?: string | null;
}): Promise<void> {
  const destino = process.env.N8N_WEBHOOK_URL;
  if (!destino) return;

  const carga = {
    event: 'article.published',
    site: SITE_URL,
    occurred_at: new Date().toISOString(),
    article: {
      ...noticia,
      url: `${SITE_URL}/noticia/${noticia.slug}`,
      admin_url: `${SITE_URL}/admin/noticias/${noticia.id}`,
    },
  };

  try {
    const control = new AbortController();
    const tiempo = setTimeout(() => control.abort(), 8000);

    await fetch(destino, {
      method: 'POST',
      signal: control.signal,
      headers: {
        'content-type': 'application/json',
        ...(process.env.N8N_WEBHOOK_SECRET
          ? { 'x-webhook-secret': process.env.N8N_WEBHOOK_SECRET }
          : {}),
      },
      body: JSON.stringify(carga),
    });

    clearTimeout(tiempo);
  } catch {
    // Un webhook caído no debe impedir que la noticia se publique.
  }
}
