# API REST y automatización con n8n

El portal expone una API autenticada por token para que n8n (o cualquier herramienta que
haga peticiones HTTP) cree, consulte y actualice noticias.

**Base:** `https://tudominio.co/api/v1`

> **Requisito:** la variable de entorno `SUPABASE_SERVICE_ROLE_KEY` debe estar configurada en
> el despliegue. Sin ella, todos los endpoints responden `503` con un mensaje explícito.

---

## 1. Autenticación

Crea los tokens en **Panel → API y n8n**. El valor en claro se muestra **una sola vez**;
en la base queda solo su hash SHA-256.

```http
Authorization: Bearer mp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Content-Type: application/json
```

También se acepta la cabecera `X-API-Key`.

En n8n: nodo **HTTP Request** → *Authentication: Generic Credential Type* →
*Header Auth* → Name `Authorization`, Value `Bearer mp_...`.

### Permisos

| Permiso | Habilita |
|---|---|
| `articles:read` | Consultar noticias |
| `articles:write` | Crear, actualizar y enviar a la papelera |
| `articles:publish` | Publicar y programar |
| `categories:read` | Consultar secciones |
| `ai:ingest` | Crear borradores con IA desde enlace o texto |

Da a cada automatización solo los permisos que necesita. Para una ingesta que deja todo en
borrador, basta con `ai:ingest` y `articles:read`.

---

## 2. Endpoints

### `POST /api/v1/ingest` — crear borrador desde un enlace o un texto

Permiso: `ai:ingest`

```json
{
  "url": "https://www.ejemplo.com/noticia",
  "source_name": "Alcaldía de Medellín",
  "category": "Medellín"
}
```

Cuando la URL no es accesible:

```json
{
  "text": "Texto completo del comunicado…",
  "source_name": "Gobernación de Antioquia"
}
```

**Respuesta `201`:**

```json
{
  "ok": true,
  "id": "9f1c…",
  "slug": "titular-generado",
  "status": "draft",
  "admin_url": "/admin/noticias/9f1c…",
  "category": "Medellín",
  "suggested_image": "https://…/foto.jpg",
  "confirmed_facts": ["…"],
  "to_verify": ["…"],
  "editorial_note": "…"
}
```

**`409`** si ya existe una noticia creada desde esa misma fuente.
**`422`** si la página bloquea el acceso o el texto es demasiado corto.
**`503`** si falta la clave de IA.

El resultado **siempre** queda en borrador: la API no publica por sí sola.

---

### `POST /api/v1/articles` — crear una noticia ya redactada

Permisos: `articles:write` (y `articles:publish` para `status` publicada o programada)

```json
{
  "title": "Titular de la noticia",
  "dek": "Entradilla de una o dos frases.",
  "body": "<p>Primer párrafo.</p><p>Segundo párrafo.</p>",
  "category": "Antioquia",
  "status": "draft",
  "tags": ["medellin", "movilidad"],
  "cover_url": "https://…/foto.jpg",
  "cover_alt": "Descripción de la imagen",
  "cover_credit": "Nombre del fotógrafo",
  "author_name": "Equipo Editorial Mundo Paisa",
  "source_name": "Fuente",
  "source_url": "https://…",
  "video_url": "https://www.youtube.com/watch?v=…",
  "video_vertical": false,
  "is_breaking": false,
  "scheduled_at": "2027-01-15T14:00:00.000Z",
  "seo_title": "…",
  "seo_description": "…"
}
```

Campos obligatorios: `title` (mín. 8 caracteres) y `body`.
Las fechas van en ISO 8601 con zona (UTC). El `slug` se genera solo si no lo envías.

**Respuesta `201`:** `id`, `slug`, `status`, `url`, `admin_url` y `posibles_duplicados`.

---

### `GET /api/v1/articles` — consultar

Permiso: `articles:read`

Parámetros: `status`, `category` (slug), `since` (ISO), `limit` (máx. 100), `offset`.

```
GET /api/v1/articles?status=draft&limit=10
```

---

### `GET /api/v1/articles/:id` — una noticia

Acepta el id (UUID) o el slug. Devuelve la noticia completa con categoría y etiquetas.

---

### `PATCH /api/v1/articles/:id` — actualizar o cambiar de estado

```json
{ "status": "published" }
```

Campos admitidos: `title`, `body`, `dek`, `category`, `status`, `scheduled_at`,
`published_at`, `cover_url`, `cover_alt`, `cover_credit`, `is_breaking`, `corrections`,
`seo_title`, `seo_description`.

---

### `DELETE /api/v1/articles/:id` — enviar a la papelera

Reversible desde el panel. No borra definitivamente.

---

### `GET` · `POST /api/v1/categories` — secciones

`GET` lista todas (permiso `categories:read`).
`POST` crea una nueva (permiso `articles:write`).

---

### `POST /api/v1/publish-due` — publicar las programadas vencidas

Permiso `articles:publish`, o la cabecera `Authorization: Bearer <CRON_SECRET>`.
En Vercel ya se ejecuta cada 10 minutos (`vercel.json`).

Respuesta: `{ "ok": true, "published": 2 }`

---

## 3. Notificación de publicación (salida)

Cuando una noticia pasa a publicada, el portal envía un `POST` a la URL que definas en
`N8N_WEBHOOK_URL`:

```json
{
  "event": "article.published",
  "site": "https://mundopaisa.co",
  "occurred_at": "2027-01-15T19:00:00.000Z",
  "article": {
    "id": "9f1c…",
    "title": "Titular",
    "slug": "titular",
    "published_at": "2027-01-15T19:00:00.000Z",
    "url": "https://mundopaisa.co/noticia/titular",
    "admin_url": "https://mundopaisa.co/admin/noticias/9f1c…"
  }
}
```

Si defines `N8N_WEBHOOK_SECRET`, se envía en la cabecera `x-webhook-secret` para que n8n lo
valide. Un webhook caído nunca impide que la noticia se publique.

---

## 4. Flujos típicos en n8n

### 4.1 De RSS oficial a borrador

```
RSS Feed Read (fuente oficial)
  → Filter (solo entradas nuevas)
  → HTTP Request  POST /api/v1/ingest   { "url": "{{$json.link}}" }
  → IF  statusCode = 409  → no hacer nada (ya existía)
  → Telegram: "Nuevo borrador listo: {{$json.admin_url}}"
```

### 4.2 Enlace por Telegram desde el equipo

```
Telegram Trigger (mensaje con una URL)
  → HTTP Request  POST /api/v1/ingest   { "url": "{{$json.message.text}}" }
  → Telegram: responde con el enlace al borrador y la lista "to_verify"
```

### 4.3 Publicar en redes al publicar en el portal

```
Webhook (recibe article.published)
  → IF  x-webhook-secret válido
  → Facebook / Instagram / X: publica título + enlace
```

Las API oficiales de Meta y TikTok necesitan su propia app aprobada y sus permisos; eso se
configura en n8n, no en el portal.

### 4.4 Agenda de temas en Google Sheets

```
Schedule Trigger (cada mañana)
  → Google Sheets: leer filas marcadas "listo"
  → HTTP Request  POST /api/v1/articles  { status: "draft", ... }
  → Google Sheets: marcar fila como "creada"
```

---

## 5. Códigos de respuesta

| Código | Significa |
|---|---|
| `200` / `201` | Correcto |
| `400` | Datos inválidos. La respuesta trae `detalles` con los campos |
| `401` | Falta el token o no se reconoce |
| `403` | El token no tiene ese permiso |
| `404` | La noticia no existe |
| `409` | Ya existe una noticia desde esa misma fuente |
| `422` | No se pudo leer la página o el material es insuficiente |
| `502` | El proveedor de IA falló |
| `503` | Falta configuración (`SUPABASE_SERVICE_ROLE_KEY` o clave de IA) |

---

## 6. Buenas prácticas

- Un token por automatización, con el mínimo de permisos. Revócalo si algo se compromete.
- Deja siempre en **borrador** lo que llegue por API: la aprobación es editorial.
- Controla el gasto de IA: pon un límite de ejecuciones al día en el nodo de n8n.
- No envíes fotos de otros medios en `cover_url` sin autorización de uso.
- Guarda el token en las credenciales de n8n, nunca en el cuerpo de un nodo.
