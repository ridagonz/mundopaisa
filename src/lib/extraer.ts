import * as cheerio from 'cheerio';
import { urlExternaValida } from '@/lib/utils';

export type ContenidoExtraido = {
  titulo: string;
  texto: string;
  descripcion: string;
  imagen: string | null;
  autor: string | null;
  fecha: string | null;
  sitio: string | null;
  url: string;
};

const SELECTORES_CUERPO = [
  'article',
  '[itemprop="articleBody"]',
  '.article-body',
  '.entry-content',
  '.post-content',
  '.content-body',
  '.cuerpo-noticia',
  'main',
];

/**
 * Recupera el contenido públicamente accesible de una URL.
 * Respeta cabeceras estándar, no envía datos del usuario y descarta
 * direcciones de red interna.
 */
export async function extraerDeUrl(valor: string): Promise<ContenidoExtraido> {
  const validacion = urlExternaValida(valor);
  if (!validacion.ok || !validacion.url) {
    throw new Error(validacion.motivo ?? 'URL inválida.');
  }
  const url = validacion.url;

  const control = new AbortController();
  const tiempo = setTimeout(() => control.abort(), 20000);

  let respuesta: Response;
  try {
    respuesta = await fetch(url.toString(), {
      signal: control.signal,
      redirect: 'follow',
      headers: {
        // Identificación genérica del cliente, sin datos personales
        'user-agent': 'Mozilla/5.0 (compatible; NewsroomBot/1.0)',
        accept: 'text/html,application/xhtml+xml',
        'accept-language': 'es-CO,es;q=0.9',
      },
    });
  } catch (e) {
    clearTimeout(tiempo);
    throw new Error(
      e instanceof Error && e.name === 'AbortError'
        ? 'La página tardó demasiado en responder.'
        : 'No se pudo conectar con esa dirección.'
    );
  }
  clearTimeout(tiempo);

  if (!respuesta.ok) {
    throw new Error(
      respuesta.status === 403 || respuesta.status === 401
        ? 'La página bloquea el acceso automático. Copia el texto y pégalo en el campo manual.'
        : `La página respondió con el código ${respuesta.status}.`
    );
  }

  const tipo = respuesta.headers.get('content-type') ?? '';
  if (!tipo.includes('html') && !tipo.includes('xml')) {
    throw new Error('La dirección no devuelve una página web legible.');
  }

  const html = (await respuesta.text()).slice(0, 2_000_000);
  const $ = cheerio.load(html);

  $('script, style, noscript, nav, header, footer, aside, form, iframe').remove();

  const meta = (nombre: string) =>
    $(`meta[property="${nombre}"]`).attr('content') ??
    $(`meta[name="${nombre}"]`).attr('content') ??
    null;

  const titulo =
    meta('og:title') ?? $('h1').first().text().trim() ?? $('title').text().trim() ?? '';

  let texto = '';
  for (const selector of SELECTORES_CUERPO) {
    const nodo = $(selector).first();
    if (!nodo.length) continue;
    const parrafos = nodo
      .find('p')
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((p) => p.length > 40);
    if (parrafos.join(' ').length > 300) {
      texto = parrafos.join('\n\n');
      break;
    }
  }

  if (!texto) {
    texto = $('p')
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((p) => p.length > 40)
      .join('\n\n');
  }

  texto = texto.replace(/\s{3,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

  if (texto.length < 180) {
    throw new Error(
      'No se pudo leer suficiente texto de esa página. Copia el contenido y pégalo en el campo manual.'
    );
  }

  return {
    titulo: titulo.trim().slice(0, 300),
    texto: texto.slice(0, 24000),
    descripcion: (meta('og:description') ?? meta('description') ?? '').trim().slice(0, 500),
    imagen: meta('og:image') ?? meta('twitter:image'),
    autor: meta('article:author') ?? meta('author'),
    fecha: meta('article:published_time') ?? meta('datePublished') ?? $('time').first().attr('datetime') ?? null,
    sitio: meta('og:site_name') ?? url.hostname.replace(/^www\./, ''),
    url: url.toString(),
  };
}
