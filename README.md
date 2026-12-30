# Mundo Paisa · Portal de noticias

Portal informativo de **Mundo Paisa**, medio digital de Medellín, Antioquia y el Eje Cafetero.
Incluye el sitio público, un panel de redacción completo, redacción asistida por IA e
integración con n8n.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage) · Vercel
- **Zona horaria de la redacción:** `America/Bogota`
- **Idioma:** español de Colombia (`es-CO`)

---

## 1. Qué incluye

| Área | Qué hay |
|---|---|
| **Portada** | Carrusel de 5 noticias, columna de últimas, bloques por sección reordenables, videos 9:16, redes |
| **Noticia** | URL permanente, H1, entradilla, firma, fechas, tiempo de lectura, foto con crédito, video incrustado, fuentes, etiquetas, correcciones, relacionadas, botones de compartir |
| **Secciones** | Página por categoría con noticia principal, listado y carga progresiva |
| **Buscador** | Búsqueda por titular y entradilla |
| **Panel `/admin`** | Resumen, noticias (CRUD, papelera, programación, historial), carrusel con arrastre, última hora, bloques del home, categorías, publicidad, medios, páginas, usuarios, buzón, tokens de API, ajustes |
| **IA** | «Crear noticia desde un enlace»: lee la fuente, redacta un borrador original y lo deja pendiente de aprobación |
| **API** | `/api/v1/*` con tokens para n8n: crear, consultar, actualizar, programar y notificar |
| **SEO** | Sitemap, sitemap de noticias, RSS, robots, canonical, Open Graph, tarjetas de X, JSON-LD (NewsArticle, Organization, Breadcrumb), AVIF/WebP |
| **Monetización** | 9 espacios publicitarios administrables; ocultos si no hay campaña |

---

## 2. Puesta en marcha

### 2.1 Requisitos

- Node.js 20 o superior
- Una cuenta de [Supabase](https://supabase.com) (plan gratuito suficiente para empezar)
- Una cuenta de [Vercel](https://vercel.com)

### 2.2 Instalación local

```bash
git clone https://github.com/ridagonz/mundopaisa.git
cd mundopaisa
npm install
```

```bash
cp .env.example .env.local
```

Rellena `.env.local` con los datos de tu proyecto de Supabase y arranca:

```bash
npm run dev
```

El portal queda en `http://localhost:3000` y el panel en `http://localhost:3000/admin`.

### 2.3 Base de datos

El esquema está en `supabase/migrations/`, en orden:

1. `20261229000001_schema.sql` — tablas, tipos e índices
2. `20261229000002_functions.sql` — funciones, triggers, búsqueda y publicación programada
3. `20261229000003_rls.sql` — políticas de seguridad por fila y bucket de medios

Para aplicarlo en un proyecto nuevo, copia cada archivo en el **SQL Editor** de Supabase y
ejecútalos en ese orden. Después ejecuta los `GRANT` de privilegios y, si quieres el contenido
de ejemplo, las migraciones de `seed_*` (ver `docs/instalacion.md`).

> El proyecto de Supabase de Mundo Paisa (`ijoyjkheyvjjcclfwgpq`) **ya tiene todo aplicado**:
> esquema, políticas, categorías, bloques, páginas institucionales y 20 noticias de demostración.

### 2.4 Primer usuario administrador

Las cuentas se crean en Supabase, nunca desde el portal, para que las contraseñas no pasen por
la aplicación:

1. Supabase → **Authentication** → **Users** → *Add user*
2. Correo y contraseña; marca *Auto Confirm User*
3. Supabase → **SQL Editor**:

```sql
update public.profiles set role = 'admin' where email = 'tu-correo@ejemplo.com';
```

4. Entra en `/admin` con esas credenciales.

A partir de ahí, los demás usuarios se crean igual y se les asigna el rol desde
**Panel → Usuarios**.

---

## 3. Variables de entorno

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | Dirección del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave pública. Las políticas RLS la limitan a contenido publicado |
| `SUPABASE_SERVICE_ROLE_KEY` | Para la API de n8n | Clave secreta de servidor. **Nunca** en el frontend |
| `NEXT_PUBLIC_SITE_URL` | Sí en producción | URL canónica, sin barra final |
| `IA_PROVEEDOR` | No | `anthropic` (por defecto) u `openai` |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Para la IA | Clave del proveedor elegido |
| `IA_MODELO` | No | Fija un modelo concreto |
| `N8N_WEBHOOK_URL` | No | Recibe el aviso cuando se publica una noticia |
| `N8N_WEBHOOK_SECRET` | No | Se envía en la cabecera `x-webhook-secret` |
| `CRON_SECRET` | No | Protege el cron de publicación programada en Vercel |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | Verificación de Search Console |

Google Analytics, Tag Manager y AdSense **no** son variables de entorno: se configuran desde
**Panel → Ajustes del sitio**, para que el equipo pueda cambiarlos sin tocar código.

---

## 4. Despliegue en Vercel

1. Importa el repositorio en Vercel (detecta Next.js automáticamente).
2. Añade las variables de entorno de la tabla anterior.
3. Despliega.

`vercel.json` ya programa la tarea que publica las noticias programadas cada 10 minutos
(`/api/v1/publish-due`).

Para conectar el dominio propio, sigue `docs/conectar-dominio.md`.

---

## 5. Estructura del proyecto

```
src/
├── app/
│   ├── (publico)/          portada, categorías, noticia, buscador, videos, etiquetas, institucionales
│   ├── admin/
│   │   ├── acceso/         inicio de sesión
│   │   ├── (panel)/        todas las pantallas del panel
│   │   ├── acciones.ts     acciones de servidor del CMS
│   │   └── tokens.ts       gestión de tokens de API
│   ├── api/
│   │   ├── noticias/       paginación pública
│   │   ├── contacto/       formularios del portal
│   │   ├── admin/importar/ redacción asistida por IA
│   │   └── v1/             API para n8n (articles, categories, ingest, publish-due)
│   ├── sitemap.ts · robots.ts · rss.xml · news-sitemap.xml
│   └── layout.tsx          metadatos, fuentes, GTM/GA4/AdSense
├── components/
│   ├── marca/              logotipo
│   ├── publico/            carrusel, tarjetas, encabezado, pie, ticker, compartir…
│   └── admin/              editor, carrusel, bloques, tokens, galería…
├── lib/
│   ├── supabase/           clientes de navegador, servidor y servicio
│   ├── queries.ts          consultas del portal público
│   ├── ia.ts               capa de IA (Anthropic/OpenAI)
│   ├── extraer.ts          lectura de contenido de una URL
│   ├── sanitize.ts         limpieza de HTML
│   ├── api-tokens.ts       tokens de la API
│   └── utils.ts            fechas en hora de Colombia, slugs, validaciones
└── middleware.ts           sesión y protección de /admin
```

---

## 6. Seguridad

- Las claves de API viven solo en el servidor. El navegador únicamente recibe la clave pública de Supabase.
- **RLS activo en todas las tablas.** El público solo lee contenido publicado y no eliminado.
- Tres roles: administrador, editor y redactor, con permisos distintos en base de datos y en la interfaz.
- Todo el HTML que entra (editor, IA, API) se sanea con lista blanca antes de guardarse.
- Las URL externas se validan y se rechazan las de red interna.
- Los tokens de API se guardan como hash SHA-256; el valor en claro se muestra una sola vez.
- Los formularios públicos llevan trampa antispam.

---

## 7. Comandos

```bash
npm run dev        # desarrollo
npm run build      # compilación de producción
npm run start      # servir la compilación
npm run typecheck  # comprobación de tipos
```

---

## 8. Documentación

- `docs/manual-administracion.md` — manual diario de la redacción
- `docs/conectar-dominio.md` — DNS paso a paso, sin tocar el correo
- `docs/api-n8n.md` — endpoints, autenticación y ejemplos
- `docs/servicios-y-costos.md` — servicios externos y qué cuesta cada uno
- `docs/pendientes.md` — lo que falta configurar con credenciales
