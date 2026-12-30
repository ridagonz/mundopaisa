-- ============================================================
-- MUNDO PAISA · Privilegios de tabla
-- El control fino lo siguen haciendo las políticas RLS: esto solo
-- concede a los roles el permiso de base que PostgreSQL exige.
-- ============================================================

grant usage on schema public to anon, authenticated;

-- Lectura pública (RLS limita a contenido publicado)
grant select on public.articles, public.categories, public.tags, public.article_tags,
                public.featured_slots, public.breaking_items, public.home_blocks,
                public.ads, public.media, public.pages, public.settings
  to anon, authenticated;

-- El buzón admite envíos anónimos desde los formularios del portal
grant insert on public.inbox_messages to anon, authenticated;

-- La redacción escribe; RLS decide quién puede qué
grant select, insert, update, delete on
  public.articles, public.categories, public.tags, public.article_tags,
  public.featured_slots, public.breaking_items, public.home_blocks,
  public.ads, public.media, public.pages, public.settings, public.api_tokens
  to authenticated;

grant select, update on public.inbox_messages to authenticated;
grant select on public.article_revisions, public.article_views to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Las tablas que se creen en adelante heredan estos privilegios
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;
