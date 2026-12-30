# Despliegue en Vercel · estado y pasos

## Dónde se detuvo

El proyecto no se pudo crear por API. Causa concreta:

| | |
|---|---|
| Repositorio | `ridagonz/mundopaisa` |
| Cuenta de GitHub conectada a tu Vercel | `danigonz29-ux` |
| Equipo de Vercel | *Rigo's projects* (`rigos-projects-0d738453`), plan Hobby |

Vercel solo ve los repositorios de `danigonz29-ux`. Como el portal está en `ridagonz`, la
API responde `repo_no_access`. No es un error del proyecto: falta autorizar esa cuenta.

---

## Paso que tienes que dar tú (2 minutos)

1. Abre **https://github.com/apps/vercel/installations/new**
2. Elige la cuenta **`ridagonz`**.
3. En *Repository access*, marca **Only select repositories** → selecciona **`mundopaisa`**.
   (Si prefieres, *All repositories* también sirve.)
4. **Install**.

Con eso, Vercel ya ve el repositorio y el resto se puede hacer por API.

> **Alternativa:** si prefieres tener todo bajo `danigonz29-ux`, transfiere el repositorio
> desde *Settings → General → Transfer ownership* en GitHub. Entonces no hace falta instalar nada.

---

## Lo que se hace después (automático)

1. Crear el proyecto `mundopaisa` vinculado al repositorio.
2. Cargar las variables de entorno.
3. Primer despliegue de producción desde la rama `claude/magical-edison-kmqe1o`,
   que GitHub ya tiene como rama principal.

---

## Variables de entorno

### Listas para cargar

```
NEXT_PUBLIC_SUPABASE_URL=https://ijoyjkheyvjjcclfwgpq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clave anon del proyecto, Supabase → Settings → API>
NEXT_PUBLIC_SITE_URL=https://mundopaisa.vercel.app
```

`NEXT_PUBLIC_SITE_URL` se cambia por tu dominio propio cuando lo conectes
(ver `conectar-dominio.md`).

### Las que debes aportar tú

| Variable | Dónde se obtiene | Si falta |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` | `/api/v1/*` responde 503 con el motivo. El portal funciona igual. |
| `ANTHROPIC_API_KEY` *(o `OPENAI_API_KEY` con `IA_PROVEEDOR=openai`)* | Consola del proveedor | El importador por IA muestra qué falta. El resto funciona igual. |
| `CRON_SECRET` | Inventa una cadena aleatoria larga | La tarea de publicación programada queda sin protección extra. |
| `N8N_WEBHOOK_URL` | URL del webhook de tu n8n | No se envía el aviso al publicar. |

**La `service_role` es secreta.** No la pegues en el chat ni en un archivo del repositorio:
va solo en Vercel → Settings → Environment Variables.

---

## Dos apuntes antes de publicar

1. **El repositorio es público.** GitHub lo creó así. El código no contiene claves
   (`.env.local` está excluido), pero un portal de prensa suele tener su código en privado.
   Se cambia en GitHub → *Settings → General → Change visibility*.

2. **El plan de Vercel es Hobby.** Sus condiciones reservan ese plan para proyectos no
   comerciales. Un medio con publicidad es uso comercial: corresponde **Pro** (USD 20/mes).
   Para probar sirve; antes de monetizar, conviene subirlo.
