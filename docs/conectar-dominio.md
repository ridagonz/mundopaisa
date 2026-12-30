# Conectar tu dominio · paso a paso

Guía para apuntar tu dominio al portal **sin tocar el correo electrónico** que ya tengas
funcionando.

> **Lo más importante:** nunca borres ni modifiques los registros **MX**, ni los **TXT** de
> SPF, DKIM o DMARC. Son los que hacen que tu correo funcione. Solo vas a tocar registros
> **A** y **CNAME**.

---

## 1. Antes de empezar

Anota:

- El dominio exacto que compraste (ejemplo: `mundopaisa.co`).
- Dónde lo compraste (GoDaddy, Namecheap, Hostinger, Cloudflare, etc.): ahí está el panel DNS.
- Si ya tienes correo con ese dominio (Google Workspace, Zoho, el del hosting…).

**Decide cuál será la versión principal.** Recomendación: **sin `www`**
(`https://mundopaisa.co`). La otra versión redirige automáticamente a esta, para no dividir
la autoridad SEO.

---

## 2. Añadir el dominio en Vercel

1. Entra en [vercel.com](https://vercel.com) → tu proyecto **mundopaisa**.
2. **Settings** → **Domains**.
3. Escribe tu dominio sin `www` (`mundopaisa.co`) y pulsa **Add**.
4. Repite con `www.mundopaisa.co`.
5. Vercel marcará uno como principal y el otro como redirección. Deja como principal el que
   elegiste en el paso anterior.

Vercel te mostrará los valores exactos que debes crear en tu DNS. **Usa siempre los que te
muestre Vercel**: los de abajo son los habituales, pero manda la pantalla de Vercel.

---

## 3. Crear los registros en tu proveedor de dominio

Entra al panel DNS de donde compraste el dominio y añade:

| Tipo | Nombre / Host | Valor | TTL |
|---|---|---|---|
| `A` | `@` | `76.76.21.21` | 3600 (o automático) |
| `CNAME` | `www` | `cname.vercel-dns.com` | 3600 (o automático) |

Notas según el proveedor:

- **`@`** significa el dominio raíz. Algunos paneles piden dejarlo vacío o escribir el dominio completo.
- Si ya existe un registro `A` para `@` apuntando a otro sitio (por ejemplo, un hosting
  antiguo), **edítalo** con el nuevo valor en vez de crear uno nuevo.
- Si ya existe un `CNAME` para `www`, edítalo igual.
- Si tu proveedor no admite `CNAME` en la raíz, usa el registro `A`, que es lo que indica la tabla.

### Si usas Cloudflare

Crea los mismos registros y pon la nube en **gris (DNS only)**, no naranja. Con el proxy
naranja activo, el certificado de Vercel puede quedar en bucle.

---

## 4. Lo que NO debes tocar

Deja exactamente como están:

| Tipo | Para qué sirve |
|---|---|
| `MX` | Entrega del correo. Si los borras, dejas de recibir correos. |
| `TXT` con `v=spf1…` | SPF: autoriza quién envía correo en tu nombre |
| `TXT` o `CNAME` con `dkim` / `_domainkey` | Firma de tus correos |
| `TXT` en `_dmarc` | Política antisuplantación |
| `CNAME` de `mail`, `imap`, `smtp`, `autodiscover` | Acceso al correo |

Si tu proveedor ofrece «cambiar los nameservers a Vercel», **no lo hagas** si tienes correo
en ese dominio: moverías toda la zona DNS y perderías los registros de correo. Con los dos
registros de la tabla anterior es suficiente.

---

## 5. Esperar la propagación

Los cambios tardan entre 10 minutos y 48 horas (lo normal: menos de una hora).

Para comprobarlo:

```bash
dig +short mundopaisa.co
dig +short www.mundopaisa.co
```

O en [dnschecker.org](https://dnschecker.org).

En Vercel, **Settings → Domains** mostrará ✅ *Valid Configuration* cuando esté listo.

---

## 6. Certificado SSL

Vercel emite el certificado (Let's Encrypt) automáticamente en cuanto el DNS apunta bien,
y lo renueva solo. No hay que hacer nada.

Si tras una hora sigue en *Pending*, pulsa **Refresh** en la pantalla de dominios. Si usas
Cloudflare, revisa que la nube esté en gris.

---

## 7. Después de conectar el dominio

### 7.1 Actualizar la URL del sitio

En Vercel → **Settings** → **Environment Variables**, cambia:

```
NEXT_PUBLIC_SITE_URL = https://mundopaisa.co
```

Sin barra al final. Luego **Deployments** → último despliegue → **Redeploy**.

Esto es necesario para que las URL canónicas, el sitemap, el RSS y las imágenes de
Open Graph apunten a tu dominio y no al de Vercel.

### 7.2 Google Search Console

1. Entra en [search.google.com/search-console](https://search.google.com/search-console).
2. Añade la propiedad **Prefijo de URL**: `https://mundopaisa.co`.
3. Verifica con la **etiqueta HTML**: copia solo el valor `content="..."` y ponlo en la
   variable `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` en Vercel. Vuelve a desplegar y verifica.
4. Envía los dos sitemaps:
   - `https://mundopaisa.co/sitemap.xml`
   - `https://mundopaisa.co/news-sitemap.xml`

### 7.3 Google News

Con el dominio propio, el sitemap de noticias y las páginas institucionales publicadas, el
sitio cumple los requisitos técnicos para solicitar la inclusión en **Google News** desde
[Publisher Center](https://publishercenter.google.com). La aprobación la decide Google y
suele pedir un histórico de publicación constante.

---

## 8. Si algo sale mal

| Síntoma | Causa habitual | Solución |
|---|---|---|
| «Invalid Configuration» en Vercel | El registro A o CNAME no coincide | Compara letra por letra con lo que muestra Vercel |
| El sitio carga sin `www` pero no con `www` | Falta el CNAME de `www` | Créalo |
| Error de certificado | Proxy de Cloudflare activo | Pon la nube en gris |
| Dejó de llegar el correo | Se borraron los MX | Restaura los MX de tu proveedor de correo |
| Sale la web antigua | Caché del DNS | Espera o prueba en una ventana de incógnito |
