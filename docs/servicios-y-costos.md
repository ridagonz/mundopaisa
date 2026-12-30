# Servicios externos y costos

Qué servicios usa el portal, para qué, y qué cuesta cada uno.
Precios de referencia a diciembre de 2026; confírmalos en cada proveedor antes de contratar.

---

## 1. Imprescindibles

### Supabase · base de datos, usuarios y archivos

| Plan | Precio | Qué incluye | Cuándo te sirve |
|---|---|---|---|
| **Free** | USD 0 | 500 MB de base, 1 GB de archivos, 5 GB de tráfico, 50.000 usuarios activos | Arranque y primeros meses |
| **Pro** | USD 25/mes | 8 GB de base, 100 GB de archivos, 250 GB de tráfico, copias diarias con 7 días de retención | Cuando publiques a diario y acumules fotos |

**Cuándo tendrás que subir a Pro:** el plan gratuito **pausa el proyecto tras una semana sin
actividad** y no hace copias de seguridad automáticas. Para un medio en producción, Pro es lo
mínimo razonable. El espacio de archivos (1 GB) se llena con unas 800–1.000 fotos de portada
optimizadas.

### Vercel · alojamiento del portal

| Plan | Precio | Qué incluye |
|---|---|---|
| **Hobby** | USD 0 | 100 GB de tráfico, SSL, dominio propio. **Solo uso personal, no comercial** |
| **Pro** | USD 20/mes por miembro | 1 TB de tráfico, analítica, protección ante picos |

**Importante:** los términos de Vercel reservan el plan Hobby para proyectos no comerciales.
Un medio con publicidad es uso comercial: corresponde **Pro**.

### Dominio

Ya lo tienes. Renovación anual típica: **USD 10–35/año** según la extensión
(`.co` suele estar entre USD 25 y 35).

---

## 2. Según lo que actives

### Inteligencia artificial · «Crear noticia desde un enlace»

Se paga por uso, no hay cuota fija. Cada borrador consume entre 4.000 y 12.000 tokens
(entrada + salida).

| Proveedor | Modelo de referencia | Costo aproximado por borrador |
|---|---|---|
| Anthropic | Claude Sonnet | USD 0,02 – 0,06 |
| OpenAI | GPT-4.1 | USD 0,02 – 0,08 |

**Estimación real:** 10 borradores al día ≈ **USD 6–18 al mes**.

Configúralo con `IA_PROVEEDOR` y la clave correspondiente. Sin clave, la función queda
desactivada y el panel lo dice claramente; el resto del portal funciona igual.

### n8n · automatizaciones

| Opción | Precio |
|---|---|
| Autoalojado (Docker en un VPS) | USD 0 de licencia + USD 5–12/mes del servidor |
| n8n Cloud Starter | desde EUR 20/mes |

El portal ya expone la API y el webhook. Lo que pongas encima (Telegram, RSS, Sheets)
no tiene costo adicional por nuestra parte.

### Google Analytics 4, Tag Manager y Search Console

**Gratuitos.** Se configuran desde el panel, en Ajustes del sitio.

### Google AdSense

**Gratuito.** Google retiene su comisión de los ingresos. Requiere aprobación: suelen pedir
contenido original suficiente, páginas institucionales y política de privacidad publicada
— todo eso ya está en el portal.

---

## 3. Resumen de escenarios

### Arranque (primeras semanas, sin publicidad)

| Servicio | Costo |
|---|---|
| Supabase Free | USD 0 |
| Vercel Hobby | USD 0 |
| Dominio | ~USD 2,5/mes prorrateado |
| **Total** | **≈ USD 3/mes** |

Limitaciones: sin copias de seguridad, el proyecto se pausa si hay una semana sin actividad
y el plan Hobby no cubre uso comercial.

### Operación normal (publicación diaria, con publicidad)

| Servicio | Costo |
|---|---|
| Supabase Pro | USD 25/mes |
| Vercel Pro | USD 20/mes |
| IA (≈10 borradores/día) | USD 6–18/mes |
| n8n autoalojado | USD 5–12/mes |
| Dominio | ~USD 2,5/mes |
| **Total** | **≈ USD 59–78/mes** |

### Crecimiento (alto tráfico)

Añade al escenario anterior el excedente de tráfico de Vercel (USD 0,15 por GB sobre 1 TB) y
el almacenamiento extra de Supabase (USD 0,021 por GB al mes). Con 1 millón de páginas vistas
mensuales, lo habitual es quedarse dentro del TB incluido.

---

## 4. Cómo gastar menos

- **Comprime las fotos antes de subirlas.** Una portada no debería pesar más de 200 KB.
  El portal ya las sirve en AVIF y WebP, pero el original ocupa espacio en Supabase.
- **Usa la IA para comunicados largos**, no para notas de tres párrafos que escribes más rápido a mano.
- **Borra el contenido de demostración** cuando ya no lo necesites.
- **Revisa el buzón** y archiva: los mensajes también ocupan base de datos.
- Si el volumen de fotos crece mucho, considera **Cloudflare R2** (sin cargo por salida de datos)
  en lugar del almacenamiento de Supabase.

---

## 5. Lo que no tiene costo

- El código del portal: es tuyo, está en el repositorio.
- Sitemaps, RSS, datos estructurados y optimización SEO: incluidos.
- Certificado SSL: lo emite y renueva Vercel.
- Los espacios publicitarios: el sistema de banners propio no cobra comisión.
