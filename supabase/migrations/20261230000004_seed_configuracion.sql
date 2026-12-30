-- ============================================================
-- MUNDO PAISA · Datos iniciales: categorías, bloques, páginas y ajustes
-- Ejecutar después de las migraciones de esquema, funciones y RLS.
-- ============================================================

-- Secciones del menú
insert into public.categories (name, slug, description, color, position, show_in_menu, is_active) values
  ('Medellín', 'medellin', 'Lo que pasa en Medellín y el Valle de Aburrá: movilidad, seguridad, servicios y vida de ciudad.', '#0B3021', 1, true, true),
  ('Antioquia', 'antioquia', 'Noticias de las nueve subregiones del departamento.', '#124231', 2, true, true),
  ('Colombia', 'colombia', 'La actualidad nacional contada desde la región.', '#1A5641', 3, true, true),
  ('Política', 'politica', 'Gobierno, Congreso, Concejo, Asamblea y decisiones que afectan al ciudadano.', '#0B3021', 4, true, true),
  ('Economía', 'economia', 'Empleo, empresas, precios, café y desarrollo regional.', '#446D39', 5, true, true),
  ('Regiones', 'regiones', 'Eje Cafetero y municipios: Caldas, Risaralda, Quindío y las subregiones vecinas.', '#2A6B52', 6, true, true),
  ('Internacional', 'internacional', 'Lo que pasa en el mundo y cómo nos toca.', '#124231', 7, true, true),
  ('Deportes', 'deportes', 'Fútbol antioqueño, ciclismo y deporte aficionado.', '#446D39', 8, true, true),
  ('Entretenimiento', 'entretenimiento', 'Cultura, música, ferias y agenda paisa.', '#C89F4B', 9, true, true),
  ('Tecnología', 'tecnologia', 'Innovación, emprendimiento digital y ciencia.', '#1A5641', 10, true, true),
  ('Opinión', 'opinion', 'Columnas y análisis. Las opiniones son de quien las firma.', '#9A7730', 11, true, true)
on conflict (slug) do nothing;

-- Bloques de la portada
insert into public.home_blocks (key, title, type, category_id, position, is_active, settings) values
  ('ultimas', 'Últimas noticias', 'latest', null, 0, true, '{}'::jsonb),
  ('politica', 'Política', 'lead_plus_four', (select id from public.categories where slug = 'politica'), 1, true, '{}'::jsonb),
  ('medellin', 'Medellín', 'grid', (select id from public.categories where slug = 'medellin'), 2, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('colombia', 'Colombia', 'grid', (select id from public.categories where slug = 'colombia'), 3, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('videos', 'Noticias en video', 'video', null, 4, true, '{}'::jsonb),
  ('economia', 'Economía', 'grid', (select id from public.categories where slug = 'economia'), 5, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('regiones', 'Regiones', 'grid', (select id from public.categories where slug = 'regiones'), 6, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('internacional', 'Internacional', 'grid', (select id from public.categories where slug = 'internacional'), 7, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('entretenimiento', 'Entretenimiento', 'grid', (select id from public.categories where slug = 'entretenimiento'), 8, true, '{"cantidad": 3, "columnas": 3}'::jsonb),
  ('deportes', 'Deportes', 'grid', (select id from public.categories where slug = 'deportes'), 9, true, '{"cantidad": 4, "columnas": 4}'::jsonb),
  ('redes', 'Síguenos en redes', 'social', null, 10, true, '{}'::jsonb)
on conflict (key) do nothing;

-- Cinco posiciones del carrusel, listas para asignar desde el panel
insert into public.featured_slots (position, article_id) values (1,null),(2,null),(3,null),(4,null),(5,null)
on conflict (position) do nothing;

-- Ajustes del sitio
insert into public.settings (key, value, is_public) values ('site', '{"x": "", "ga4_id": "", "gtm_id": "", "tiktok": "https://www.tiktok.com/@mundo.paisa", "tagline": "Noticias de Antioquia y el Eje Cafetero", "youtube": "", "facebook": "https://www.facebook.com/profile.php?id=61590949103665", "whatsapp": "", "instagram": "https://www.instagram.com/elmundopaisa/", "site_name": "Mundo Paisa", "description": "Mundo Paisa es un medio digital con la actualidad de Medellín, Antioquia, el Eje Cafetero y Colombia: política, economía, seguridad, cultura, deportes y entretenimiento, contados desde la región.", "contact_email": "contacto@mundopaisa.co", "adsense_client": "", "show_demo_badge": true}'::jsonb, true)
on conflict (key) do nothing;
