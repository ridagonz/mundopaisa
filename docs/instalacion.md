# Instalación desde cero

Pasos para levantar el portal en un proyecto de Supabase nuevo. Si vas a usar el proyecto
`mundopaisa` que ya está configurado, salta al punto 4.

---

## 1. Crear el proyecto de Supabase

1. [supabase.com](https://supabase.com) → **New project**
2. Nombre `mundopaisa`, región **East US (Ohio)** o la más cercana a Colombia
3. Guarda la contraseña de la base de datos en un gestor de contraseñas

---

## 2. Aplicar el esquema

Supabase → **SQL Editor** → **New query**. Copia y ejecuta cada archivo **en este orden**,
uno a uno:

| Orden | Archivo | Qué hace |
|---|---|---|
| 1 | `supabase/migrations/20261229000001_schema.sql` | Tablas, tipos e índices |
| 2 | `supabase/migrations/20261229000002_functions.sql` | Triggers, búsqueda, tiempo de lectura, historial, publicación programada |
| 3 | `supabase/migrations/20261229000003_rls.sql` | Políticas de seguridad por fila y bucket `media` |
| 4 | `supabase/migrations/20261230000006_grants.sql` | Privilegios de los roles `anon` y `authenticated` |

**Opcionales, para empezar con contenido:**

| Orden | Archivo | Qué hace |
|---|---|---|
| 5 | `20261230000004_seed_configuracion.sql` | 11 categorías, 11 bloques de portada, carrusel y ajustes |
| 6 | `20261230000005_seed_paginas.sql` | 10 páginas institucionales redactadas |
| 7 | `20261230000007_seed_noticias_demo.sql` | 20 noticias de demostración y barra de última hora |

El paso 5 es prácticamente obligatorio: sin categorías ni bloques, la portada queda vacía.

### Comprobación

```sql
select
  (select count(*) from public.categories)  as categorias,
  (select count(*) from public.home_blocks) as bloques,
  (select count(*) from public.pages)       as paginas,
  (select count(*) from public.articles)    as noticias;
```

Debe dar `11 · 11 · 10 · 20` con todos los seeds aplicados.

---

## 3. Verificar el bucket de medios

Supabase → **Storage**. Debe existir un bucket **`media`** marcado como público, con límite
de 25 MB. Lo crea la migración 3; si no está, créalo a mano con esos valores.

---

## 4. Configurar la aplicación

```bash
cp .env.example .env.local
```

Rellena con los datos de **Project Settings → API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...     # secreta, solo servidor
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

```bash
npm install
npm run dev
```

---

## 5. Crear el primer administrador

1. Supabase → **Authentication** → **Users** → *Add user*
2. Correo y contraseña; marca **Auto Confirm User**
3. SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'TU-CORREO';
```

4. Entra en `http://localhost:3000/admin`

El perfil se crea solo gracias al trigger `on_auth_user_created`: solo hay que elevar el rol.

---

## 6. Desplegar en Vercel

1. [vercel.com](https://vercel.com) → **Add New** → **Project** → importa el repositorio
2. Framework: Next.js (se detecta solo). No cambies los comandos de compilación.
3. **Environment Variables**: añade las mismas de `.env.local`, con
   `NEXT_PUBLIC_SITE_URL` apuntando a tu dominio definitivo
4. **Deploy**

`vercel.json` ya deja programada la tarea que publica las noticias programadas cada 10 minutos.
Para protegerla, define `CRON_SECRET` con un valor aleatorio.

Para el dominio propio, sigue `docs/conectar-dominio.md`.

---

## 7. Comprobación final

Con el sitio desplegado, repasa:

- [ ] La portada carga con el carrusel y los bloques
- [ ] Una noticia abre en su URL propia
- [ ] `/sitemap.xml`, `/news-sitemap.xml`, `/rss.xml` y `/robots.txt` responden
- [ ] `/admin` pide sesión y entras con tu cuenta
- [ ] Creas una noticia de prueba, la publicas y aparece en el portal
- [ ] La editas y el cambio se ve al recargar
- [ ] La envías a la papelera y desaparece del portal
- [ ] Subes una imagen desde el panel y se ve

---

## 8. Copias de seguridad

Supabase Pro hace copias diarias con 7 días de retención. En el plan gratuito **no hay
copias automáticas**: descarga una manual con regularidad desde
**Database → Backups**, o con la CLI:

```bash
supabase db dump --db-url "postgresql://postgres:[CONTRASEÑA]@db.[REF].supabase.co:5432/postgres" -f respaldo.sql
```
