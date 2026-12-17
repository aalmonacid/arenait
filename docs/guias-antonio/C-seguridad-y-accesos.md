# Fase C — Seguridad y accesos (guía para Antonio)

> Orden recomendado y qué comprobar en cada paso. Los nombres de los menús pueden variar un poco según la consola. **No pegues tokens ni claves en chats ni en archivos del repositorio.** Lo marcado «ya verificado» se comprobó desde fuera el 17/12/2026 y no sustituye la revisión en el panel.

## Antes del corte (hazlos en este orden)

**1. C-4 · Secretos y variables de Producción** (Cloudflare → Workers → `arenait` → Configuración)
- Variables y secretos de **runtime**, tipo *Secreto*: `SANITY_API_WRITE_TOKEN` (permiso Editor), `TURNSTILE_SECRET_KEY` (del widget de producción), `RESEND_API_KEY`, `MAIL_FROM` = `Arena IT <contacto@arenait.co>` sin comillas, `MAIL_TO_OWNER` = correo de Andrés Arenas.
- Variables de **compilación**: `TURNSTILE_SITE_KEY` (site key del widget de producción). `PUBLIC_SITE_URL`, `PUBLIC_ALLOW_INDEXING` y `PUBLIC_CF_ANALYTICS_TOKEN` se cargan el Día D (ver `RUNBOOK-DIA-D.md`, paso 1).
- Comprueba que el Worker de pruebas (`arenait-dev`) **no** comparte valores con el de producción (token de Sanity, widget y buzón propios).

**2. C-6 · Turnstile** (Cloudflare → Turnstile → widget `arenait-contacto`): agrega `arenait.co` y `www.arenait.co` a los hostnames. Modo Gestionado.

**3. C-5 · CORS de Sanity** (sanity.io/manage → proyecto `xbayv7k2` → API → CORS origins)
- Ya verificado: `https://arenait.co` ya está permitido con credenciales; `https://www.arenait.co` no está (no hace falta, `www` redirige al dominio sin `www`).
- Siguen permitidos `https://arenait.vercel.app` (retirar a D+30, el plan lo dejó así) y `http://localhost:4321` y `:3333` (déjalos hasta el Día D porque la vía local de publicar la política los usa; retíralos después).

**4. C-1 · Revocar `seed-content`** (Sanity → API → Tokens): elimina el token `seed-content` y borra la línea del `.env` local. Deja solo `arenait-web-write` (producción) y `arenait-dev-write` (pruebas), cada uno en su Worker.

**5. C-2 · `workers.dev` y vistas previas** (Worker `arenait` y `arenait-dev` → Configuración → Dominios y rutas): confirma que `workers.dev` y las URL de vista previa están desactivados. Ya verificado en el código: `wrangler.jsonc` declara `workers_dev: false` y `preview_urls: false`, pero el panel manda.

**6. C-7 · WAF** (Cloudflare → zona `arenait.co` → Seguridad → WAF): la regla `Limite formulario contacto` es de zona y debería cubrir el dominio final; abre «Eventos de seguridad» tras la prueba del Día D. Si activas «Bot Fight Mode», prueba el formulario justo después: Turnstile y ese modo a veces chocan.

**7. C-3 · Usuarios y roles + 2FA** en Sanity, Cloudflare, GitHub, Resend y Google Workspace: cada persona con el rol mínimo, 2FA activo en todas, y **un segundo administrador** en Cloudflare, Sanity y GitHub (también cubre H-2).

**8. C-9 · GitHub** (repositorio → Settings → Code security)
- Reactivado y verificado: el ruleset «Proteger main» está activo (impide borrarla y hacer force push).
- Activa **Secret scanning** y **Push protection**, **Dependabot alerts** y, si quieres, **Private vulnerability reporting**. Decide si exiges PR y CI; hoy no se exigen.

## Verificado desde fuera (17/12/2026)

| Punto | Resultado |
|---|---|
| `/admin` sin sesión | Responde 200 con la pantalla de acceso del Studio (cabecera `no-store`, `noindex`); no trae datos del dataset |
| Privacidad de leads | Consulta anónima `count(lead)`: 0 en `production` y en `development` |
| Cabeceras en HTML, API y estáticos | HSTS (sin `includeSubDomains`), CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`; `http` redirige a `https` con 301 |
| DNS de correo | MX de Google Workspace; SPF `include:_spf.google.com ~all`; DKIM `resend._domainkey` publicado; `send.arenait.co` con SPF y MX de Resend; DMARC `p=none` con reportes a `datos@arenait.co` |
| `npm audit --omit=dev` | 25 avisos (11 altos, 14 moderados, ninguno crítico), todos en la cadena del CLI y del build; ninguno en el código del Worker. No usar `--force` |

## Después del lanzamiento

- **C-8 · CSP del Studio:** hoy es solo de reporte y permite `unsafe-inline`, como exige Sanity. Revisa la consola con sesión iniciada; si no hay violaciones, avísame y paso la cabecera a bloqueo.
- **C-11 · CAA y DNSSEC** (ya verificado: no hay registros CAA ni DNSSEC activo):
  - **DNSSEC:** actívalo en Cloudflare (DNS → Configuración) y copia el registro DS al registrador del `.co`. Si el DS queda mal puesto, el dominio deja de resolver: hazlo con calma, no el Día D.
  - **CAA:** opcional. Si lo agregas, debe incluir **todas** las autoridades que Cloudflare usa para emitir certificados (consulta la lista vigente en su documentación) o el certificado no se renueva. No lo recomiendo antes del corte.
  - **HSTS `includeSubDomains`:** no lo actives sin inventariar los subdominios (el sitio anterior, `dev`, `send`).
- **C-12 · DKIM propio y DMARC:** la clave DKIM de Resend ya está publicada. Haz la segunda prueba de correo y confirma `dkim=pass` y `dmarc=pass` en las cabeceras del mensaje recibido. Con 2 semanas de reportes limpios, sube DMARC de `p=none` a `p=quarantine`.
