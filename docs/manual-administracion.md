# Manual de administración · Mundo Paisa

Guía de uso diario del panel. No requiere conocimientos técnicos.

**Dirección del panel:** `https://tudominio.co/admin`

---

## 1. Entrar

1. Abre `/admin`.
2. Escribe tu correo y contraseña.
3. Si no tienes cuenta, pídesela al administrador del medio.

Si olvidaste la contraseña, el administrador la restablece desde Supabase →
**Authentication** → **Users** → los tres puntos → *Send password recovery*.

---

## 2. Los tres roles

| Rol | Qué puede hacer |
|---|---|
| **Administrador** | Todo: usuarios, ajustes del sitio, tokens de API y borrado definitivo |
| **Editor** | Revisa, edita, aprueba y publica. Administra portada, categorías, publicidad y páginas |
| **Redactor** | Crea y edita **sus propios** borradores y los envía a revisión. No publica |

---

## 3. La rutina de cada día

### 3.1 Abrir el resumen

En `/admin` ves de un vistazo: publicadas hoy, pendientes de revisión, programadas,
borradores, mensajes sin leer y lo más leído en 24 horas.

### 3.2 Publicar una noticia

1. **Crear noticia** (botón verde arriba a la derecha).
2. Pestaña **Contenido**:
   - **Titular**: claro y directo. Lo ideal son 60–90 caracteres.
   - **Entradilla**: una o dos frases que amplíen el titular.
   - **Cuerpo**: escribe en el editor. La barra superior pone negritas, intertítulos (H2),
     listas, citas, enlaces e imágenes.
3. Pestaña **Multimedia**:
   - Sube la **imagen destacada** (16:9, mínimo 1200 px de ancho).
   - Rellena el **texto alternativo** (accesibilidad y SEO) y el **crédito de la foto**.
   - Si hay video, pega el enlace de YouTube, TikTok, Instagram o Facebook. Marca
     *Formato vertical 9:16* si quieres que salga en la sección Videos.
4. Pestaña **SEO y fuentes**:
   - Revisa la **URL**. Se genera sola a partir del titular; cámbiala solo antes de publicar.
   - Metatítulo y metadescripción son opcionales: si los dejas vacíos se usan el titular y la entradilla.
   - Pega el **enlace a la fuente original** si la noticia parte de otro medio o de un comunicado.
   - La **vista previa de Google** te muestra cómo se verá en los resultados.
5. Columna derecha: elige **sección**, **etiquetas** (separadas por comas) y **firma**.
6. Marca **Última hora** si debe aparecer en la franja roja.
7. **Publicar ahora**.

> Antes de publicar algo que no está listo, usa **Previsualizar**: abre la noticia tal como
> se verá, sin que nadie más pueda verla.

### 3.3 Programar una publicación

En la columna derecha cambia el estado a **Programada**, pon fecha y hora (hora de Colombia)
y guarda. El sistema la publica solo, cada 10 minutos revisa si hay alguna vencida.
También puedes forzarlo con el botón **Publicar las que ya vencieron** del resumen.

### 3.4 Corregir una noticia ya publicada

1. Ábrela desde **Noticias**.
2. Corrige el dato.
3. En *SEO y fuentes* → **Nota de corrección**, explica qué se corrigió.
4. Guarda. La nota aparece al pie de la noticia, a la vista del lector.

No borres una noticia para ocultar un error: es lo que dice nuestra política de correcciones.

### 3.5 Despublicar o eliminar

- **Despublicar**: la saca del portal y la deja como borrador. Reversible.
- **Papelera**: la retira del portal pero la conserva. Reversible desde
  *Noticias → Papelera → Restaurar*.
- **Eliminar definitivamente**: solo el administrador, y no tiene vuelta atrás.

---

## 4. La portada

### 4.1 Carrusel principal

**Panel → Carrusel principal.**

- A la derecha están todas las noticias publicadas: pulsa **Añadir**.
- A la izquierda, arrastra con el icono `⠿` para cambiar el orden. La posición 1 abre la portada.
- Pulsa **Guardar orden**.
- Si dejas menos de cinco, los huecos se rellenan solos con lo más reciente, sin repetir.

### 4.2 Barra de última hora

**Panel → Última hora.** Escribe el texto, enlázalo a una noticia del portal o a una
dirección externa, y opcionalmente ponle fecha de caducidad. Si no hay titulares activos,
la franja no aparece.

### 4.3 Bloques del home

**Panel → Bloques del home.** Arrastra para reordenar las secciones de la portada,
desactiva las que no quieras y, en los bloques de sección, elige qué categoría alimenta
cada uno y cuántas noticias muestra.

### 4.4 Categorías

**Panel → Categorías.** Crea, edita y ordena las secciones del menú. El número de **orden**
decide la posición. Al eliminar una categoría, el sistema **pregunta a dónde pasan sus
noticias**: ninguna se pierde.

---

## 5. Crear noticia desde un enlace (IA)

**Panel → Crear desde un enlace.**

1. Pega la URL de una noticia, comunicado o publicación. Si la página bloquea el acceso,
   usa la pestaña **Pegar el texto**.
2. Pulsa **Generar borrador** (tarda entre 15 y 40 segundos).
3. El sistema crea un **borrador** con titular, entradilla, cuerpo redactado de nuevo,
   sección, etiquetas, URL y metadatos.
4. Lee las dos listas que aparecen:
   - **Hechos que respalda la fuente**: lo que el material confirma.
   - **Verifica antes de publicar**: lo que falta comprobar. Compruébalo.
5. Abre el borrador, revísalo, añade la foto y publica.

**Lo que la herramienta no hace:** no publica sola, no inventa cifras ni declaraciones, no
copia párrafos del original y no descarga fotos de otros medios. Si encuentra una imagen en
la fuente, te muestra la dirección pero **no la usa**: decides tú, y solo si hay autorización.

Si ya existe una noticia creada desde esa misma fuente, el sistema avisa antes de duplicar.

---

## 6. Imágenes y videos

**Panel → Imágenes y videos.** Sube archivos (hasta 25 MB), copia la dirección de cualquiera
para usarla en una noticia, un anuncio o una página.

Sube únicamente material propio o con autorización de uso. El crédito de la foto es
obligatorio en la ficha de cada noticia.

---

## 7. Publicidad

**Panel → Publicidad.** Crea una campaña, elige el espacio, sube la imagen o pega el código
de AdSense, pon el enlace de destino y las fechas de inicio y fin.

Espacios disponibles y medidas recomendadas:

| Espacio | Medida |
|---|---|
| Banner superior | 970×90 o 728×90 |
| Debajo del carrusel | 970×250 |
| Lateral superior | 300×250 |
| Lateral fijo | 300×600 |
| Entre bloques (1 y 2) | 970×250 |
| Dentro del artículo | 640×360 |
| Pie del artículo | 640×360 |
| Pie de página | 970×90 |

**Un espacio sin campaña vigente no se muestra**: no queda ningún recuadro vacío en la página.

Para contenido patrocinado, marca la casilla *Contenido patrocinado* en la noticia: queda
identificado a la vista del lector.

---

## 8. Buzón

**Panel → Buzón.** Llegan aquí los mensajes de *Contacto*, *Envíanos una noticia* y
*Pauta con nosotros*. Márcalos como leídos y responde por correo desde el mismo botón.

---

## 9. Páginas del medio

**Panel → Páginas del medio.** Quiénes somos, equipo, política editorial, correcciones,
privacidad, tratamiento de datos y términos. Acepta HTML sencillo: `<p>`, `<h2>`, `<ul>`,
`<li>`, `<strong>`, `<a>`.

> Los textos legales vienen redactados como base. **Revísalos con tu asesor legal** antes de
> darlos por definitivos, sobre todo privacidad y tratamiento de datos.

---

## 10. Usuarios

**Panel → Usuarios** (solo administrador). Cambia nombres, roles y activa o desactiva
cuentas. Las cuentas nuevas se crean en Supabase; en esa pantalla están los tres pasos.

No puedes cambiar tu propio rol ni desactivarte: es a propósito, para no quedarte fuera.

---

## 11. Ajustes del sitio

**Panel → Ajustes del sitio** (solo administrador):

- Nombre, lema y descripción del medio
- Correo de contacto y WhatsApp
- Enlaces a redes sociales (el que dejes vacío no aparece en el portal)
- **Google Tag Manager** y **Google Analytics 4**: pega el identificador y empieza a medir.
  Si pones GTM, gestiona el GA4 desde allí.
- **Google AdSense**: identificador de cliente
- Etiqueta «Demo» del contenido de ejemplo

---

## 12. Quitar el contenido de demostración

El portal se entrega con 20 noticias de ejemplo, marcadas con la etiqueta **DEMO** y con un
aviso dentro de cada una. Cuando empieces a publicar contenido real:

1. **Panel → Noticias**.
2. Selecciona las que digan *demo* y envíalas a la papelera.
3. Cuando ya no queden, desactiva la etiqueta en **Ajustes del sitio**.

Las imágenes de ejemplo están en `/public/demo/`: son ilustraciones propias, puedes borrarlas
del repositorio cuando ya no las uses.

---

## 13. Dudas rápidas

**La noticia no aparece en el portal.**
Comprueba que el estado sea *Publicada* y que la fecha de publicación no esté en el futuro.
La portada se actualiza cada minuto.

**Cambié algo y no se ve.**
Recarga con `Ctrl+Shift+R`. Las páginas se refrescan solas entre 1 y 10 minutos según la sección.

**Subí una imagen y sale cortada.**
Las portadas se recortan a 16:9. Sube imágenes con el motivo centrado.

**Quiero cambiar el orden del menú.**
Panel → Categorías → campo *Orden* de cada una.

**La barra de última hora no se ve.**
No hay titulares activos, o todos caducaron.
