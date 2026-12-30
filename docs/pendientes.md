# Lo que falta configurar

Estado real del proyecto a la entrega. Nada de lo que aparece aquí está simulado: si una
función necesita una credencial que todavía no existe, el sistema lo dice en pantalla en
lugar de aparentar que funciona.

---

## 1. Funciona ya, sin tocar nada

| Función | Estado |
|---|---|
| Portada completa con carrusel, bloques y columna de últimas | Operativo |
| Páginas de noticia, categoría, etiqueta, buscador y videos | Operativo |
| Páginas institucionales (10, con texto redactado) | Operativo |
| Panel `/admin` con sus 15 pantallas | Operativo |
| Crear, editar, publicar, despublicar, archivar y recuperar noticias | Verificado de extremo a extremo |
| Programación de publicaciones | Operativo (cron cada 10 min en Vercel) |
| Carrusel con arrastrar y soltar | Operativo |
| Barra de última hora | Operativo |
| Subida de imágenes y videos a Supabase Storage | Operativo |
| Roles: administrador, editor y redactor | Operativo, con RLS en base de datos |
| Historial de cambios por noticia | Operativo |
| Buzón de contacto, envío de noticias y pauta | Operativo |
| Espacios publicitarios administrables | Operativo (ocultos sin campaña) |
| Sitemap, sitemap de noticias, RSS, robots, JSON-LD, Open Graph | Operativo |
| Contenido de demostración: 20 noticias marcadas | Cargado |

---

## 2. Necesita una credencial tuya

### 2.1 Tu usuario administrador — **obligatorio**

Todavía no hay ninguna cuenta creada. Sin esto no puedes entrar al panel.

1. Supabase → proyecto `mundopaisa` → **Authentication** → **Users** → *Add user*
2. Tu correo y una contraseña; marca **Auto Confirm User**
3. Supabase → **SQL Editor**:

```sql
update public.profiles set role = 'admin' where email = 'TU-CORREO';
```

4. Entra en `/admin`.

### 2.2 `SUPABASE_SERVICE_ROLE_KEY` — para la API de n8n

Sin ella, todo `/api/v1/*` responde `503` con el motivo. El resto del portal funciona igual.

- Supabase → **Project Settings** → **API** → clave `service_role`
- Vercel → **Settings** → **Environment Variables** → añadir → volver a desplegar

**Es una clave secreta: nunca la pongas en un archivo del repositorio ni la compartas.**

### 2.3 Clave de IA — para «Crear noticia desde un enlace»

Sin ella, la pantalla del importador explica qué falta y el resto del panel sigue igual.

- `IA_PROVEEDOR` = `anthropic` (por defecto) u `openai`
- `ANTHROPIC_API_KEY` o `OPENAI_API_KEY` según el caso
- Opcional: `IA_MODELO` para fijar un modelo concreto

### 2.4 `NEXT_PUBLIC_SITE_URL` — al conectar el dominio

Mientras no se defina, las URL canónicas, el sitemap y las imágenes para compartir apuntan
al dominio de Vercel. Ver `docs/conectar-dominio.md`.

---

## 3. Se configura desde el panel, sin código

En **Panel → Ajustes del sitio**:

- **Google Analytics 4**: pega el `G-XXXXXXXXXX`
- **Google Tag Manager**: pega el `GTM-XXXXXXX` (si lo usas, gestiona el GA4 desde allí)
- **Google AdSense**: pega el `ca-pub-…` y crea las campañas en *Publicidad*
- Redes sociales, correo de contacto y WhatsApp

Mientras no haya identificador, el script correspondiente **no se carga**: no hay peticiones
de medición ni anuncios vacíos.

---

## 4. Depende de terceros

| Función | Qué hace falta |
|---|---|
| **Google News** | Solicitud en Publisher Center. El sitio ya cumple los requisitos técnicos (sitemap de noticias, políticas publicadas, URLs limpias). La aprobación la decide Google. |
| **Google Discover** | No se solicita: Google lo decide según la calidad del contenido y los Core Web Vitals. La base técnica está lista. |
| **AdSense** | Aprobación de Google. Suele exigir contenido original suficiente y política de privacidad publicada: ambas cosas están. |
| **API oficial de Meta** (publicar en Facebook/Instagram) | App de Meta aprobada con los permisos de publicación. Se conecta desde n8n. |
| **API oficial de TikTok** | Registro en TikTok for Developers y aprobación del permiso de publicación. |
| **Incrustaciones de Instagram, Facebook y TikTok** | Ya funcionan con los reproductores públicos. Las cuentas privadas o publicaciones restringidas no se pueden incrustar. |

---

## 5. Decisiones que tomé y conviene que revises

1. **El menú.** El encargo pedía una sección «Bogotá». Para un medio de Antioquia y el Eje
   Cafetero no tiene sentido, así que la reemplacé por **Medellín** y añadí **Antioquia**.
   Las once secciones son editables desde *Panel → Categorías*.

2. **El nombre del medio.** El encargo mencionaba en dos puntos «Caribe Sin Cuentos» y
   «Noticias Sin Cuentos», que vienen de otro proyecto. Todo el portal dice **Mundo Paisa**
   y la firma por defecto es *Equipo Editorial Mundo Paisa*, editable en Ajustes.

3. **Las fotos de demostración.** No usé fotografías de bancos ni de otros medios. Las 24
   imágenes de `/public/demo/` son ilustraciones generadas con la paleta del logo:
   son tuyas y no tienen problemas de derechos. Sustitúyelas por fotos reales al publicar.

4. **Las redes sociales.** No pude analizar los perfiles de Instagram, Facebook y TikTok:
   el entorno donde se desarrolló no tiene acceso a esas plataformas. La identidad visual se
   construyó a partir del logotipo que enviaste, extrayendo la paleta del archivo original
   (verde `#0B3021`, dorado `#C89F4B`, verde cafetal `#446D39`).

5. **Los textos legales.** Privacidad, tratamiento de datos y términos están redactados
   conforme a la Ley 1581 de 2012, pero **deben revisarse con un asesor legal** antes de
   darse por definitivos. Cada uno lleva una nota recordándolo.

6. **El contenido de demostración.** Las 20 noticias llevan la etiqueta DEMO en la portada y
   un aviso dentro del artículo. No describen hechos reales. Bórralas cuando empieces a
   publicar.
