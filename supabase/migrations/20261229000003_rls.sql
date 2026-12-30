-- ============================================================
-- MUNDO PAISA · Políticas de seguridad a nivel de fila (RLS)
-- Regla general: lectura pública solo de contenido publicado.
-- Escritura: admin / editor / redactor según alcance.
-- ============================================================

alter table public.profiles          enable row level security;
alter table public.categories        enable row level security;
alter table public.tags              enable row level security;
alter table public.articles          enable row level security;
alter table public.article_tags      enable row level security;
alter table public.featured_slots    enable row level security;
alter table public.breaking_items    enable row level security;
alter table public.home_blocks       enable row level security;
alter table public.ads               enable row level security;
alter table public.media             enable row level security;
alter table public.article_views     enable row level security;
alter table public.article_revisions enable row level security;
alter table public.pages             enable row level security;
alter table public.settings          enable row level security;
alter table public.api_tokens        enable row level security;
alter table public.inbox_messages    enable row level security;

-- ---------------- PROFILES ----------------
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
  for select using (auth.uid() = id or public.is_staff());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update using (auth.uid() = id or public.has_role(array['admin']::user_role[]))
  with check (auth.uid() = id or public.has_role(array['admin']::user_role[]));

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all using (public.has_role(array['admin']::user_role[]))
  with check (public.has_role(array['admin']::user_role[]));

-- ---------------- CATEGORIES ----------------
drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories
  for select using (is_active or public.is_staff());

drop policy if exists categories_staff_write on public.categories;
create policy categories_staff_write on public.categories
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- TAGS ----------------
drop policy if exists tags_public_read on public.tags;
create policy tags_public_read on public.tags for select using (true);

drop policy if exists tags_staff_write on public.tags;
create policy tags_staff_write on public.tags
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------------- ARTICLES ----------------
drop policy if exists articles_public_read on public.articles;
create policy articles_public_read on public.articles
  for select using (
    (status = 'published' and deleted_at is null and published_at <= now())
    or public.is_staff()
  );

drop policy if exists articles_insert on public.articles;
create policy articles_insert on public.articles
  for insert with check (public.is_staff());

-- Redactor: solo sus borradores y sin publicar.
drop policy if exists articles_update on public.articles;
create policy articles_update on public.articles
  for update using (
    public.has_role(array['admin','editor']::user_role[])
    or (public.has_role(array['redactor']::user_role[])
        and author_id = auth.uid()
        and status in ('draft','review'))
  )
  with check (
    public.has_role(array['admin','editor']::user_role[])
    or (public.has_role(array['redactor']::user_role[])
        and author_id = auth.uid()
        and status in ('draft','review'))
  );

drop policy if exists articles_delete on public.articles;
create policy articles_delete on public.articles
  for delete using (public.has_role(array['admin']::user_role[]));

-- ---------------- ARTICLE_TAGS ----------------
drop policy if exists article_tags_read on public.article_tags;
create policy article_tags_read on public.article_tags for select using (true);

drop policy if exists article_tags_write on public.article_tags;
create policy article_tags_write on public.article_tags
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------------- FEATURED SLOTS ----------------
drop policy if exists featured_read on public.featured_slots;
create policy featured_read on public.featured_slots for select using (true);

drop policy if exists featured_write on public.featured_slots;
create policy featured_write on public.featured_slots
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- BREAKING ----------------
drop policy if exists breaking_read on public.breaking_items;
create policy breaking_read on public.breaking_items
  for select using ((is_active and (expires_at is null or expires_at > now())) or public.is_staff());

drop policy if exists breaking_write on public.breaking_items;
create policy breaking_write on public.breaking_items
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- HOME BLOCKS ----------------
drop policy if exists blocks_read on public.home_blocks;
create policy blocks_read on public.home_blocks for select using (true);

drop policy if exists blocks_write on public.home_blocks;
create policy blocks_write on public.home_blocks
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- ADS ----------------
drop policy if exists ads_public_read on public.ads;
create policy ads_public_read on public.ads
  for select using (
    (is_active
      and (start_at is null or start_at <= now())
      and (end_at   is null or end_at   >= now()))
    or public.is_staff()
  );

drop policy if exists ads_write on public.ads;
create policy ads_write on public.ads
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- MEDIA ----------------
drop policy if exists media_read on public.media;
create policy media_read on public.media for select using (true);

drop policy if exists media_write on public.media;
create policy media_write on public.media
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------------- VIEWS ----------------
-- El registro de visitas se hace solo por la función security definer.
drop policy if exists views_staff_read on public.article_views;
create policy views_staff_read on public.article_views
  for select using (public.is_staff());

-- ---------------- REVISIONS ----------------
drop policy if exists revisions_staff_read on public.article_revisions;
create policy revisions_staff_read on public.article_revisions
  for select using (public.is_staff());

-- ---------------- PAGES ----------------
drop policy if exists pages_public_read on public.pages;
create policy pages_public_read on public.pages
  for select using (is_active or public.is_staff());

drop policy if exists pages_write on public.pages;
create policy pages_write on public.pages
  for all using (public.has_role(array['admin','editor']::user_role[]))
  with check (public.has_role(array['admin','editor']::user_role[]));

-- ---------------- SETTINGS ----------------
drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings
  for select using (is_public or public.is_staff());

drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings
  for all using (public.has_role(array['admin']::user_role[]))
  with check (public.has_role(array['admin']::user_role[]));

-- ---------------- API TOKENS (nunca legibles desde el cliente) ----
drop policy if exists tokens_admin on public.api_tokens;
create policy tokens_admin on public.api_tokens
  for all using (public.has_role(array['admin']::user_role[]))
  with check (public.has_role(array['admin']::user_role[]));

-- ---------------- INBOX ----------------
drop policy if exists inbox_insert_public on public.inbox_messages;
create policy inbox_insert_public on public.inbox_messages
  for insert with check (true);

drop policy if exists inbox_staff_read on public.inbox_messages;
create policy inbox_staff_read on public.inbox_messages
  for select using (public.is_staff());

drop policy if exists inbox_staff_update on public.inbox_messages;
create policy inbox_staff_update on public.inbox_messages
  for update using (public.is_staff()) with check (public.is_staff());

-- ---------------- PERMISOS DE EJECUCIÓN ----------------
grant execute on function public.register_article_view(uuid, text) to anon, authenticated;
grant execute on function public.most_read(int, int)              to anon, authenticated;
grant execute on function public.publish_due_articles()           to authenticated, service_role;
grant execute on function public.find_possible_duplicates(text, text) to authenticated, service_role;

-- ---------------- STORAGE: bucket público de medios ----------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 26214400,
        array['image/jpeg','image/png','image/webp','image/avif','image/gif','video/mp4','video/webm'])
on conflict (id) do update
  set public = true,
      file_size_limit = 26214400,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','image/gif','video/mp4','video/webm'];

drop policy if exists "media publica lectura" on storage.objects;
create policy "media publica lectura" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media staff escribe" on storage.objects;
create policy "media staff escribe" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_staff());

drop policy if exists "media staff actualiza" on storage.objects;
create policy "media staff actualiza" on storage.objects
  for update using (bucket_id = 'media' and public.is_staff());

drop policy if exists "media staff elimina" on storage.objects;
create policy "media staff elimina" on storage.objects
  for delete using (bucket_id = 'media' and public.is_staff());
