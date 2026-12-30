import slugifyLib from 'slugify';

export const ZONA_HORARIA = 'America/Bogota';

/** Une clases condicionales sin dependencias externas. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Slug amigable para URL, sin acentos ni signos. */
export function slugify(texto: string): string {
  return slugifyLib(texto, { lower: true, strict: true, locale: 'es', trim: true }).slice(0, 90);
}

/** Slug único añadiendo un sufijo corto cuando ya existe. */
export function slugConSufijo(base: string): string {
  const sufijo = Math.random().toString(36).slice(2, 6);
  return `${base.slice(0, 84)}-${sufijo}`;
}

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function partes(fecha: string | Date) {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  const fmt = new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA,
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
  const o: Record<string, string> = {};
  for (const p of fmt.formatToParts(d)) o[p.type] = p.value;
  return o;
}

/** "29 de diciembre de 2026 · 8:15 p. m." — hora de Colombia. */
export function fechaLarga(fecha: string | Date | null): string {
  if (!fecha) return '';
  const p = partes(fecha);
  const mes = MESES[Number(p.month) - 1];
  return `${p.day} de ${mes} de ${p.year} · ${p.hour}:${p.minute} ${p.dayPeriod ?? ''}`.trim();
}

/** "29 dic 2026" */
export function fechaCorta(fecha: string | Date | null): string {
  if (!fecha) return '';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA, day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(fecha));
}

/** "8:15 p. m." */
export function soloHora(fecha: string | Date | null): string {
  if (!fecha) return '';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(fecha));
}

/** "hace 12 minutos" / "hace 3 horas" / fecha corta si supera 48 h. */
export function tiempoRelativo(fecha: string | Date | null): string {
  if (!fecha) return '';
  const d = new Date(fecha).getTime();
  const diff = Math.floor((Date.now() - d) / 1000);
  if (diff < 60) return 'hace un momento';
  if (diff < 3600) {
    const m = Math.floor(diff / 60);
    return `hace ${m} ${m === 1 ? 'minuto' : 'minutos'}`;
  }
  if (diff < 172800) {
    const h = Math.floor(diff / 3600);
    return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  }
  return fechaCorta(fecha);
}

/** Valor para <input type="datetime-local"> en hora de Bogotá. */
export function aInputLocal(iso: string | null): string {
  if (!iso) return '';
  const p = partes(iso);
  const h24 = new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(iso));
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}T${h24}`;
}

/**
 * Convierte "2026-12-29T20:15" (hora de Bogotá) a ISO UTC.
 * Colombia no aplica horario de verano: desfase fijo -05:00.
 */
export function desdeInputLocal(valor: string): string | null {
  if (!valor) return null;
  return new Date(`${valor}:00-05:00`).toISOString();
}

/** Texto plano a partir de HTML, para resúmenes y metadescripciones. */
export function textoPlano(html: string, limite = 300): string {
  const limpio = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  return limpio.length > limite ? `${limpio.slice(0, limite - 1).trimEnd()}…` : limpio;
}

/** Recorta respetando palabras completas. */
export function recortar(texto: string, limite: number): string {
  if (!texto || texto.length <= limite) return texto ?? '';
  const corte = texto.slice(0, limite);
  return `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}

export function formatearNumero(n: number): string {
  return new Intl.NumberFormat('es-CO').format(n);
}

/** Identifica la plataforma de un video a partir de su URL. */
export type PlataformaVideo = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'archivo' | null;

export function plataformaVideo(url: string | null): PlataformaVideo {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  if (u.includes('tiktok.com')) return 'tiktok';
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('facebook.com') || u.includes('fb.watch')) return 'facebook';
  if (/\.(mp4|webm|mov)(\?|$)/.test(u)) return 'archivo';
  return null;
}

/** ID de un video de YouTube a partir de cualquiera de sus formatos de URL. */
export function idYouTube(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

/** Miniatura de YouTube sin llamar a la API. */
export function miniaturaYouTube(url: string): string | null {
  const id = idYouTube(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/** Valida que una URL externa sea http(s) y no apunte a la red interna. */
export function urlExternaValida(valor: string): { ok: boolean; motivo?: string; url?: URL } {
  let url: URL;
  try {
    url = new URL(valor.trim());
  } catch {
    return { ok: false, motivo: 'La URL no tiene un formato válido.' };
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    return { ok: false, motivo: 'Solo se permiten direcciones http o https.' };
  }
  const host = url.hostname.toLowerCase();
  const bloqueado =
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^\[?::1\]?$/.test(host);
  if (bloqueado) {
    return { ok: false, motivo: 'No se permiten direcciones de red interna.' };
  }
  return { ok: true, url };
}

/** Escapa texto para insertarlo en XML (sitemaps, RSS). */
export function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
