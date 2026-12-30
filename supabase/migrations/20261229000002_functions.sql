-- ============================================================
-- MUNDO PAISA · Funciones, triggers y automatismos
-- ============================================================

create extension if not exists pg_trgm;

-- updated_at automatico ---------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','categories','articles','ads','pages','settings','home_blocks']
  loop
    execute format('drop trigger if exists trg_touch_%1$s on public.%1$s;', t);
    execute format('create trigger trg_touch_%1$s before update on public.%1$s
                    for each row execute function public.touch_updated_at();', t);
  end loop;
end $$;

-- Rol del usuario autenticado ---------------------------------
create or replace function public.current_user_role()
returns user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and is_active;
$$;

create or replace function public.has_role(allowed user_role[])
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_user_role() = any(allowed), false);
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role(array['admin','editor','redactor']::user_role[]);
$$;

-- Alta automatica de perfil al crear usuario -------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'redactor')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Busqueda de texto completo (espanol, sin acentos) ------------
create or replace function public.articles_search_trigger()
returns trigger language plpgsql as $$
begin
  new.search_vector :=
      setweight(to_tsvector('spanish', unaccent(coalesce(new.title, ''))), 'A')
   || setweight(to_tsvector('spanish', unaccent(coalesce(new.dek, ''))), 'B')
   || setweight(to_tsvector('spanish', unaccent(regexp_replace(coalesce(new.body, ''), '<[^>]*>', ' ', 'g'))), 'C');
  return new;
end $$;

drop trigger if exists trg_articles_search on public.articles;
create trigger trg_articles_search
  before insert or update of title, dek, body on public.articles
  for each row execute function public.articles_search_trigger();

-- Tiempo de lectura automatico ---------------------------------
create or replace function public.articles_reading_time()
returns trigger language plpgsql as $$
declare words int;
begin
  words := array_length(
    regexp_split_to_array(trim(regexp_replace(coalesce(new.body,''), '<[^>]*>', ' ', 'g')), '\s+'), 1);
  new.reading_minutes := greatest(1, ceil(coalesce(words,0) / 200.0));
  return new;
end $$;

drop trigger if exists trg_articles_reading on public.articles;
create trigger trg_articles_reading
  before insert or update of body on public.articles
  for each row execute function public.articles_reading_time();

-- Historial de cambios -----------------------------------------
create or replace function public.articles_revision_log()
returns trigger
language plpgsql security definer set search_path = public as $$
declare who text;
begin
  select full_name into who from public.profiles where id = auth.uid();
  insert into public.article_revisions (article_id, editor_id, editor_name, action, snapshot)
  values (
    new.id, auth.uid(), coalesce(who, 'Sistema / API'),
    case when tg_op = 'INSERT' then 'create'
         when old.status is distinct from new.status then 'status:' || new.status::text
         else 'update' end,
    jsonb_build_object(
      'title', new.title, 'status', new.status, 'category_id', new.category_id,
      'dek', new.dek, 'published_at', new.published_at, 'body_length', length(coalesce(new.body,''))
    )
  );
  return new;
end $$;

drop trigger if exists trg_articles_revision on public.articles;
create trigger trg_articles_revision
  after insert or update on public.articles
  for each row execute function public.articles_revision_log();

-- Contador de visitas (publico, sin exponer UPDATE) -------------
create or replace function public.register_article_view(p_article_id uuid, p_session text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.articles
    where id = p_article_id and status = 'published' and deleted_at is null
  ) then
    return;
  end if;

  insert into public.article_views (article_id, session_hash) values (p_article_id, p_session);
  update public.articles set views = views + 1 where id = p_article_id;
end $$;

-- Lo mas leido en las ultimas 24 horas --------------------------
create or replace function public.most_read(p_hours int default 24, p_limit int default 5)
returns table (
  id uuid, title text, slug text, cover_url text, published_at timestamptz,
  category_name text, category_slug text, hits bigint
)
language sql stable security definer set search_path = public as $$
  select a.id, a.title, a.slug, a.cover_url, a.published_at,
         c.name, c.slug, count(v.id) as hits
  from public.articles a
  left join public.categories c on c.id = a.category_id
  left join public.article_views v
         on v.article_id = a.id and v.viewed_at > now() - make_interval(hours => p_hours)
  where a.status = 'published' and a.deleted_at is null and a.published_at <= now()
  group by a.id, c.name, c.slug
  order by hits desc, a.views desc, a.published_at desc
  limit p_limit;
$$;

-- Publicacion programada ----------------------------------------
-- Pasa a 'published' toda noticia programada cuya hora ya llego.
create or replace function public.publish_due_articles()
returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with due as (
    update public.articles
       set status = 'published',
           published_at = coalesce(published_at, scheduled_at, now())
     where status = 'scheduled'
       and scheduled_at is not null
       and scheduled_at <= now()
       and deleted_at is null
    returning 1
  )
  select count(*) into n from due;
  return coalesce(n, 0);
end $$;

-- Deteccion de duplicados por URL de origen o titulo -------------
create or replace function public.find_possible_duplicates(p_title text, p_source_url text default null)
returns table (id uuid, title text, slug text, status article_status, created_at timestamptz, reason text)
language sql stable security definer set search_path = public as $$
  select a.id, a.title, a.slug, a.status, a.created_at, 'misma fuente'::text
  from public.articles a
  where p_source_url is not null and a.source_url = p_source_url and a.deleted_at is null
  union
  select a.id, a.title, a.slug, a.status, a.created_at, 'titulo similar'::text
  from public.articles a
  where a.deleted_at is null
    and a.created_at > now() - interval '15 days'
    and similarity(unaccent(lower(a.title)), unaccent(lower(p_title))) > 0.45
  limit 10;
$$;
