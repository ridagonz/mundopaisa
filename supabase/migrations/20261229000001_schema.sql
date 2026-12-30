-- ============================================================
-- MUNDO PAISA · Esquema base
-- Portal de noticias · PostgreSQL / Supabase
-- Zona horaria de referencia de la redacción: America/Bogota
-- ============================================================

create extension if not exists "pgcrypto";
create extension if not exists "unaccent";

-- ------------------------------------------------------------
-- ENUMS
-- ------------------------------------------------------------
do $$ begin
  create type user_role as enum ('admin', 'editor', 'redactor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type article_status as enum ('draft', 'review', 'scheduled', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ad_slot as enum (
    'header_top', 'below_carousel', 'sidebar_top', 'sidebar_sticky',
    'between_blocks_1', 'between_blocks_2', 'article_inline', 'article_bottom', 'footer'
  );
exception when duplicate_object then null; end $$;

-- ------------------------------------------------------------
-- PROFILES (extiende auth.users con rol editorial)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text not null default 'Nuevo usuario',
  role        user_role not null default 'redactor',
  avatar_url  text,
  bio         text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- CATEGORIAS
-- ------------------------------------------------------------
create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique,
  description   text,
  color         text not null default '#0B3021',
  position      int  not null default 0,
  show_in_menu  boolean not null default true,
  is_active     boolean not null default true,
  seo_title     text,
  seo_description text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists categories_position_idx on public.categories(position);

-- ------------------------------------------------------------
-- ETIQUETAS
-- ------------------------------------------------------------
create table if not exists public.tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- NOTICIAS
-- ------------------------------------------------------------
create table if not exists public.articles (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  slug            text not null unique,
  dek             text,                               -- entradilla / subtitulo
  body            text not null default '',           -- HTML enriquecido
  category_id     uuid references public.categories(id) on delete set null,
  author_id       uuid references public.profiles(id) on delete set null,
  author_name     text not null default 'Equipo Editorial Mundo Paisa',
  status          article_status not null default 'draft',
  published_at    timestamptz,
  scheduled_at    timestamptz,
  cover_url       text,
  cover_alt       text,
  cover_credit    text,
  reading_minutes int not null default 1,
  is_breaking     boolean not null default false,
  is_sponsored    boolean not null default false,
  is_demo         boolean not null default false,     -- contenido de demostracion
  ai_generated    boolean not null default false,
  views           int not null default 0,
  seo_title       text,
  seo_description text,
  canonical_url   text,
  source_name     text,
  source_url      text,
  video_url       text,                               -- YouTube / TikTok / IG / FB
  video_vertical  boolean not null default false,     -- formato 9:16
  corrections     text,
  deleted_at      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  search_vector   tsvector
);

create index if not exists articles_status_pub_idx  on public.articles(status, published_at desc);
create index if not exists articles_category_idx    on public.articles(category_id, published_at desc);
create index if not exists articles_slug_idx        on public.articles(slug);
create index if not exists articles_deleted_idx     on public.articles(deleted_at);
create index if not exists articles_scheduled_idx   on public.articles(scheduled_at) where status = 'scheduled';
create index if not exists articles_search_idx      on public.articles using gin(search_vector);
create index if not exists articles_sourceurl_idx   on public.articles(source_url);

create table if not exists public.article_tags (
  article_id uuid not null references public.articles(id) on delete cascade,
  tag_id     uuid not null references public.tags(id) on delete cascade,
  primary key (article_id, tag_id)
);

-- ------------------------------------------------------------
-- CARRUSEL PRINCIPAL (5 posiciones fijas)
-- ------------------------------------------------------------
create table if not exists public.featured_slots (
  position   int primary key check (position between 1 and 5),
  article_id uuid references public.articles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- BARRA DE ULTIMA HORA
-- ------------------------------------------------------------
create table if not exists public.breaking_items (
  id         uuid primary key default gen_random_uuid(),
  text       text not null,
  article_id uuid references public.articles(id) on delete cascade,
  url        text,
  position   int not null default 0,
  is_active  boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- BLOQUES DEL HOME (activables y reordenables)
-- ------------------------------------------------------------
create table if not exists public.home_blocks (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique,
  title       text not null,
  type        text not null,                 -- latest | most_read | lead_plus_four | grid | video | social | category_rail
  category_id uuid references public.categories(id) on delete set null,
  position    int not null default 0,
  is_active   boolean not null default true,
  settings    jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- PUBLICIDAD
-- ------------------------------------------------------------
create table if not exists public.ads (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slot        ad_slot not null,
  image_url   text,
  html        text,
  link_url    text,
  alt         text,
  start_at    timestamptz,
  end_at      timestamptz,
  is_active   boolean not null default true,
  impressions int not null default 0,
  clicks      int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ads_slot_idx on public.ads(slot, is_active);

-- ------------------------------------------------------------
-- MEDIOS
-- ------------------------------------------------------------
create table if not exists public.media (
  id          uuid primary key default gen_random_uuid(),
  path        text not null,
  url         text not null,
  mime        text,
  width       int,
  height      int,
  size_bytes  bigint,
  alt         text,
  credit      text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- METRICAS DE LECTURA (para "lo mas leido 24h")
-- ------------------------------------------------------------
create table if not exists public.article_views (
  id         bigserial primary key,
  article_id uuid not null references public.articles(id) on delete cascade,
  viewed_at  timestamptz not null default now(),
  session_hash text
);
create index if not exists article_views_time_idx on public.article_views(viewed_at desc);
create index if not exists article_views_article_idx on public.article_views(article_id, viewed_at desc);

-- ------------------------------------------------------------
-- HISTORIAL DE CAMBIOS
-- ------------------------------------------------------------
create table if not exists public.article_revisions (
  id         uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  editor_id  uuid references public.profiles(id) on delete set null,
  editor_name text,
  action     text not null default 'update',
  snapshot   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists article_revisions_article_idx on public.article_revisions(article_id, created_at desc);

-- ------------------------------------------------------------
-- PAGINAS INSTITUCIONALES
-- ------------------------------------------------------------
create table if not exists public.pages (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  body        text not null default '',
  seo_title   text,
  seo_description text,
  is_active   boolean not null default true,
  position    int not null default 0,
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- AJUSTES DEL SITIO
-- ------------------------------------------------------------
create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  is_public  boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- TOKENS DE API (n8n y automatizaciones)
-- ------------------------------------------------------------
create table if not exists public.api_tokens (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  token_prefix text not null,
  token_hash   text not null,
  scopes       text[] not null default array['articles:write','articles:read'],
  is_active    boolean not null default true,
  last_used_at timestamptz,
  created_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now()
);

-- ------------------------------------------------------------
-- BUZON (contacto / envianos una noticia / pauta)
-- ------------------------------------------------------------
create table if not exists public.inbox_messages (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'contacto',  -- contacto | tip | pauta
  name       text not null,
  email      text not null,
  phone      text,
  subject    text,
  message    text not null,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
