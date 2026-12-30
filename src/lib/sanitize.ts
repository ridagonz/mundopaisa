import sanitizeHtml from 'sanitize-html';

/**
 * Lista blanca para el cuerpo de las noticias.
 * Todo HTML que entra por el editor, por la API de n8n o por la IA pasa por aquí
 * ANTES de guardarse, de modo que lo almacenado ya está limpio.
 */
const OPCIONES: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'small', 'sub', 'sup',
    'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li', 'hr',
    'a', 'img', 'figure', 'figcaption', 'span', 'div',
    'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption',
    'iframe', 'video', 'source',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    iframe: ['src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'loading'],
    video: ['src', 'controls', 'poster', 'width', 'height', 'playsinline'],
    source: ['src', 'type'],
    span: ['class'],
    div: ['class'],
    figure: ['class'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  // Solo incrustaciones de plataformas reconocidas
  allowedIframeHostnames: [
    'www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com',
    'player.vimeo.com',
    'www.tiktok.com',
    'www.instagram.com', 'instagram.com',
    'www.facebook.com', 'web.facebook.com',
    'open.spotify.com',
  ],
  transformTags: {
    // Todo enlace externo se abre en pestaña nueva y sin fuga de referente
    a: (nombre, attribs) => {
      const href = attribs.href ?? '';
      const externo = /^https?:\/\//i.test(href);
      return {
        tagName: 'a',
        attribs: {
          ...attribs,
          ...(externo ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {}),
        },
      };
    },
    img: (nombre, attribs) => ({
      tagName: 'img',
      attribs: { ...attribs, loading: 'lazy', decoding: 'async' } as Record<string, string>,
    }),
  },
  disallowedTagsMode: 'discard',
};

/** Limpia el HTML enriquecido del cuerpo de una noticia. */
export function limpiarHtml(html: string | null | undefined): string {
  if (!html) return '';
  return sanitizeHtml(html, OPCIONES);
}

/** Limpia texto que debe quedar sin ninguna etiqueta (titulares, entradillas). */
export function limpiarTexto(texto: string | null | undefined): string {
  if (!texto) return '';
  return sanitizeHtml(texto, { allowedTags: [], allowedAttributes: {} }).trim();
}

/**
 * Campo HTML de publicidad: el administrador es un usuario de confianza,
 * pero igual se restringe a etiquetas de anuncio habituales.
 */
export function limpiarHtmlAnuncio(html: string | null | undefined): string {
  if (!html) return '';
  return sanitizeHtml(html, {
    allowedTags: ['a', 'img', 'div', 'span', 'ins', 'p', 'picture', 'source'],
    allowedAttributes: {
      '*': ['class', 'style', 'id', 'data-*'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      source: ['srcset', 'type', 'media'],
      ins: ['class', 'style', 'data-*'],
    },
    allowedSchemes: ['http', 'https'],
  });
}
