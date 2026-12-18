# Guía de habilitación: Sanity y Cloudflare

> Paso a paso para dejar funcionando el panel de contenido, el guardado de contactos y la publicación automática. No contiene secretos: el token y las URL se cargan solo en Cloudflare/Sanity. Los nombres exactos de los menús pueden variar un poco según la versión de cada consola.

**Orden recomendado:** 1 → 2 → 3 → 4 → 5 → 6. Los pasos de la sección «Al lanzar» ya se ejecutaron el 17/12/2026; se conservan como referencia para un reinicio o una migración.

> **Dos entornos (desde 16/12/2026).** Producción: rama `main`, Worker `arenait`, dataset `production`, `arenait.co`. Pruebas: rama `desarrollo`, Worker `arenait-dev`, dataset `development`, `dev.arenait.co` (con `noindex`, sin analítica y con avisos al buzón del desarrollador). Esta guía describe producción; lo propio del entorno de pruebas está en la sección «Entorno de pruebas» al final, y el paso a paso del Día D en `RUNBOOK-DIA-D.md`.

## 1. Sanity — permitir que el panel abra (CORS)

1. Entra a https://www.sanity.io/manage y abre el proyecto `xbayv7k2`.
2. **API → CORS origins → Add CORS origin.**
3. Origen: `https://dev.arenait.co` · marca **Allow credentials** · guarda.
4. (Para trabajar en local) agrega `http://localhost:4321` y `http://localhost:3333` con credenciales.
5. Al lanzar, repite con el dominio definitivo `https://arenait.co` (el sitio redirige `www` al dominio sin `www`).
6. Retiro pendiente a los 30 días del lanzamiento: el origen `https://arenait.vercel.app` ya no se usa.

**Prueba:** abre `https://dev.arenait.co/admin`, inicia sesión y confirma que ves el listado de tipos (Ajustes del sitio, Inicio, Servicios, Proyectos, Nosotros, Servicio, Proyecto, Testimonio, Contacto recibido, etc.). Si queda en blanco, revisa la consola del navegador: un error de CORS indica que falta este paso.

## 2. Sanity — crear el token de escritura

1. **API → Tokens → Add API token.**
2. Nombre: `arenait-prod-write` en producción (el anterior se reemplazó el 17/12/2026 por un 401 «Session not found») · permiso: **Editor** (el mínimo que puede crear documentos).
3. Copia el token **una sola vez** y guárdalo en un gestor de contraseñas. No lo pegues en chats, correos ni archivos del proyecto.
4. El entorno de pruebas usa un token aparte (`arenait-dev-write`), para poder revocar uno sin afectar al otro. Los tokens de carga de contenido (`seed-content`) se revocan al terminar.

## 3. Cloudflare — crear el sitio y cargar variables

El sitio se despliega como **Worker** de Cloudflare (páginas estáticas + `/api/leads`), no como Pages. Los nombres de los menús pueden variar; verifícalos en la documentación de Cloudflare.

1. **Workers & Pages → Create → Import a repository** → conecta `aalmonacid/arenait` (autoriza solo ese repositorio).
2. Configuración (después en **Settings → Builds**):
   - **Nombre del proyecto:** `arenait` (debe coincidir con `wrangler.jsonc`).
   - **Rama de producción:** `main`.
   - **Comando de compilación:** `npm run build`
   - **Comando de implementación:** `npx wrangler deploy --config dist/server/wrangler.json`
   - **Comando de versión (vista previa):** `npx wrangler versions upload --config dist/server/wrangler.json`
   - Los dos últimos necesitan `--config`: el adaptador genera la configuración final en `dist/server/`.
3. **Variables de compilación** (se leen al construir; **Settings → Builds → Variables y secretos**):

| Variable | Valor |
|---|---|
| `TURNSTILE_SITE_KEY` | Site Key de Turnstile (paso 7); es pública |
| `PUBLIC_SITE_URL`, `PUBLIC_ALLOW_INDEXING` | **solo al lanzar**: `https://arenait.co` y `true` |
| `PUBLIC_CF_ANALYTICS_TOKEN` | **solo producción y solo el día de la salida** (paso «Al lanzar», punto 5) |
| `PUBLIC_SANITY_DATASET` | no se define en producción (por defecto `production`); el entorno de pruebas usa `development` |

4. **Secretos del Worker** (se leen al ejecutar `/api/leads`; **Settings → Variables y secretos** del Worker, fuera de Builds, tipo *Secreto*):

| Secreto | Valor |
|---|---|
| `SANITY_API_WRITE_TOKEN` | token del paso 2 (permiso **Editor**) |
| `TURNSTILE_SECRET_KEY` | Secret Key de Turnstile (paso 7) |
| `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER` | ver paso 8 |
| `LEAD_NOTIFY_WEBHOOK_URL` | opcional (Slack/Teams) |

**Cuidado con el entorno.** Cloudflare separa *Producción* y *Vista previa*. Los secretos deben existir en **Producción**: si solo están en Vista previa, el formulario falla con «No se pudo guardar la solicitud». Cloudflare puede mostrar un aviso para copiar variables a `wrangler.jsonc`: no lo apliques (los secretos nunca van en el repositorio).

Cambiar una variable de **compilación** exige un build nuevo (**Retry build**); los **secretos** aplican al siguiente despliegue.

## 4. Publicación automática (Deploy Hook + webhook de Sanity)

1. En el Worker: **Settings → Builds → Enlaces de implementación → + Agregar.** Nombre `Contenido Sanity`, rama `main`. Copia la URL al crearlo (es un secreto: quien la tenga puede forzar compilaciones).
2. En Sanity: **API → Webhooks → Create webhook.**
   - Nombre: `Republicar sitio` · URL: la del enlace de implementación · Dataset: `production` (el entorno de pruebas tiene su propio webhook `Deploy dev`, con su enlace y dataset `development`)
   - Eventos: **Create, Update, Delete**
   - **Filtro:** `_type in ["service", "project", "siteSettings", "homePage", "servicesPage", "aboutPage", "projectsPage", "testimonial", "post", "privacyPolicy"]` — así los contactos (`lead`) no disparan un despliegue. `post` (artículos del blog) y `privacyPolicy` (versiones de la política de datos) se agregaron el 22/11/2026: si el webhook ya existía, edita el filtro.
   - Método: POST · habilitado.
3. Prueba: edita un servicio, pulsa **Publish** y confirma que arranca una compilación sobre `main` (1–2 minutos).

## 5. Cargar el contenido del sitio en el panel

Requiere haber desplegado el código con el modelo de contenido nuevo y tener a mano el token del paso 2. Node 22.18 o superior (el script lee el respaldo `src/lib/content/` directamente).

```powershell
cd C:\DATOS\ArenaIT
$env:SANITY_API_WRITE_TOKEN = "<pega aquí el token>"
npm run seed:content -- --dry-run            # revisa qué cargaría, sin escribir
npm run seed:content                         # carga ajustes, páginas, 13 servicios y proyectos
Remove-Item Env:SANITY_API_WRITE_TOKEN       # limpia el token de la sesión
```

- Si algún documento destino ya existe, el script **se detiene** para no pisar lo editado; con `--force` reemplaza solo los de igual ID. Con `--delete-legacy` borra además los 6 servicios del modelo anterior.
- Los casos pendientes de autorización **no están en el repositorio**: se cargan como borradores desde un archivo local ignorado (`scripts/seed/private/pending-projects.json`, que entrega Antonio). Para autorizar uno, abre el borrador en el Studio y pulsa **Publish**.
- **Importante:** el sitio usa el respaldo del código solo mientras el panel no tiene servicios (o proyectos) completos. En cuanto hay uno, usa únicamente los del panel; por eso se cargan todos juntos. Los servicios del modelo anterior se ignoran.

Pide a Andrés Arenas que se una al proyecto como **Editor** (Sanity → Members → Invite) para que administre su contenido.

## 6. Prueba de punta a punta

1. **Contactos:** envía un formulario real desde `/contacto` y comprueba que aparece como *Lead* en el panel. Revisa en Cloudflare (**Workers → Logs**) que `/api/leads` respondió `201`.
2. **Privacidad del lead (obligatoria):** sin iniciar sesión ni usar token, abre
   `https://xbayv7k2.api.sanity.io/v2024-01-01/data/query/production?query=count(*[_type=="lead"])`
   y confirma que **devuelve 0** (repite con `development`). `node scripts/verify-live.mjs <url> --prod` hace esta comprobación. Si lo devuelve, no publiques el formulario: hay que mover los leads a un dataset privado (avísame para ajustar el código).
3. Borra el lead de prueba desde el panel.
4. **Servicios:** en el panel edita un servicio de prueba (título, orden o destacado), pulsa **Publish** y espera a que Cloudflare redespliegue (1–2 minutos); verifica el cambio en el sitio. Crea uno nuevo y elimínalo para comprobar ambos casos.

## 7. Captcha del formulario (Cloudflare Turnstile)

Sin las claves el formulario funciona igual, pero sin captcha. Turnstile es gratuito y no muestra imágenes ni acertijos en la mayoría de los casos (verifica los valores vigentes en la documentación de Cloudflare).

1. Cloudflare → **Turnstile → Add widget.** Nombre `Arenait-PRD-Contacto` (modo Gestionado). Hostnames: `arenait.co` y `www.arenait.co`. El entorno de pruebas usa su propio widget `Arena IT dev` con `dev.arenait.co` y `localhost`. Modo **Managed**. Crea el widget.
2. Copia la **Site Key** (pública) y la **Secret Key** (secreta).
3. Cloudflare (paso 3): `TURNSTILE_SITE_KEY` como variable de **compilación** y `TURNSTILE_SECRET_KEY` como **secreto**.
4. **Redeploy.** La clave pública se imprime al construir el sitio, así que sin redespliegue no aparece el widget.
5. Prueba: en `/contacto` debe verse la verificación; envía un mensaje y confirma que llega. Si pones solo una de las dos variables, el formulario falla: ponlas juntas.

Para probar sin riesgo existen claves de prueba de Cloudflare (la clave de sitio `1x00000000000000000000AA` siempre aprueba), útiles solo en local.

## 8. Correo: copia al visitante y aviso al dueño (Resend)

Sin estas variables no se envía ningún correo; el formulario sigue guardando los contactos. Si el visitante marca «Enviarme una copia» y no hay correo configurado, la pantalla de éxito le avisa que no pudo enviarse.

1. Crea una cuenta en https://resend.com (revisa en su página los límites y precios vigentes del plan gratuito).
2. **Domains → Add Domain** con tu dominio (por ejemplo `arenait.co`) y agrega en Cloudflare los registros DNS que Resend indique. **Si ya usan correo en ese dominio, no reemplaces el registro SPF existente:** solo puede haber uno, se combina. Espera a que figure como verificado.
3. **API Keys → Create** con permiso solo de envío. Cópiala una vez.
4. Cloudflare → secretos del Worker (paso 3):
   - `RESEND_API_KEY` = la clave
   - `MAIL_FROM` = `Arena IT <contacto@arenait.co>` (el dominio debe ser el verificado; sin comillas, pues una carga mal formada hizo fallar el envío el 16/12/2026)
   - `MAIL_TO_OWNER` = en producción, el correo del responsable de Arena IT que atiende los contactos (un solo destinatario); en el Worker de pruebas, el del desarrollador. El aviso incluye la línea «Origen» con la página y los parámetros UTM del contacto
5. **Redeploy** y prueba enviando el formulario marcando la copia.

Qué recibe cada quien: **el dueño** recibe el detalle completo (nombre, empresa, correo, teléfono, servicio y mensaje) y puede **responder directamente al correo**, porque la respuesta va al visitante. **El visitante** (si lo pide) recibe una copia de lo que escribió, con una nota de «si no fuiste tú, ignóralo».

**Política de datos:** el captcha (Cloudflare) y el envío de correo (Resend) son terceros que tratan datos del visitante. Pide al área jurídica que revise si deben nombrarse en la Política de Tratamiento de Datos.

## 9. Límite de envíos (regla del WAF de Cloudflare)

El límite en memoria del código no es global en Cloudflare; la protección real es esta regla, en la **zona** `arenait.co`.

1. **Seguridad → WAF → Reglas de limitación de velocidad → Crear regla.**
2. Nombre `Limite formulario contacto`. Expresión:

```
(http.request.uri.path eq "/api/leads" and http.request.method eq "POST")
```

3. Característica: IP · 5 solicitudes · el periodo más largo que permita el plan gratuito (hoy 10 segundos) · acción **Bloquear**.
4. **Prueba** (no escribe datos): 10 POST seguidos con captcha inválido deben dar 400 las primeras 5 y luego **429** con `error code: 1015` (bloqueo de Cloudflare). Verificada el 13/11/2026.

El plan gratuito permite una sola regla y ventanas cortas; verifica los límites vigentes en el panel.

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| El formulario dice «No se pudo guardar la solicitud» | Mira **Observability → Logs** del Worker. `403 … permission "create" required`: el Worker no recibe `SANITY_API_WRITE_TOKEN` (secreto en el entorno equivocado, p. ej. solo en Vista previa) o el token no es **Editor**. `401 Unauthorized`: token revocado o mal copiado. |
| El captcha no se verifica en el servidor | `TURNSTILE_SECRET_KEY` no está en el Worker de **Producción**. Prueba: un captcha inválido debe responder 400, no 502. |
| El captcha no aparece | `TURNSTILE_SITE_KEY` debe estar como variable de **compilación** y hacerse un build nuevo; el dominio debe estar en los hostnames del widget. |
| El formulario dice «No se pudo guardar la solicitud» y el registro muestra `401 Unauthorized - Session not found` | El secreto `SANITY_API_WRITE_TOKEN` de producción es un token inválido o revocado. Crea uno nuevo (Editor, `arenait-prod-write`), cárgalo como secreto del Worker y vuelve a desplegar; no hace falta cambiar código. Caso real del 17/12/2026. |
| El Studio carga pero no inicia sesión | Falta el dominio en CORS origins de Sanity (con credenciales). |
| Compila pero falla el despliegue («Could not read file: dist/server/wrangler.json») | El build corrió sobre una rama sin el adaptador de Cloudflare: revisa la **rama de producción**. |
| Publicar en Sanity no actualiza el sitio | Revisa el registro de intentos del webhook en Sanity y que el filtro incluya el tipo editado. |

## Qué administra el cliente desde el panel

| Contenido | Crear / modificar / eliminar | Nota |
|---|---|---|
| Servicios | Sí | Ícono desde una lista; campos de orden y destacado (se recomiendan 2 destacados) |
| Casos de estudio | Sí | Incluye subir capturas. Un caso con cliente nombrado solo se publica con autorización escrita |
| Testimonios | Sí | No muestran nada sin contenido |
| Artículos del blog | Sí | Tipo «Artículo»; al publicar se recompila el sitio |
| Guías descargables | No | Página desactivada |

## Al lanzar (ejecutado el 17/12/2026)

0. Antes de empezar: respaldo del dataset y exportación del DNS (`docs/guias-antonio/`), y bajar el TTL 24–48 h antes.
1. Cloudflare: en el Worker `arenait`, **Settings → Domains & Routes → Add custom domain** con `arenait.co` (el DNS ya está en Cloudflare). En las políticas de bots de IA, «Búsqueda» no debe quedar en Bloquear.
2. Cloudflare: definir `PUBLIC_SITE_URL` y `PUBLIC_ALLOW_INDEXING=true` como variables de **compilación** y volver a desplegar.
3. Sanity: agregar el dominio definitivo a CORS origins.
4. Registrar el sitio en Google Search Console y enviar `sitemap-index.xml` (`docs/guias-antonio/E-5-search-console.md`). Crear la regla `www` → dominio sin `www` (`D-9-redireccion-www.md`).
5. Cloudflare: activar **Web Analytics** del sitio (configuración manual): copiar el token y cargarlo como variable de compilación `PUBLIC_CF_ANALYTICS_TOKEN` solo en el Worker de producción. La CSP ya permite el script. Publicar antes la política v1.3 (ver `PLAN-SALIDA-PRODUCCION.md`, sección 7).
6. Verificar: `node scripts/verify-live.mjs https://arenait.co --prod` debe dar 0 ✘ (el 17/12/2026: 87 ✔, 0 ✘).

### Decisiones de Cloudflare tomadas al lanzar

- **Bot Fight Mode apagado.** En el plan Free inyecta un script en línea de detección (`challenge-platform`) que la CSP estricta bloquea y llena la consola de errores. Para reevaluar, revisa Seguridad → Eventos y vuelve a encenderlo solo si hay abuso real; no lo actives sin comprobar `verify-live`.
- **`no-transform` en el HTML** (`public/_headers`, `Cache-Control` bajo `/*`, con `! Cache-Control` en fuentes, `/_astro`, imágenes y `og-*` para no mezclarlo con su caché larga). Evita que Cloudflare reescriba el HTML e inserte scripts; a cambio el HTML se envía sin comprimir (≈34 KB frente a ≈7 KB). Alternativa futura: comprimir desde un Worker propio.
- **Web Analytics en modo manual** (token en `PUBLIC_CF_ANALYTICS_TOKEN`); no uses el modo «Activar» automático, que inyecta el script por fuera de la CSP.

## Entorno de pruebas (`dev.arenait.co`)

Se creó el 16/12/2026 para probar sin tocar producción.

| Elemento | Valor |
|---|---|
| Worker | `arenait-dev`; despliegue con `npx wrangler deploy --config dist/server/wrangler.json --name arenait-dev` (el nombre en `wrangler.jsonc` sigue siendo `arenait`) |
| Rama | `desarrollo` (rama de producción de ese Worker); las compilaciones de ramas de no producción están desmarcadas en ambos Workers |
| Variables de compilación | `PUBLIC_SANITY_DATASET=development`, `PUBLIC_SITE_URL=https://dev.arenait.co`, `PUBLIC_ALLOW_INDEXING=false`, `TURNSTILE_SITE_KEY` del widget de pruebas; sin `PUBLIC_CF_ANALYTICS_TOKEN` |
| Secretos | Los mismos cinco nombres que producción, con valores propios (token `arenait-dev-write`, widget de pruebas y `MAIL_TO_OWNER` del desarrollador) |
| Indexación | Regla de transformación `noindex dev`: `X-Robots-Tag: noindex, nofollow` para `dev.arenait.co` |

**No fusiones** el PR automático que Cloudflare abre para poner `"name": "arenait-dev"` en `wrangler.jsonc`: renombraría el Worker de producción. Si al crear el Worker aparece el error 10014 de KV, elimina el namespace huérfano del entorno de pruebas (`arenait-dev-session`) y reintenta; no toques `arenait-session`.
