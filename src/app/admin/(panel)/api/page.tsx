import { GestorTokens } from '@/components/admin/GestorTokens';
import { exigirRol } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site';
import type { ApiToken } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'API y n8n' };

function Bloque({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-nota bg-verde-900 p-3 font-mono text-[11px] leading-relaxed text-white/90">
      {children}
    </pre>
  );
}

export default async function PaginaApi() {
  await exigirRol(['admin']);
  const supabase = await createClient();
  const { data } = await supabase
    .from('api_tokens')
    .select('id,name,token_prefix,scopes,is_active,last_used_at,created_at')
    .order('created_at', { ascending: false });

  const servicioListo = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const webhookListo = Boolean(process.env.N8N_WEBHOOK_URL);

  return (
    <div className="max-w-4xl">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          API y automatización con n8n
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-tinta-600">
          Conecta el portal con n8n, Telegram, Google Sheets, RSS o cualquier herramienta que pueda
          hacer peticiones HTTP.
        </p>
      </header>

      {!servicioListo && (
        <div className="mb-5 rounded-nota border-l-4 border-urgente bg-urgente-100 p-4">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-urgente-700">
            La API todavía no opera
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-tinta-800">
            Falta la variable de entorno{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
              SUPABASE_SERVICE_ROLE_KEY
            </code>{' '}
            en el despliegue. Sin ella puedes crear tokens, pero las peticiones responderán 503.
            La encuentras en Supabase → Project Settings → API → <em>service_role</em>.
          </p>
        </div>
      )}

      <GestorTokens tokens={(data ?? []) as ApiToken[]} />

      {/* ---------------- Documentación ---------------- */}
      <section className="mt-8 space-y-5">
        <h2 className="font-display text-lg font-extrabold uppercase tracking-tight text-verde">
          Endpoints disponibles
        </h2>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">Autenticación</p>
          <p className="mt-1 text-sm text-tinta-600">
            Todas las peticiones llevan el token en la cabecera. En n8n: nodo{' '}
            <strong>HTTP Request</strong> → Authentication: <em>Generic · Header Auth</em>.
          </p>
          <Bloque>{`Authorization: Bearer mp_tu_token_aqui
Content-Type: application/json`}</Bloque>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            POST {SITE_URL}/api/v1/ingest
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Recibe un enlace o un texto, redacta un borrador con IA y lo guarda pendiente de
            aprobación. Permiso: <code className="font-mono text-xs">ai:ingest</code>.
          </p>
          <Bloque>{`{
  "url": "https://www.ejemplo.com/noticia",
  "source_name": "Alcaldía de Medellín",
  "category": "Medellín"
}

// o bien, cuando la URL no es accesible:
{
  "text": "Texto completo del comunicado…",
  "source_name": "Gobernación de Antioquia"
}`}</Bloque>
          <p className="mt-2 text-xs text-tinta-400">
            Respuesta 201 con el id del borrador, la sección asignada, los hechos confirmados y lo
            que falta verificar. Si la fuente ya se procesó antes, responde 409.
          </p>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            POST {SITE_URL}/api/v1/articles
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Crea una noticia ya redactada. Permisos:{' '}
            <code className="font-mono text-xs">articles:write</code> y, para publicar,{' '}
            <code className="font-mono text-xs">articles:publish</code>.
          </p>
          <Bloque>{`{
  "title": "Titular de la noticia",
  "dek": "Entradilla de una o dos frases.",
  "body": "<p>Primer párrafo.</p><p>Segundo párrafo.</p>",
  "category": "Antioquia",
  "status": "draft",
  "tags": ["medellin", "movilidad"],
  "cover_url": "https://…/foto.jpg",
  "cover_credit": "Nombre del fotógrafo",
  "source_name": "Fuente",
  "source_url": "https://…",
  "scheduled_at": "2027-01-15T14:00:00.000Z"
}`}</Bloque>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            GET {SITE_URL}/api/v1/articles
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Consulta publicaciones. Parámetros: <code className="font-mono text-xs">status</code>,{' '}
            <code className="font-mono text-xs">category</code>,{' '}
            <code className="font-mono text-xs">since</code> (ISO),{' '}
            <code className="font-mono text-xs">limit</code>,{' '}
            <code className="font-mono text-xs">offset</code>.
          </p>
          <Bloque>{`GET ${SITE_URL}/api/v1/articles?status=draft&limit=10`}</Bloque>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            PATCH {SITE_URL}/api/v1/articles/:id
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Actualiza una noticia existente o cambia su estado. Acepta id o slug en la URL.
          </p>
          <Bloque>{`{ "status": "published" }`}</Bloque>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            GET · POST {SITE_URL}/api/v1/categories
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Lista y crea secciones. Permiso de lectura:{' '}
            <code className="font-mono text-xs">categories:read</code>.
          </p>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            POST {SITE_URL}/api/v1/publish-due
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Publica las noticias programadas cuya hora ya llegó. El despliegue en Vercel ya lo
            ejecuta cada 10 minutos; también puedes llamarlo desde un nodo Schedule de n8n.
          </p>
        </div>

        <div className="rounded-nota border border-tinta-200 bg-white p-4">
          <p className="font-display text-sm font-bold text-verde">
            Notificación de publicación (salida)
          </p>
          <p className="mt-1 text-sm text-tinta-600">
            Cuando una noticia pasa a publicada, el portal envía un POST al webhook que definas en
            la variable de entorno{' '}
            <code className="font-mono text-xs">N8N_WEBHOOK_URL</code>.
          </p>
          <p
            className={`mt-2 inline-block rounded-nota px-2 py-1 font-display text-[10px] font-bold uppercase ${
              webhookListo ? 'bg-verde-100 text-verde-700' : 'bg-tinta-100 text-tinta-500'
            }`}
          >
            {webhookListo ? 'Webhook configurado' : 'Sin webhook configurado'}
          </p>
          <Bloque>{`{
  "event": "article.published",
  "site": "${SITE_URL}",
  "occurred_at": "2027-01-15T19:00:00.000Z",
  "article": {
    "id": "…", "title": "…", "slug": "…",
    "url": "${SITE_URL}/noticia/…"
  }
}`}</Bloque>
          <p className="mt-2 text-xs text-tinta-400">
            Si defines también{' '}
            <code className="font-mono">N8N_WEBHOOK_SECRET</code>, se envía en la cabecera{' '}
            <code className="font-mono">x-webhook-secret</code> para que n8n lo valide.
          </p>
        </div>

        <div className="rounded-nota border-l-4 border-verde bg-verde-50 p-4">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-verde">
            Integraciones que se pueden montar encima
          </p>
          <p className="mt-2 text-sm leading-relaxed text-tinta-700">
            Telegram y WhatsApp (recibir enlaces del equipo y crear borradores), Google Sheets
            (agenda de temas), lectores de RSS de fuentes oficiales, y publicación en redes al
            recibir el webhook. Las API oficiales de Meta y TikTok requieren su propia aprobación
            de app y sus permisos: no vienen activadas.
          </p>
        </div>
      </section>
    </div>
  );
}
