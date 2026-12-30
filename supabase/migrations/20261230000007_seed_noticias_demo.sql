-- ============================================================
-- MUNDO PAISA · Contenido de demostración (20 noticias)
-- Marcadas con is_demo = true: el portal les muestra la etiqueta DEMO
-- y un aviso dentro del artículo. Bórralas al publicar contenido real.
-- Las fechas se calculan relativas al momento de la ejecución.
-- ============================================================

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'El fútbol antioqueño encara una fecha decisiva',
  'futbol-antioqueno-encara-fecha-decisiva',
  'Noticia de ejemplo sobre la tabla, las bajas por lesión y lo que se juega cada equipo.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de ejemplo sobre la tabla, las bajas por lesión y lo que se juega cada equipo. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'deportes'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '1 hours',
  '/demo/portada-16.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Noticia de ejemplo sobre la tabla, las bajas por lesión y lo que se juega cada equipo.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Así quedó la malla vial del Valle de Aburrá tras la temporada de lluvias',
  'malla-vial-valle-aburra-temporada-lluvias',
  'Pieza de demostración sobre el estado de las vías y los frentes de obra abiertos en los diez municipios del área metropolitana.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de demostración sobre el estado de las vías y los frentes de obra abiertos en los diez municipios del área metropolitana. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'medellin'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '3 hours',
  '/demo/portada-01.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, true, null, false, 'Pieza de demostración sobre el estado de las vías y los frentes de obra abiertos en los diez municipios del área metropolitana.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Concejo de Medellín debate el presupuesto de inversión social',
  'concejo-medellin-debate-presupuesto-inversion-social',
  'Demostración de cobertura política local: las ponencias, las cifras en discusión y el calendario de votación.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Demostración de cobertura política local: las ponencias, las cifras en discusión y el calendario de votación. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'politica'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '5 hours',
  '/demo/portada-04.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Demostración de cobertura política local: las ponencias, las cifras en discusión y el calendario de votación.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Colombia discute una reforma que toca el bolsillo de los hogares',
  'colombia-discute-reforma-bolsillo-hogares',
  'Ejemplo de cobertura nacional: qué se propone, quién la respalda, quién la objeta y cuál es el trámite pendiente.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Ejemplo de cobertura nacional: qué se propone, quién la respalda, quién la objeta y cuál es el trámite pendiente. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'colombia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '7 hours',
  '/demo/portada-09.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Ejemplo de cobertura nacional: qué se propone, quién la respalda, quién la objeta y cuál es el trámite pendiente.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'El Metro de Medellín ajusta frecuencias en hora pico',
  'metro-medellin-ajusta-frecuencias-hora-pico',
  'Ejemplo de cobertura de movilidad: cómo se reorganiza el servicio y qué significa para quienes viajan entre las 5 y las 8 de la mañana.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Ejemplo de cobertura de movilidad: cómo se reorganiza el servicio y qué significa para quienes viajan entre las 5 y las 8 de la mañana. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'medellin'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '9 hours',
  '/demo/portada-02.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Ejemplo de cobertura de movilidad: cómo se reorganiza el servicio y qué significa para quienes viajan entre las 5 y las 8 de la mañana.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Las decisiones internacionales que impactan al comercio colombiano',
  'decisiones-internacionales-impactan-comercio-colombiano',
  'Pieza de demostración sobre aranceles, acuerdos y su efecto en exportaciones de la región.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de demostración sobre aranceles, acuerdos y su efecto en exportaciones de la región. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'internacional'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '11 hours',
  '/demo/portada-14.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Pieza de demostración sobre aranceles, acuerdos y su efecto en exportaciones de la región.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Las cifras de empleo que mueven la conversación económica en la región',
  'cifras-empleo-conversacion-economica-region',
  'Ejemplo de análisis económico con datos de ocupación, informalidad y sectores que jalonan la contratación.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Ejemplo de análisis económico con datos de ocupación, informalidad y sectores que jalonan la contratación. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'economia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '13 hours',
  '/demo/portada-06.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Ejemplo de análisis económico con datos de ocupación, informalidad y sectores que jalonan la contratación.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'La agenda cultural que se toma la ciudad este fin de semana',
  'agenda-cultural-ciudad-fin-de-semana',
  'Ejemplo de agenda: conciertos, teatro, ferias barriales y actividades gratuitas.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Ejemplo de agenda: conciertos, teatro, ferias barriales y actividades gratuitas. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'entretenimiento'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '15 hours',
  '/demo/portada-18.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', true, 'Ejemplo de agenda: conciertos, teatro, ferias barriales y actividades gratuitas.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Qué cambia para los comerciantes del centro con el nuevo esquema de control',
  'comerciantes-centro-nuevo-esquema-control',
  'Noticia de ejemplo sobre el ordenamiento del espacio público y las mesas de concertación con los gremios.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de ejemplo sobre el ordenamiento del espacio público y las mesas de concertación con los gremios. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'medellin'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '17 hours',
  '/demo/portada-03.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Noticia de ejemplo sobre el ordenamiento del espacio público y las mesas de concertación con los gremios.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Lo que dejó la última jornada de movilizaciones en varias ciudades',
  'jornada-movilizaciones-varias-ciudades',
  'Noticia de demostración con balance de la jornada, reportes de autoridades y versiones de los convocantes.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de demostración con balance de la jornada, reportes de autoridades y versiones de los convocantes. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'colombia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '19 hours',
  '/demo/portada-10.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Noticia de demostración con balance de la jornada, reportes de autoridades y versiones de los convocantes.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Conectividad rural: el reto de llevar internet a las veredas',
  'conectividad-rural-internet-veredas',
  'Pieza de ejemplo sobre cobertura, costos y proyectos de conexión en zonas apartadas.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de ejemplo sobre cobertura, costos y proyectos de conexión en zonas apartadas. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'tecnologia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '21 hours',
  '/demo/portada-20.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', true, 'Pieza de ejemplo sobre cobertura, costos y proyectos de conexión en zonas apartadas.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Asamblea de Antioquia cita debate sobre infraestructura rural',
  'asamblea-antioquia-debate-infraestructura-rural',
  'Pieza de ejemplo sobre el control político a los proyectos de vías terciarias en las subregiones.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de ejemplo sobre el control político a los proyectos de vías terciarias en las subregiones. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'politica'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '23 hours',
  '/demo/portada-05.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Pieza de ejemplo sobre el control político a los proyectos de vías terciarias en las subregiones.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Cómo se prepara el Eje Cafetero para la temporada alta de turismo',
  'eje-cafetero-temporada-alta-turismo',
  'Pieza de ejemplo sobre ocupación hotelera, rutas del café y capacidad de los municipios.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de ejemplo sobre ocupación hotelera, rutas del café y capacidad de los municipios. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'regiones'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '25 hours',
  '/demo/portada-11.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Pieza de ejemplo sobre ocupación hotelera, rutas del café y capacidad de los municipios.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Música paisa: los sonidos que están saliendo de los estudios locales',
  'musica-paisa-sonidos-estudios-locales',
  'Noticia de demostración sobre la escena musical independiente y su circulación en plataformas.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de demostración sobre la escena musical independiente y su circulación en plataformas. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'entretenimiento'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '27 hours',
  '/demo/portada-19.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', true, 'Noticia de demostración sobre la escena musical independiente y su circulación en plataformas.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'El precio interno del café y su efecto en las fincas del suroeste',
  'precio-interno-cafe-fincas-suroeste',
  'Noticia de demostración sobre la cadena cafetera: productores, costos de recolección y expectativas de cosecha.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de demostración sobre la cadena cafetera: productores, costos de recolección y expectativas de cosecha. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'economia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '29 hours',
  '/demo/portada-07.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Noticia de demostración sobre la cadena cafetera: productores, costos de recolección y expectativas de cosecha.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Elecciones en la región: qué están mirando los analistas',
  'elecciones-region-que-miran-analistas',
  'Ejemplo de cobertura internacional con contexto para lectores colombianos.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Ejemplo de cobertura internacional con contexto para lectores colombianos. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'internacional'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '31 hours',
  '/demo/portada-15.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Ejemplo de cobertura internacional con contexto para lectores colombianos.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Urabá: obras, puerto y las preguntas que deja el crecimiento',
  'uraba-obras-puerto-preguntas-crecimiento',
  'Demostración de cobertura subregional: desarrollo portuario, empleo y tensiones por el uso del suelo.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Demostración de cobertura subregional: desarrollo portuario, empleo y tensiones por el uso del suelo. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'regiones'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '33 hours',
  '/demo/portada-12.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Demostración de cobertura subregional: desarrollo portuario, empleo y tensiones por el uso del suelo.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Del Alto de Minas al podio: el ciclismo que se forma en Antioquia',
  'alto-de-minas-podio-ciclismo-antioquia',
  'Pieza de demostración sobre semilleros, escuelas de ruta y apoyo a jóvenes corredores.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de demostración sobre semilleros, escuelas de ruta y apoyo a jóvenes corredores. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'deportes'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '35 hours',
  '/demo/portada-17.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Pieza de demostración sobre semilleros, escuelas de ruta y apoyo a jóvenes corredores.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Emprendimientos paisas que buscan abrirse campo fuera del país',
  'emprendimientos-paisas-abrirse-campo-fuera-pais',
  'Pieza de ejemplo sobre internacionalización, ruedas de negocio y acompañamiento a pymes.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Pieza de ejemplo sobre internacionalización, ruedas de negocio y acompañamiento a pymes. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'economia'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '37 hours',
  '/demo/portada-08.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Pieza de ejemplo sobre internacionalización, ruedas de negocio y acompañamiento a pymes.'
) on conflict (slug) do nothing;

insert into public.articles (title, slug, dek, body, category_id, author_name, status, published_at,
  cover_url, cover_alt, cover_credit, is_demo, is_breaking, video_url, video_vertical, seo_description) values (
  'Oriente antioqueño revisa su plan de ordenamiento del agua',
  'oriente-antioqueno-plan-ordenamiento-agua',
  'Noticia de ejemplo sobre embalses, acueductos veredales y protección de nacimientos.',
  '<p><em>Esta es una noticia de demostración creada para probar el diseño y el funcionamiento del portal. No describe hechos reales, no cita fuentes reales y no debe tomarse como información periodística.</em></p><p>Noticia de ejemplo sobre embalses, acueductos veredales y protección de nacimientos. El texto que sigue ocupa el lugar que tendría la redacción real, con la misma extensión y la misma estructura, para que el equipo vea cómo se comporta la maquetación con una nota de tamaño medio.</p><h2>Qué iría en esta parte</h2><p>Aquí se desarrollarían los hechos verificados: qué ocurrió, dónde, cuándo y quiénes intervienen. En una pieza real, cada afirmación se respalda con una fuente identificada o con un documento público, y se enlaza al original cuando está disponible.</p><p>El segundo bloque suele recoger las versiones de las partes implicadas. La política editorial de Mundo Paisa exige buscar la réplica antes de publicar una información desfavorable, y dejar constancia cuando no se obtuvo respuesta.</p><h2>El contexto</h2><p>El cierre aporta contexto: antecedentes, cifras comparables y lo que queda pendiente de confirmar. Separar lo confirmado de lo que está en investigación es parte del método de trabajo de la redacción.</p><p>Para reemplazar esta pieza, entra al panel en <strong>/admin</strong>, abre la noticia y edítala, o elimínala desde el listado cuando el portal ya tenga contenido propio.</p>',
  (select id from public.categories where slug = 'regiones'),
  'Equipo Editorial Mundo Paisa', 'published', now() - interval '39 hours',
  '/demo/portada-13.webp', 'Ilustración de demostración con la paleta de Mundo Paisa', 'Ilustración propia · contenido de demostración',
  true, false, null, false, 'Noticia de ejemplo sobre embalses, acueductos veredales y protección de nacimientos.'
) on conflict (slug) do nothing;

-- Carrusel: las cinco más recientes
update public.featured_slots f set article_id = a.id, updated_at = now()
  from (select id, row_number() over (order by published_at desc) as pos
          from public.articles where is_demo and status = 'published') a
 where a.pos = f.position and a.pos <= 5;

-- Barra de última hora con las cinco más recientes
insert into public.breaking_items (text, article_id, position, is_active)
select 'DEMO · ' || left(title, 90), id, row_number() over (order by published_at desc) - 1, true
  from public.articles where is_demo and status = 'published'
 order by published_at desc limit 5;
