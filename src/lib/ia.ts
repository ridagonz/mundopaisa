import { z } from 'zod';

/**
 * Capa de inteligencia artificial, configurable desde el servidor.
 * La clave NUNCA llega al navegador: solo se usa en rutas de API y acciones.
 *
 * Variables de entorno admitidas:
 *   IA_PROVEEDOR = anthropic | openai        (por defecto: anthropic)
 *   ANTHROPIC_API_KEY / OPENAI_API_KEY
 *   IA_MODELO    = identificador del modelo  (opcional)
 */

export type Proveedor = 'anthropic' | 'openai';

export function proveedorIA(): Proveedor {
  const p = (process.env.IA_PROVEEDOR ?? 'anthropic').toLowerCase();
  return p === 'openai' ? 'openai' : 'anthropic';
}

export function iaConfigurada(): boolean {
  return proveedorIA() === 'anthropic'
    ? Boolean(process.env.ANTHROPIC_API_KEY)
    : Boolean(process.env.OPENAI_API_KEY);
}

export function nombreModelo(): string {
  if (process.env.IA_MODELO) return process.env.IA_MODELO;
  return proveedorIA() === 'anthropic' ? 'claude-sonnet-5-6' : 'gpt-4.1';
}

/* ---------------------------------------------------------------
 * Esquema de la respuesta esperada
 * -------------------------------------------------------------*/
export const esquemaBorrador = z.object({
  titular: z.string().min(10).max(160),
  entradilla: z.string().min(20).max(400),
  cuerpo_html: z.string().min(80),
  categoria_sugerida: z.string(),
  etiquetas: z.array(z.string()).max(10),
  slug: z.string(),
  seo_titulo: z.string().max(70),
  seo_descripcion: z.string().max(200),
  hechos_confirmados: z.array(z.string()).max(12),
  por_verificar: z.array(z.string()).max(12),
  nota_editorial: z.string().optional().default(''),
});

export type BorradorIA = z.infer<typeof esquemaBorrador>;

/* ---------------------------------------------------------------
 * Instrucciones editoriales
 * -------------------------------------------------------------*/
function instrucciones(categorias: string[]): string {
  return `Eres redactor de MUNDO PAISA, un medio digital colombiano que informa sobre Medellín, Antioquia, el Eje Cafetero y Colombia.

ESTILO
- Español de Colombia, registro periodístico claro, directo, cercano y profesional. Sin adjetivos innecesarios ni sensacionalismo.
- Estructura de pirámide invertida: lo más importante primero.
- Párrafos cortos (2 a 4 líneas). Usa <h2> para intertítulos si el texto es largo.
- Nombra lugares como se nombran en la región (Medellín, Antioquia, el Valle de Aburrá, el Eje Cafetero).

REGLAS INNEGOCIABLES
1. NO inventes información: ni datos, ni cifras, ni declaraciones, ni nombres, ni fechas, ni hechos. Si algo no está en el material entregado, no aparece en la noticia.
2. NO copies el texto original. Redacta con palabras propias, con estructura propia. Nada de párrafos calcados.
3. Distingue con claridad: hecho confirmado, denuncia, versión de una de las partes, opinión e investigación en curso. Usa fórmulas como "según", "de acuerdo con", "la entidad informó", "está bajo investigación".
4. Si el material es un comunicado o una sola fuente, dilo explícitamente en el cuerpo.
5. No atribuyas intenciones ni emociones a personas o instituciones.
6. Si el material es insuficiente para una noticia, escribe un cuerpo breve con lo que sí hay y enumera lo que falta en "por_verificar".

SALIDA
Devuelve ÚNICAMENTE un objeto JSON válido, sin texto antes ni después, sin bloques de código, con esta forma exacta:
{
  "titular": "titular original, informativo, máximo 90 caracteres, sin punto final",
  "entradilla": "una o dos frases que amplían el titular",
  "cuerpo_html": "<p>…</p><p>…</p> solo con etiquetas p, h2, h3, ul, ol, li, strong, em, blockquote",
  "categoria_sugerida": "una de: ${categorias.join(', ')}",
  "etiquetas": ["máximo 6 etiquetas en minúscula"],
  "slug": "url-amigable-sin-acentos",
  "seo_titulo": "máximo 60 caracteres",
  "seo_descripcion": "máximo 155 caracteres",
  "hechos_confirmados": ["cada hecho que el material respalda"],
  "por_verificar": ["cada dato que la redacción debe confirmar antes de publicar"],
  "nota_editorial": "advertencia breve para el editor, si aplica"
}`;
}

/* ---------------------------------------------------------------
 * Llamada al proveedor
 * -------------------------------------------------------------*/
async function llamarAnthropic(sistema: string, usuario: string): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: nombreModelo(),
      max_tokens: 4000,
      system: sistema,
      messages: [{ role: 'user', content: usuario }],
    }),
  });

  if (!r.ok) {
    const detalle = await r.text();
    throw new Error(`El proveedor de IA respondió ${r.status}: ${detalle.slice(0, 300)}`);
  }

  const datos = (await r.json()) as { content: Array<{ type: string; text?: string }> };
  return datos.content.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
}

async function llamarOpenAI(sistema: string, usuario: string): Promise<string> {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: nombreModelo(),
      max_tokens: 4000,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: sistema },
        { role: 'user', content: usuario },
      ],
    }),
  });

  if (!r.ok) {
    const detalle = await r.text();
    throw new Error(`El proveedor de IA respondió ${r.status}: ${detalle.slice(0, 300)}`);
  }

  const datos = (await r.json()) as { choices: Array<{ message: { content: string } }> };
  return datos.choices[0]?.message?.content ?? '';
}

function extraerJson(texto: string): unknown {
  const limpio = texto
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(limpio);
  } catch {
    const inicio = limpio.indexOf('{');
    const fin = limpio.lastIndexOf('}');
    if (inicio === -1 || fin === -1) throw new Error('La IA no devolvió un JSON reconocible.');
    return JSON.parse(limpio.slice(inicio, fin + 1));
  }
}

/**
 * Genera el borrador de una noticia a partir del material entregado.
 * No publica nada: el resultado siempre queda para revisión editorial.
 */
export async function redactarBorrador({
  material,
  categorias,
  fuenteNombre,
  fuenteUrl,
  fechaFuente,
}: {
  material: string;
  categorias: string[];
  fuenteNombre?: string;
  fuenteUrl?: string;
  fechaFuente?: string;
}): Promise<BorradorIA> {
  if (!iaConfigurada()) {
    throw new Error(
      'La IA no está configurada. Define ANTHROPIC_API_KEY (o OPENAI_API_KEY con IA_PROVEEDOR=openai) en las variables de entorno del despliegue.'
    );
  }

  const contexto = [
    fuenteNombre ? `FUENTE: ${fuenteNombre}` : null,
    fuenteUrl ? `URL DE ORIGEN: ${fuenteUrl}` : null,
    fechaFuente ? `FECHA DE PUBLICACIÓN DE LA FUENTE: ${fechaFuente}` : null,
    '',
    'MATERIAL ENTREGADO:',
    material.slice(0, 24000),
  ]
    .filter((l) => l !== null)
    .join('\n');

  const sistema = instrucciones(categorias);
  const bruto =
    proveedorIA() === 'anthropic'
      ? await llamarAnthropic(sistema, contexto)
      : await llamarOpenAI(sistema, contexto);

  const analizado = esquemaBorrador.safeParse(extraerJson(bruto));
  if (!analizado.success) {
    throw new Error(
      `La IA devolvió una respuesta con formato inesperado: ${analizado.error.issues
        .map((i) => i.path.join('.'))
        .join(', ')}`
    );
  }

  return analizado.data;
}
