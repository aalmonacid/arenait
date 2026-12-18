# Plan maestro de salida a producción — Arena IT

> Creado el 15/12/2026. Es la lista única y completa para llevar `arenait.co` a producción y empezar a medir. Consolida y amplía `PLAN-PRODUCCION.md` (estado técnico), `GUIA-HABILITACION.md` (paso a paso de Cloudflare) y `BACKLOG.md`. No contiene secretos: los valores se cargan solo en Cloudflare, Sanity y Resend.
>
> **Cómo usarlo:** cada ítem tiene responsable (**A** = Antonio, **C** = cliente, **CL** = Claude, **J** = revisión jurídica) y una casilla. Una fase no se da por cerrada hasta que todos sus ítems estén marcados o tengan una excepción escrita. Lo que no está verificado en este documento aparece como «por confirmar»: no se asume.

## 0. Resumen ejecutivo

- **Meta:** sitio en `https://arenait.co`, indexable, con formulario operativo (leads al correo del cliente), analítica activa con consentimiento y `www`/`dev` redirigidos.
- **Estado al 15/12/2026:** código, pruebas (161 unitarias, 23 e2e), CI, contenido en Sanity, secretos, WAF, webhook, SPF/DMARC y prueba de correo listos en `dev.arenait.co`. Logo e íconos nuevos desplegados (commit `3e40669`). El cliente indicó estar listo para salir.
- **Lo que realmente bloquea:** decisiones y aprobaciones del cliente (sección 2), revisión jurídica de la política v1.2, destino de los leads, proveedor de analítica y un inventario del sitio actual de `www` para no perder URLs.
- **Riesgo principal a vigilar:** hoy un solo Worker (`arenait`) sirve `dev.arenait.co`. Como `dev` se conserva para pruebas sin indexar (DEC-5), hay que crear un segundo Worker de pruebas antes de activar la indexación de producción (ítem D-14).
- **Ventana sugerida:** martes a jueves por la mañana (hora de Bogotá), nunca viernes ni víspera de festivo. Fecha: **por acordar con el cliente**.

## 1. Criterios de Go / No-Go

**Go** solo si todo lo siguiente es verdadero:

1. Aprobación escrita del cliente (correo) de: diseño, contenido, portafolio PDF, logo y dominio canónico.
2. Política de datos v1.2 revisada por J y con el alias `datos@arenait.co` entregando a una persona real.
3. `MAIL_TO_OWNER` apunta a una cuenta del cliente y la prueba real del formulario llegó a esa cuenta.
4. `npm run lint`, `npm run check`, `npm run test:unit`, `npm run test:e2e` y `npm run build` en verde sobre el commit a desplegar, y CI de GitHub verde.
5. `npm run verify:live -- https://dev.arenait.co` sin ✘ (línea base) en D-1.
6. Inventario de URLs del sitio actual de `www` completo y mapeado a 301 (o decisión escrita de no mapear).
7. Respaldo del dataset de Sanity y registros DNS anotados.
8. Decisión de analítica tomada y su implementación probada (o decisión escrita de salir sin analítica y activarla en una segunda etapa).

**No-Go** (se aplaza) si falla cualquiera de 1–7, o si queda un hallazgo crítico/alto abierto de seguridad o accesibilidad.

## 2. Decisiones abiertas (cerrarlas primero)

| # | Decisión | Responsable | Recomendación / valor por defecto | Estado |
|---|---|---|---|---|
| DEC-1 | Dominio canónico: `arenait.co` (apex) o `www.arenait.co` | C | Apex. El código ya usa `https://arenait.co` por defecto | [x] |
| DEC-2 | Cuenta de correo que recibe los leads (`MAIL_TO_OWNER`) y quién responde | C | Cuenta nominal o buzón compartido del cliente, no un alias sin dueño | [x] |
| DEC-3 | Proveedor de analítica y qué eventos medir | C + A | Ver sección 7; el proveedor define si el banner de cookies cambia | [x] |
| DEC-4 | Aprobación del logo nuevo (PNG del Tablero de Marca) y del «IT» turquesa sobre el pie azul | C | Mostrar dev; si el cliente tiene SVG definitivo, reemplazar | [x] |
| DEC-5 | Qué pasa con `dev.arenait.co` tras el lanzamiento | A | Redirigir con 301 a producción (mantener solo si se crea otro Worker para pruebas) | [x] |
| DEC-6 | Qué pasa con el sitio actual de `www` | A + C | Mantenerlo hasta confirmar el lanzamiento y luego retirarlo; `www` → apex con 301 | [x] |
| DEC-7 | Casos de clientes pendientes (5 borradores) | C | Salen sin ellos; se publican uno a uno con autorización escrita | [x] |
| DEC-8 | Soportes de las afirmaciones de Bizagi y SLA | C | Mantener solo las permitidas por `AGENTS.md`: «desde 2013», «profesionales certificados en Bizagi», SLA sin cifras | [x] |
| DEC-9 | Dataset de Sanity: público o privado con token de lectura | A | Mantener público si los leads usan ID privado y `verify:live` da 0 leads públicos; privado si el cliente lo exige | [x] |
| DEC-10 | Titularidad de las cuentas (Cloudflare, GitHub, Sanity, Resend, registrador) | C + A | Ver sección 13: definir quién es dueño y fecha de traspaso | [x] |
| DEC-11 | Idioma: solo español en el lanzamiento | C | Sí; inglés queda fuera de alcance | [x] |


### Decisiones registradas el 15/12/2026 (Antonio, a nombre del cliente)

| # | Decisión tomada | Consecuencia técnica |
|---|---|---|
| DEC-1 | Dominio canónico: apex `https://arenait.co` | `www` → apex con 301; `PUBLIC_SITE_URL=https://arenait.co` |
| DEC-2 | Leads de producción al correo de Andrés Arenas (gerente) | `MAIL_TO_OWNER` solo en el Worker de producción; el de pruebas conserva el correo de Antonio |
| DEC-3 | Analítica: Cloudflare Web Analytics sin condicionar al banner (sujeto a validación jurídica) | Ya implementada; falta token, política v1.3 y prueba el Día D (sección 7) |
| DEC-4 | Logo nuevo aprobado | Regenerar OG y PDF con el logo nuevo (A-3, A-4) |
| DEC-5 | `dev.arenait.co` se conserva para probar mejoras y evolutivos, **sin indexar** | La compilación actual es una sola; hace falta un **segundo Worker** de pruebas (ver D-14) |
| DEC-6 | El sitio anterior (GitHub Pages) se apaga con esta salida y se redirige con 301 | Verificado: ver D-2 y D-3 |
| DEC-7 | Se sale sin casos pendientes; viven como borradores en Sanity | Sin cambios |
| DEC-8 | Solo afirmaciones permitidas por `AGENTS.md` | Sin cambios |
| DEC-9 | Dataset de Sanity sin cambio (público, leads con ID privado) | `verify:live` debe seguir dando 0 leads públicos |
| DEC-10 | Dueño de la aplicación y del código: **Andrés Arenas**. Implementador y administrador: **Antonio Almonacid** | Ver H-1: titularidad de repositorio y cuentas, y cesión de derechos (validar con J) |
| DEC-11 | Solo español | Sin cambios |

**Actualización 16/12/2026 (según Antonio):** el cliente aprobó por escrito salir como está y el correo cubre expresamente la cifra «12 horas a 30 minutos», los nombres de terceros en `/proyectos`, los productos Bizagi y el nombre y teléfono del gerente (criterio 1 cubierto; falta archivar el correo); el área jurídica aprobó la política v1.3 con la sección 8 de analítica (B-1) y validó también las obligaciones adicionales (B-3) y el texto del banner con la analítica (B-5); la prueba de entrega de `datos@arenait.co` (criterio 2) se hizo el 17/12/2026 y llegó bien. Fecha de corte propuesta: martes 22/12/2026 por la mañana, con ensayo general el lunes 21/12.

**Criterios Go/No-Go (15/12/2026):** 1, 4 y 5 aprobados; 2 **cerrado el 17/12/2026** (política revisada; el alias `datos@arenait.co` existe y la prueba de entrega llegó bien, según Antonio); 3 dev a Antonio y producción al cliente; 6 **verificado hoy** (ver abajo); 7 DNS y cómputo los administra Antonio; 8 se sale con analítica desde el minuto cero y SEO activo.

**Verificación del criterio 6 (15/12/2026):** el sitio anterior es una página estática en GitHub Pages (el apex redirige a `www` con 301 y las cabeceras muestran `x-github-request-id`; `sitemap.xml` y `404` de GitHub Pages). Sus únicas páginas son `index`, `nosotros`, `servicios`, `contacto`, `experiencia` y `alianzas`, con y sin `.html`. Las seis variantes `.html` ya devuelven 301 en `dev.arenait.co` a su equivalente (`/`, `/nosotros`, `/servicios`, `/contacto`, `/proyectos`, `/nosotros`); las rutas sin extensión coinciden con las nuevas. No existen en el sitio anterior ni `sitemap.xml` ni `blog` ni política. Queda cubierto, sin URLs huérfanas conocidas; falta solo confirmar en Search Console (tras el corte) que no haya otras URLs indexadas.

## 3. Fase A — Aprobaciones y contenido (cliente)

- [x] **A-1 (C)** Responder la nota de revisión enviada el 24/11/2026 (contenido, portafolio, política). Guardar la respuesta (correo) en la carpeta de entrega. *(16/12/2026: Antonio informa que tiene la aprobación escrita del cliente para salir como está y que el correo cubre expresamente la cifra «12 horas a 30 minutos», los nombres de terceros en `/proyectos`, los productos Bizagi y el nombre y teléfono del gerente. Falta archivar el correo en la carpeta de entrega. Esa aprobación también cubre A-2 y A-3.)*
- [x] **A-2 (C)** Aprobar el diseño (botones naranja, titulares, secciones) y el logo nuevo (DEC-4).
- [x] **A-3 (C)** Aprobar el portafolio `public/portafolio-arena-it.pdf`. **Ojo:** puede conservar el logo anterior; revisarlo y, si es necesario, regenerarlo con el logo nuevo antes de publicar (**CL**/**A**). *(16/12/2026: el PDF ya se regeneró con el logo nuevo en la portada; falta la aprobación del cliente y decidir la cifra «De 12 horas a 30 minutos» y el teléfono del gerente de la página 4.)*
- [x] **A-4 (CL)** Regenerar o revisar las imágenes OG (`og-*.jpg`, `og-default.png`) para que no muestren el logo anterior; si cuentan como cambio de alcance, decidirlo con el cliente.
- [x] **A-5 (CL)** Buscar etiquetas `[PENDIENTE]`/`PendingContentTag` visibles en todas las páginas, y datos de contacto, teléfonos, direcciones o enlaces sociales incompletos. Debe quedar en cero o aprobado por el cliente.
- [ ] **A-6 (C)** Confirmar teléfono, WhatsApp (botón «WhatsApp» del home), correo público, tiempo de respuesta prometido y enlaces a redes (LinkedIn, etc.). Verificar que cada enlace abre.
- [x] **A-7 (CL)** Revisión ortográfica y de coherencia de la marca «Arena IT» (con espacio) en títulos, metadatos, JSON-LD, pie, correos del formulario y PDF.
- [x] **A-8 (CL)** Verificar que no reaparezcan afirmaciones prohibidas (ISO 27001, TOGAF, ISO 25010, porcentajes de disponibilidad, ahorros) ni nombres de clientes no autorizados: `git grep` y búsqueda en el dataset público.
- [ ] **A-9 (C)** Autorizaciones de casos (si alguno se publicará): por escrito, antes de pasar su borrador a publicado en el Studio.
- [ ] **A-10 (C)** Aprobar los dos artículos del blog o decidir ocultarlos hasta tener más contenido.

## 4. Fase B — Legal y privacidad

- [x] **B-1 (J/C)** Revisión jurídica de la política de tratamiento de datos v1.2 (razón social, NIT, ciudad, canal `datos@arenait.co`, finalidades, derechos, tiempos de respuesta, cookies/analítica). Este documento no es asesoría legal; la valida el área responsable.
- [x] **B-2 (C)** Alias `datos@arenait.co` creado y con prueba de entrega de punta a punta; definir quién atiende las solicitudes de derechos y en qué plazo. *(17/12/2026: la prueba de entrega de `datos@arenait.co` llegó bien, según Antonio; segunda mitad definida por Antonio el 17/12/2026: **atiende las solicitudes Andrés Arenas, directamente y «en el menor tiempo posible»**. No hay un plazo en días; la Ley 1581 de 2012 fija máximos para consultas y reclamos: conviene que jurídica confirme el plazo interno y que Andrés lo tenga presente)*
- [x] **B-3 (J/C)** Validar con el responsable jurídico si aplican obligaciones adicionales (por ejemplo registro de bases de datos ante la autoridad, aviso de privacidad, autorización en el formulario). Lo que se concluya se anota aquí.
- [x] **B-4 (CL)** Confirmar que el casillero de consentimiento del formulario enlaza a la política vigente y que `data-policy-version` coincide con la versión publicada (`verify:live` lo comprueba). *(16/12/2026: el casillero enlaza a `/politica-de-tratamiento-de-datos`; `data-policy-version` 1.2 coincide con la vigente en dev; `verify-live` lo comprueba. Con la v1.3 hay que repetirlo)*
- [x] **B-5 (CL/J)** Banner de cookies: la redacción y las categorías deben coincidir con la analítica elegida (sección 7) y con lo que dice la política. Hoy el banner ofrece «Aceptar/Rechazar» para analítica. *(17/12/2026: Antonio confirma que la aprobación de jurídica cubre medir con Cloudflare Web Analytics sin aceptación previa, solo informada en el banner y en la sección 8 de la política)*
- [ ] **B-6 (A)** Revisar qué datos personales guarda el sistema: leads en Sanity (ID privado), correos en Resend, registros del Worker. Definir retención (cuánto tiempo se conservan leads) y quién los borra.
- [ ] **B-7 (A)** Términos de uso: confirmar con J si el sitio necesita términos o aviso legal adicional; hoy solo existe la política de datos.

## 5. Fase C — Seguridad y accesos

- [x] **C-1 (A)** Revocar el token `seed-content` de Sanity y quitarlo del `.env` (ya no habrá más cargas masivas). *(17/12/2026, según capturas de Antonio: el panel de tokens de Sanity solo lista `arenait-dev-write` y `arenait-web-write`; `seed-content` ya no existe. Falta revisar que el `.env` local no conserve su valor)*
- [x] **C-2 (A)** Confirmar en el panel que `workers.dev` y las vistas previas están desactivados (`wrangler.jsonc` ya lo declara). *(17/12/2026: el código declara `workers_dev: false` y `preview_urls: false`; falta confirmarlo en el panel. Guía: `docs/guias-antonio/C-seguridad-y-accesos.md`.)* *(17/12/2026, según capturas: en `arenait` y `arenait-dev` los interruptores de `workers.dev` y de vista previa están apagados; `arenait-dev` solo tiene el dominio `dev.arenait.co` y `arenait` aún no tiene dominios, como corresponde antes del corte)*
- [x] **C-3 (A)** Revisar usuarios y roles de Sanity, Cloudflare, GitHub y Resend (mínimo privilegio). Activar 2FA en todas las cuentas que lo permitan. *(17/12/2026: roles y 2FA confirmados por Antonio)*
- [x] **C-4 (A)** Verificar que los secretos de **Producción** están cargados (`SANITY_API_WRITE_TOKEN`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER`) y que `TURNSTILE_SITE_KEY` está como variable de compilación. *(17/12/2026, según capturas: el Worker `arenait` tiene como secretos de runtime `MAIL_FROM`, `MAIL_TO_OWNER`, `RESEND_API_KEY`, `SANITY_API_WRITE_TOKEN` y `TURNSTILE_SECRET_KEY`, y `TURNSTILE_SITE_KEY` como variable de compilación; Antonio confirma que dev no comparte valores con producción. El contenido de cada valor no se puede ver desde el panel, así que se comprobará de punta a punta en el ensayo del 21/12)* *(17/12/2026: el secreto de producción `SANITY_API_WRITE_TOKEN` tenía un token inválido (401 «Session not found»); se reemplazó por el nuevo `arenait-prod-write` (Editor) y el formulario guarda; el token antiguo `arenait-web-write` ya no figura en Sanity)*
- [ ] **C-5 (A)** CORS de Sanity: quitar `arenait.vercel.app` y los `localhost`; dejar `dev.arenait.co` hasta darlo de baja y agregar el dominio final (con y sin `www` solo si se usan), con «Allow credentials». *(17/12/2026, verificado desde fuera: `https://arenait.co` ya está permitido con credenciales; siguen permitidos `arenait.vercel.app` y `localhost:4321` y `:3333`; `www` no (no hace falta). Guía: `docs/guias-antonio/C-seguridad-y-accesos.md`.)* *(17/12/2026: pendiente de Antonio retirar `localhost` y `arenait.vercel.app` en los tiempos acordados (localhost después del Día D, Vercel a D+30))*
- [x] **C-6 (A)** Turnstile: agregar `arenait.co` (y `www` si aplica) a los hostnames del widget. Probar que el widget carga en el dominio final. *(17/12/2026, según captura: el widget de producción tiene `arenait.co` y `www.arenait.co` en sus nombres de host, en modo Gestionado. Falta probar que carga en el dominio final (ensayo))*
- [x] **C-7 (A)** WAF: confirmar que la regla `Limite formulario contacto` aplica al dominio final (es de zona, debería aplicar); revisar también reglas gestionadas y «Bot Fight Mode» sin romper el captcha. *(17/12/2026, según captura: la regla de límite `Limite formulario contacto` está activa (POST a `/api/leads`, 5 solicitudes por IP en 10 segundos, acción Bloquear) y es de zona. Según captura, **Bot Fight Mode está encendido**, con la comprobación de integridad del navegador y el conjunto de reglas administradas de Cloudflare activos por defecto. Falta probar el envío real desde un navegador con el modo encendido (ensayo del 21/12) y revisar Seguridad → Eventos tras la primera prueba del Día D)* *(Actualización 17/12/2026: Bot Fight Mode quedó **apagado** por decisión de Antonio, porque inyectaba un script en línea que la CSP bloquea; se reevalúa en D+7 con datos de tráfico. Se añadió `no-transform` al HTML por si Cloudflare lo vuelve a inyectar)* *(18/12/2026: eventos de las últimas 24 h revisados (62: sondeos de WordPress y `.git`, intentos de explotación de React, y 16 desafíos de Bot Fight Mode del 17/12 anteriores al apagado); ninguno tocó `/api/leads`, `/admin` ni `/contacto`; la regla de límite de envíos y la de velocidad marcan 0 eventos)*
- [ ] **C-8 (A)** `/admin` (Studio): confirmar que no carga sin sesión; revisar la consola logueado y, si no hay violaciones, pasar su CSP de solo reporte a bloqueo (**CL** hace el cambio). *(17/12/2026: `/admin` sin sesión responde 200 con la pantalla de acceso del Studio, sin datos del dataset; la CSP sigue en solo reporte. Guía: `docs/guias-antonio/C-seguridad-y-accesos.md`.)*
- [x] **C-9 (A)** GitHub: `main` ya está protegido contra borrado y force push; activar secret scanning y Dependabot alerts; decidir si se exige PR/CI. *(17/12/2026, según capturas: Secret scanning, Push protection, Dependabot alerts, alertas de malware y reporte privado de vulnerabilidades están activos; las actualizaciones de seguridad de Dependabot siguen apagadas. Decisión de Antonio el 17/12/2026: sin PR ni CI obligatorios por ahora; reevaluar si entra un segundo colaborador)*
- [x] **C-10 (CL)** `npm audit --omit=dev`: documentar el estado (hoy 13 avisos en la cadena del CLI de Sanity, no en el Worker). No usar `--force`.
- [ ] **C-11 (A)** Registro CAA en el DNS (opcional) y revisión de DNSSEC (por confirmar si está activo). Inventario de subdominios antes de plantear `includeSubDomains` en HSTS (no se activa en este lanzamiento). *(17/12/2026, verificado: no hay registros CAA ni DNSSEC activo; recomendación de hacerlo después del lanzamiento. Guía: `docs/guias-antonio/C-seguridad-y-accesos.md`.)*
- [x] **C-12 (A)** Segunda prueba de correo: DKIM propio de `arenait.co` en PASS (la primera dio `temperror` puntual). Con eso, y 2 semanas de reportes limpios, subir DMARC de `p=none` a `quarantine` (después del lanzamiento). *(17/12/2026: la clave DKIM `resend._domainkey` y `send.arenait.co` están publicados; DMARC `p=none` con reportes a `datos@arenait.co`; falta la prueba con `dkim=pass` en cabeceras. Guía: `docs/guias-antonio/C-seguridad-y-accesos.md`.)* *(17/12/2026: prueba hecha con el aviso `[DEV]` recibido en Gmail: `dkim=pass` (dominio `arenait.co`, selector `resend`), `spf=pass` y `dmarc=pass`. Seguimiento: subir DMARC de `p=none` a `quarantine` tras 2 semanas de reportes limpios (D+14))*

## 6. Fase D — Preparación técnica previa al corte

### 6.1 Inventario y respaldos (hacer en D-7)

- [x] **D-1 (A)** Exportar **todos** los registros DNS de la zona `arenait.co` (captura y archivo). Incluir MX (correo), TXT (SPF, DMARC, verificaciones), CNAME de Resend/SES, registros del sitio actual de `www`. **No tocar MX ni TXT de correo durante el corte.** *(17/12/2026: Antonio exportó la zona (BIND). Apex y `www` con proxy; correo en Google Workspace; DKIM y CNAME de Resend; CNAME viejos de GoDaddy (`secureserver.net`) sin uso aparente, a revisar en C-11. El archivo se guarda fuera del repositorio)*
- [x] **D-2 (A)** El sitio actual de `www` está en **GitHub Pages** (verificado 15/12/2026). Anotar los registros DNS de `arenait.co` y `www` que apuntan a GitHub Pages y el repositorio que lo publica (archivo `CNAME`). No borrar ese repositorio ni sus Pages durante 30 días: es la reversión. *(17/12/2026: el único registro del sitio actual es el CNAME del apex `arenait.co` hacia `andresarenas.github.io` (con proxy); `www` es CNAME al apex. Reversión = restaurar ese CNAME)*
- [x] **D-3 (CL)** *(hecho 15/12/2026, ver arriba; falta revisar Search Console tras el corte)* Rastrear el sitio actual (`www`) y listar todas las URLs indexadas (rastreo y búsqueda `site:arenait.co`). Mapear cada una a su equivalente nuevo y agregarlas a `public/_redirects` (hoy cubre `*.html`, `/experiencia`, `/alianzas`, `/casos-de-estudio`). Lo que no tenga equivalente va a la página más cercana o a 404 deliberado.
- [x] **D-4 (A)** Respaldo del dataset: `sanity dataset export production` y guardar el archivo fuera del repo (cuenta del cliente o almacenamiento acordado). Repetir tras el lanzamiento. *(17/12/2026: respaldo de `production` exportado por Antonio (36 documentos, sin recursos), guardado fuera del repositorio. Contiene borradores de casos pendientes: mantener privado. Repetir tras el lanzamiento)*
- [ ] **D-5 (A)** Etiquetar el código a publicar: `git tag v1.0.0` sobre el commit desplegado (después de que el CI esté verde).
- [ ] **D-6 (A)** Registrador del dominio: confirmar fecha de vencimiento, quién es el titular y que la renovación automática está activa. Por confirmar.

### 6.2 Configuración y código

- [x] **D-7 (CL)** Preparar `PUBLIC_SITE_URL=https://arenait.co` y `PUBLIC_ALLOW_INDEXING=true` (variables de **compilación** en Cloudflare). Cambiarlas exige una construcción nueva; no se activan hasta el Día D. *(17/12/2026: variables `PUBLIC_SITE_URL` y `PUBLIC_ALLOW_INDEXING` cargadas en `arenait` y compilación en Listo)*
- [x] **D-8 (CL)** Revisar todo el código y los textos con dominios fijos (`dev.arenait.co`, `www`) distintos de pruebas; la canónica, el sitemap, `robots.txt` y JSON-LD salen de `PUBLIC_SITE_URL`.
- [x] **D-9 (CL)** Redirecciones: `www` → apex con 301 conservando ruta y query (regla de redirección de Cloudflare, no en el código); `dev` → producción. *(17/12/2026: regla de redirección `www` → apex implementada por Antonio; verificada con `verify-live --prod` (301 con ruta y query))*
- [x] **D-10 (CL)** Enlace del portafolio PDF en el correo de acuse (`buildCopyEmail` en `src/lib/mailer.ts`) apuntando a `https://arenait.co/portafolio-arena-it.pdf`; probar.
- [ ] **D-11 (A)** Variable `LEAD_NOTIFY_WEBHOOK_URL`: decidir si se usará (Slack/Teams); si no, dejarla vacía.
- [x] **D-12 (A)** `MAIL_TO_OWNER` cambiado a la cuenta del cliente (DEC-2) en D-2. `MAIL_FROM` debe ser una dirección del dominio verificado en Resend. *(17/12/2026: Antonio confirma que `MAIL_TO_OWNER` es el correo de Andrés Arenas; el dominio de envío está verificado (DKIM pass). El valor exacto se comprueba en D-23)*
- [ ] **D-13 (A)** Resend: dominio verificado (SPF/DKIM), límites del plan suficientes para el volumen esperado, y alerta de rebotes o quejas.
- [ ] **D-14 (A + CL)** Separar pruebas de producción (DEC-5): ver sección 6.4 (pasos S-1 a S-9). Resumen: Crear un segundo Worker de pruebas (por ejemplo `arenait-dev`) conectado a una rama `desarrollo` del repositorio, **sin** `PUBLIC_ALLOW_INDEXING` ni `PUBLIC_SITE_URL` de producción, con sus propios secretos (`MAIL_TO_OWNER` de Antonio, Turnstile y Resend de pruebas) y con `dev.arenait.co` como dominio. Mover el dominio `dev` del Worker `arenait` al nuevo **antes** de activar la indexación de producción. Añadir como segunda protección una Transform Rule con `X-Robots-Tag: noindex, nofollow` para el host `dev`. Aviso: ambos Workers comparten el dataset de Sanity (los leads de prueba aparecen en el mismo Studio); si molesta, crear un dataset de pruebas más adelante. El webhook de Sanity dispara solo el despliegue de producción.
- [ ] **D-15 (A)** Bajar el TTL de los registros del apex y de `www` a 5 minutos entre 24 y 48 horas antes (D-2/D-1). *(17/12/2026: no aplica; los registros del apex y `www` van con proxy y TTL automático (unos 5 minutos))*
- [ ] **D-16 (CL)** Congelar código y contenido desde D-1: solo correcciones críticas.

### 6.3 Calidad (D-3 a D-1, sobre `dev.arenait.co` con el commit final)

- [ ] **D-17 (CL)** `lint`, `check`, `test:unit`, `test:e2e`, `build` y CI en verde. *(16/12/2026 en local: lint limpio, check 0 errores, 179 pruebas unitarias, build y 27 e2e en verde; CI de GitHub en verde sobre `main` (`d69198b`) y `desarrollo` (`d40f35c`). Repetir sobre `main` el 21/12)*
- [x] **D-18 (CL)** `npm run verify:live -- https://dev.arenait.co`: sin ✘. *(16/12/2026: `verify-live https://dev.arenait.co --dataset=development` → 62 ✔, 0 ⚠, 0 ✘. Repetir contra `--prod` el Día D)*
- [ ] **D-19 (CL)** Lighthouse móvil y escritorio (mediana de 3) y axe-core en todas las rutas: `/`, `/servicios`, 13 páginas de servicio, `/proyectos`, páginas de proyecto, `/nosotros`, `/blog` y 2 artículos, `/contacto`, `/politica-de-tratamiento-de-datos`, 404. Meta: Performance ≥ 90, 0 violaciones A/AA, 0 violaciones de CSP en consola. *(16/12/2026, subagente auditor sobre `dev.arenait.co` con Lighthouse 13.9.0 y axe-core, medianas de 3 corridas en 8 rutas (las 7 principales y un artículo del blog). **Móvil: 100/100/100 con CLS 0 en las 24 corridas. Escritorio: mediana 100/100/100, pero el TBT oscila entre 0 y 192 ms por corrida** (p. ej. `/contacto` 192 ms, `/proyectos` 178 ms en una corrida; no es una regresión demostrada, parece ruido de medición, y es el único punto a vigilar). SEO 69 solo por el `noindex` de dev, que es lo esperado. axe: 0 violaciones en 9 rutas, escritorio y móvil. Contrastes «incomplete» de la home revisados a mano: h1 17,85:1 y números de paso 17,85:1 sobre blanco, y texto blanco sobre #294E6C 8,75:1; todos superan AA (el h1 contra #E2E8F0 sale 14,48:1). Sin cambios de TBT atribuibles al logo con srcset, a la limpieza de comentarios ni a `attribution.js`. **Corrección del plan:** el sitio no tiene páginas de detalle de servicio ni de proyecto (solo los índices), así que no hay 13 páginas de servicio que auditar. Sin medir: producción, otras ubicaciones de red, datos de campo y AAA (no se declara cumplido). Sigue abierto hasta repetirlo sobre `arenait.co` el Día D)* *(17/12/2026 sobre `arenait.co` (7 rutas, mediana de 3): escritorio 100 en las cuatro categorías; móvil 99-100 en rendimiento (LCP ~1,9 s en 4 rutas) y 100 en el resto; SEO 100; CLS 0; axe 0 violaciones (también con AAA); 14 contrastes sin decidir en la home y 1 en `/servicios`, `/proyectos` y `/blog` para revisar a mano. No hay páginas de detalle de servicio ni de proyecto)*
- [ ] **D-20 (CL)** Probar en navegadores reales: Chrome, Edge, Firefox y Safari (si hay equipo), móvil iOS y Android, y 375 px de ancho. Menú móvil, filtros de proyectos, formulario, banner de cookies. *(16/12/2026, subagente QA con Chromium de escritorio (Playwright) en local con CSP real y en dev, a 1280 y 375 px, 7 rutas: consola sin errores ni violaciones de CSP, sin desbordamiento horizontal; menú móvil (foco al abrir, Escape y botón cierran y devuelven el foco), filtros de `/proyectos` y banner de cookies (Aceptar y Rechazar persisten en localStorage, sin cookies) correctos. Hallazgo: en móvil el aviso de cookies tapaba el botón «Enviar mensaje» al enfocarlo; corregido el 16/12 (reserva de espacio y desplazamiento al enfocar, con prueba e2e). Sin verificar: Safari, Firefox, iOS y Android reales; sigue abierto hasta probarlos)*
- [ ] **D-21 (CL)** Teclado y lector de pantalla en flujos clave (menú, formulario, banner). Zoom al 200 %. *(16/12/2026, subagente QA: orden de Tab correcto en `/contacto`, foco visible en todos los controles, enlace de salto funcional, envío vacío con `aria-invalid` y `aria-describedby` y mensajes asociados (sin POST al servidor), y 640 px de ancho CSS (equivalente al zoom 200 %) sin pérdida de contenido. Observaciones menores: las casillas usan el anillo de foco nativo de 1 px, más débil que el resto; el banner va antes de la cabecera en el orden de Tab. Sin verificar: lector de pantalla real (NVDA, JAWS, VoiceOver, TalkBack; solo se comprobaron atributos ARIA) ni zoom real del navegador; sigue abierto)*
- [ ] **D-22 (CL)** Validar datos estructurados (Organization con el logo nuevo, WebSite, BlogPosting si aplica) con la herramienta de resultados enriquecidos de Google; revisar vista previa al compartir en LinkedIn, WhatsApp y X con las imágenes OG. *(16/12/2026 revisado en la compilación local: Organization con logo `icon-192.png` y `foundingDate` 2013, WebSite, ItemList, FAQPage, CollectionPage y BreadcrumbList; imágenes OG 1200 px responden 200 en dev. Falta la herramienta de resultados enriquecidos de Google y la vista previa en LinkedIn/WhatsApp, que piden una URL pública indexable (Día D))*
- [x] **D-23 (A/CL)** Prueba real del formulario con la cuenta final del cliente: lead en Sanity, aviso al cliente, copia de acuse al visitante, cabeceras de autenticación (SPF/DKIM/DMARC en PASS). Borrar el lead de prueba y comprobar 0 leads públicos. *(17/12/2026 en `arenait.co`, según capturas de Antonio: tras reemplazar el token de Sanity (el primer intento falló con 401) el formulario respondió «Mensaje enviado», el lead apareció en el Studio de producción (después borrado) y el acuse llegó desde «Arena IT <contacto@arenait.co>» con el enlace al portafolio. Actualización 17/12/2026: Andrés Arenas compartió la captura del aviso recibido en su bandeja (sin `[DEV]`, con «Origen» y la campaña de prueba), lo que confirma `MAIL_TO_OWNER`. No se revisaron las cabeceras SPF/DKIM/DMARC del aviso de producción; sí se verificaron en el de dev el mismo día)*
- [x] **D-24 (CL)** Probar el rate limit (429) y el comportamiento del formulario con captcha fallido, campos inválidos y sin JavaScript (mensaje razonable). *(16/12/2026 en dev: origen ajeno 403, no JSON 415, JSON roto 400, campos vacíos o correo inválido 400, sin aceptar política 400, captcha inválido o ausente 400, ráfaga de POST 429. Hallazgo corregido: sin JavaScript el formulario enviaba los datos por GET en la URL; ahora es `method="post"` a `/api/leads` con aviso `noscript` y prueba e2e que falla sin el arreglo. No se probó con captcha real ni en navegadores reales)*

### 6.4 Separación de entornos: producción y desarrollo (DEC-5)

El código ya lee el dataset de `PUBLIC_SANITY_DATASET` (sin definir = `production`): lo usan el sitio (`astro.config.mjs`), el cliente de escritura de leads, el Studio (`sanity.config.ts`) y el script de carga. Los avisos al dueño llevan `[DEV]` cuando el dataset no es `production`. El CI corre también en la rama `desarrollo`.

| | **Producción** | **Desarrollo / evolutivos** |
|---|---|---|
| Rama de Git | `main` | `desarrollo` |
| Worker de Cloudflare | `arenait` | `arenait-dev` |
| Dominio | `arenait.co` | `dev.arenait.co` |
| Dataset de Sanity | `production` | `development` (copia sin leads) |
| Compilación: `PUBLIC_SITE_URL` | `https://arenait.co` | `https://dev.arenait.co` |
| Compilación: `PUBLIC_ALLOW_INDEXING` | `true` | sin definir |
| Compilación: `PUBLIC_CF_ANALYTICS_TOKEN` | token de producción | sin definir |
| Compilación: `PUBLIC_SANITY_DATASET` | sin definir o `production` | `development` |
| Compilación: `TURNSTILE_SITE_KEY` | clave del widget de producción | clave del widget de pruebas |
| Secreto: `SANITY_API_WRITE_TOKEN` | token de producción | token propio de pruebas |
| Secreto: `TURNSTILE_SECRET_KEY` | del widget de producción | del widget de pruebas |
| Secreto: `RESEND_API_KEY`, `MAIL_FROM` | los de producción | los mismos (o una clave aparte) |
| Secreto: `MAIL_TO_OWNER` | correo de Andrés Arenas (gerente) | correo de Antonio |
| Webhook de Sanity | dataset `production` → hook de `arenait` | dataset `development` → hook de `arenait-dev` |

**Pasos (hacerlos en este orden; los de paneles son de Antonio):**

- [x] **S-1 (A)** Sanity: confirmar en el plan cuántos datasets permite y crear `development` (`npx sanity dataset create development`).
- [x] **S-2 (A)** Copiar el contenido **sin leads ni datos personales** (los datasets son públicos): exportar `production` limitando a los 10 tipos de contenido e importarlo en `development`. Comprobar las opciones exactas con `npx sanity dataset export --help` e `import --help` antes de ejecutar. Alternativa: `npm run seed:content` con `PUBLIC_SANITY_DATASET=development` y un token de pruebas. Verificar después con `node scripts/verify-live.mjs https://dev.arenait.co --dataset=development` que `count(lead) = 0` salvo pruebas.
- [x] **S-3 (A)** Sanity: crear el token de escritura de pruebas (nombre propio) y el segundo webhook, filtrado al dataset `development`, con el Deploy Hook de `arenait-dev`. Los CORS son del proyecto: deben estar `dev.arenait.co` y `arenait.co`. Los tokens no se limitan por dataset en este plan: el de pruebas técnicamente podría escribir en producción; por eso se nombra aparte y se rota por separado.
- [x] **S-4 (A)** Turnstile: crear un widget para `dev.arenait.co` y `localhost` (claves aparte).
- [x] **S-5 (A)** GitHub: crear la rama `desarrollo` desde `main`.
- [x] **S-6 (A)** Cloudflare: crear el Worker `arenait-dev` conectado a `desarrollo`, con las variables y secretos de la tabla. **Atención:** `wrangler.jsonc` fija el nombre `arenait`; el comando de despliegue de `arenait-dev` debe llevar `--name arenait-dev` (`npx wrangler deploy --config dist/server/wrangler.json --name arenait-dev`) o desplegaría sobre producción. Confirmado el 16/12/2026: el despliegue va a `arenait-dev` (ver «Resultado» abajo).
- [x] **S-7 (A)** Probar `arenait-dev` en un dominio temporal o, si no hay, mover `dev.arenait.co` al nuevo Worker (minutos sin dev; no afecta al sitio de producción). El sitio debe verse con el contenido de `development`, el Studio `/admin` debe abrir ese dataset, un lead de prueba debe aparecer solo en `development` con aviso `[DEV]`, y una edición publicada en el Studio de dev debe disparar solo el despliegue de dev.
- [x] **S-8 (A + CL)** Sacar `dev.arenait.co` del Worker `arenait` y confirmar que `PUBLIC_ALLOW_INDEXING` no está definido en `arenait-dev` y que `robots.txt` de dev dice `Disallow: /`. Después de esto, y no antes, se activa la indexación de producción.
- [x] **S-9 (A)** Añadir una Transform Rule con `X-Robots-Tag: noindex, nofollow` para el host `dev.arenait.co` (segunda barrera).

**Resultado (16/12/2026):** separación completada y verificada.
- Dataset `development` con 31 documentos de contenido, sin leads ni borradores. Token `arenait-dev-write` y CORS (`dev.arenait.co`, `arenait.co`, `localhost:4321` y `:3333`). Webhook «Deploy dev» sobre `development`, aparte de «Republicar sitio» (`production`); el plan permite 2 webhooks y ya están usados.
- Turnstile: widget `Arena IT dev` (`dev.arenait.co`, `localhost`), modo Gestionado, sin preautorización, igual que el de producción.
- Worker `arenait-dev` desplegado desde `desarrollo` con `--name arenait-dev`. Variables de compilación: `PUBLIC_SANITY_DATASET=development`, `PUBLIC_SITE_URL=https://dev.arenait.co`, `PUBLIC_ALLOW_INDEXING=false`, `TURNSTILE_SITE_KEY`. Sin `PUBLIC_CF_ANALYTICS_TOKEN`. Secretos de runtime: `SANITY_API_WRITE_TOKEN`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER` (correo de Antonio). «Compilaciones para ramas de no producción» desmarcada en `arenait-dev` y en `arenait`.
- `dev.arenait.co` movido a `arenait-dev`; `arenait` quedó sin dominio hasta el Día D. Regla `noindex dev` (`X-Robots-Tag: noindex, nofollow`) activa y comprobada en páginas e imágenes.
- Pruebas: `verify-live` contra dev con `--dataset=development` → 59 ✔, 0 ⚠, 0 ✘. Lead de prueba: quedó solo en `development` (`production` = 0), llegaron el aviso `[DEV]` y la confirmación al visitante. Una edición publicada en el Studio de dev disparó solo la compilación de `arenait-dev`.
- Incidentes y lecciones: (1) el asistente de Cloudflare compila primero desde `main`; hay que cambiar la rama de producción a `desarrollo` y empujar un commit para la primera compilación real. (2) La primera compilación de `desarrollo` falló por un KV `arenait-dev-session` huérfano (creado por la compilación de `main`); se eliminó y se reintentó. (3) El envío de correo falló por un valor incorrecto de `MAIL_FROM`; se corrigió. (4) Cloudflare avisa que abrirá un PR para poner `"name": "arenait-dev"` en `wrangler.jsonc`: **no fusionarlo**, renombraría el Worker de producción. (5) `verify-live.mjs` exige ahora el canonical de `arenait.co` solo con `--prod`; en dev acepta el host verificado.
- Pendiente de este bloque: el origen CORS administrado `arenait.vercel.app` (D+30) y decidir las políticas de bots de IA al conectar `arenait.co` (Búsqueda no debería ir en «Bloquear» si se quiere aparecer en buscadores).

**Flujo diario:** se trabaja en `desarrollo` → se prueba en `dev.arenait.co` → se fusiona a `main` para publicar en producción. Si un evolutivo cambia un esquema de Sanity, se prueba antes en `development` y el contenido de producción se migra con un script revisado.

## 7. Fase E — Analítica y medición («empezar a medir»)

**Decisión (15/12/2026): Cloudflare Web Analytics desde el primer día, sin condicionarlo al banner**, sujeto a que la revisión jurídica lo valide (Cloudflare indica que no usa cookies ni localStorage; no encontré una declaración oficial de cumplimiento legal). Search Console para SEO. Conversiones: los leads de Sanity son la fuente de verdad; Cloudflare Web Analytics no ofrece (que yo haya podido confirmar) eventos personalizados con límites claros, así que se revisa a D+30 si hace falta Plausible/Umami.

- [x] **E-1 (C + A)** Proveedor decidido: Cloudflare Web Analytics.
- [x] **E-2 (CL)** Implementado el 15/12/2026: `BaseLayout.astro` carga `beacon.min.js` solo si la compilación trae `PUBLIC_CF_ANALYTICS_TOKEN` (no se carga en dev ni vistas previas); sin código en línea. CSP: `script-src https://static.cloudflareinsights.com` y `connect-src https://cloudflareinsights.com` (`public/_headers`). Probado en compilación con y sin token. Falta confirmar el envío real contra la CSP con un token verdadero (Día D, paso 9).
- [x] **E-2b (A)** En Cloudflare → Analytics & Logs → Web Analytics: agregar el sitio `arenait.co` (configuración manual, no la automática) y copiar el token. Cargarlo como variable de **compilación** `PUBLIC_CF_ANALYTICS_TOKEN` solo en el Worker de producción. *(17/12/2026: el sitio `arenait.co` ya existe en Web Analytics, pero estaba en «Activar» (inyección automática). Debe cambiarse a «Habilitar con la instalación del snippet JS» para que no cargue sin pasar por el banner y la política v1.3. Actualización 17/12/2026: Antonio cambió el modo a «Habilitar con la instalación del snippet JS» y guardó el token fuera del repositorio. Sigue pendiente solo cargarlo como variable de compilación el Día D, junto con la política v1.3)*
- [x] **E-2c (CL)** Banner: con el token definido el aviso es informativo («Entendido», sin Rechazar); sin token conserva el texto anterior. El texto definitivo lo valida J.
- [x] **E-2d (J + C + A)** Política v1.3: reescribir la sección 8 (texto propuesto en el anexo) y publicarla en el Studio **el mismo día** que se activa el token. La v1.2 dice que no hay analítica y dejaría de ser cierta. *(16/12/2026: el área jurídica aprobó la v1.3 (según Antonio). Falta publicarla en el Studio el día que se cargue el token.)* *(16/12/2026: la v1.3 con la sección 8 aprobada ya está en el código como respaldo con vigencia 22/12/2026 y hay guía para crearla en el Studio: `docs/guias-antonio/E-2d-publicar-politica-v1-3.md`. Sigue abierta porque el público ve lo que haya en Sanity y falta publicarla el día que se cargue el token.)* *(17/12/2026: v1.3 creada en Sanity `production` con «Rige desde» 17/12/2026 (la sección 8 incluye el párrafo del guardado temporal); verificada por consulta pública; token de analítica cargado después)*
- [x] **E-3 (CL)** Conversión sin eventos de terceros: agregar a cada lead la página de origen y la fuente (sin datos personales extra) para atribuir los leads de Sanity. Pendiente de decidir y hacer (cambia el esquema de `lead`).
- [x] **E-4 (CL)** Probar el Día D con el token real: la página envía a `cloudflareinsights.com` sin violaciones de CSP y aparecen visitas en el panel. *(17/12/2026: el navegador carga `beacon.min.js` y envía a `cloudflareinsights.com` sin violaciones de CSP (medido). Verificado también en el panel de Web Analytics: 45 visitas y vistas de página en las primeras horas, con LCP, INP y CLS medidos, según captura de Antonio)*
- [x] **E-5 (A)** Search Console: verificar la propiedad de dominio (TXT en el DNS) y enviar `sitemap-index.xml` el Día D. Bing Webmaster Tools (opcional). *(17/12/2026, según capturas de Antonio: propiedad de dominio `arenait.co` verificada en Search Console; `sitemap-index.xml` enviado, con estado «No se ha podido obtener» justo tras el envío, que suele ser transitorio (el archivo responde 200 como XML y sin `noindex`); solicitud de indexación de la home en curso. Actualización 17/12/2026: el sitemap pasó a «Correcto» (índice de sitemaps, lectura del mismo día) y Antonio confirma que la solicitud de indexación de la home se envió. Falta revisar la cobertura en D+1 y D+14)*
- [ ] **E-6 (A/C)** Indicadores base y tablero: visitas, fuentes, páginas más vistas, Web Vitals (Cloudflare), consultas orgánicas (Search Console) y leads por semana (Sanity). Línea base en D+7 y revisión en D+30.
- [x] **E-7 (CL)** UTM: convención para enlaces en correos, firmas y redes; documentarla.
- [ ] **E-8 (A)** Alertas: monitor de disponibilidad externo o Health Checks de Cloudflare y notificaciones de Cloudflare (compilaciones, certificados).
- [ ] **E-9 (CL)** Experimentos de conversión solo con datos reales (después de D+30).

**Anexo — texto propuesto para la sección 8 de la política v1.3 (borrador para revisión jurídica):**

> **8. Cookies y medición.** Este sitio usa únicamente cookies propias esenciales, necesarias para su funcionamiento básico. Para entender cuántas personas visitan el sitio y cómo se comporta, usamos Cloudflare Web Analytics, que mide visitas y rendimiento de forma agregada, no usa cookies ni almacenamiento local en tu dispositivo y no te identifica individualmente. No usamos cookies de publicidad ni de seguimiento entre sitios. Si incorporamos otra herramienta que use cookies no esenciales, actualizaremos esta sección antes de activarla y te pediremos tu autorización.

**Atribución entre páginas (16/12/2026):** los `utm_*` y el host de procedencia se conservan en el `sessionStorage` de la pestaña desde la página de llegada hasta el envío del formulario (`public/scripts/attribution.js`). Son solo datos de campaña, sin datos personales, y se borran al cerrar la pestaña. **Jurídica aprobó la sección 8 con este párrafo adicional (informado por Antonio el 16/12/2026):** «Para saber por qué campaña o sitio llegaste a nosotros, guardamos de forma temporal en tu navegador, solo mientras dura tu visita, el nombre de la campaña y el sitio de procedencia, sin datos que te identifiquen. Se borra al cerrar la pestaña.» Ya está en el respaldo del código y en la guía `docs/guias-antonio/E-2d-publicar-politica-v1-3.md`; falta crearla en el Studio el día del token.

### Resultado del lote del 16/12/2026 (ítems de Claude)

Trabajado en ramas aparte por subagentes, integrado en `mejoras/salida` y publicado en `desarrollo` (`5a98f0e`, más el e2e de atribución). **Nada de esto está en `main` ni en producción.**

- **A-4 / A-3 (marca):** las seis imágenes OG (`og-default`, `home`, `nosotros`, `servicios`, `proyectos`, `contacto`) y la portada del PDF usan el logo nuevo. `og-default.png` ahora la genera `npm run og:generate`.
- **E-3 / D-10 (leads):** cada lead puede guardar `pageOrigin`, `referrerHost`, `utmSource`, `utmMedium` y `utmCampaign` (opcionales, sin datos personales); el aviso al dueño trae la línea «Origen» y el acuse incluye el enlace al portafolio. Comprobado con un lead real en `development` (producción = 0 leads). Limitación: los UTM solo se capturan si el formulario se abre con la URL que los trae; no se conservan al navegar antes (se arregla con `sessionStorage` si se pide).
- **SEO:** redirecciones `/index`, `/experiencia` y `/alianzas` (antes daban 404, error mío en la verificación del 15/12), `@id` de Organization, `og:image:alt`, logo cuadrado en JSON-LD, canonical de versiones de la política, `lastmod` en el sitemap (fecha del build), títulos de `/blog` y `/contacto`, caché de imágenes y avisos de build si indexación y dominio no coinciden.
- **Auditoría (`AUDITORIA-PRESALIDA.md`):** 0 críticos, 3 altos, 5 medios, 6 bajos. **Abiertos para decidir:** autorización escrita de los nombres de terceros en `/proyectos`; prueba de entrega de `datos@arenait.co`; cifra «12 horas a 30 minutos» (sitio y PDF); nombres de productos Bizagi («AI Agents, AI Workers, Ask Ada»); teléfono y WhatsApp definitivos. `npm audit --omit=dev`: 25 avisos (11 altos, 14 moderados, ninguno crítico), todos en la cadena del CLI de Sanity, `wrangler`/`miniflare` o la de build de Astro; ninguno en el código del Worker.
- **Documentos operativos (H-5, E-7):** `RUNBOOK-INCIDENTES.md`, `docs/UTM.md` y las guías `docs/guias-antonio/` (D-1, D-4, E-2b, E-5, D-9). Quedan «por confirmar» el canal de contacto con el dueño, si `www` está con proxy, y los textos exactos de los paneles de Cloudflare.
- **Verificación en dev:** `verify-live` 62 ✔, 0 ⚠, 0 ✘; QA con Go técnico (lint, check, 177 pruebas unitarias, build, 23 e2e + 3 nuevos de atribución, consola sin violaciones de CSP en escritorio y 375 px); Lighthouse móvil 100/100/100 con CLS 0 en 9 rutas y axe con 0 violaciones en 20 cargas (sin regresiones frente al 24/11/2026). SEO 69 en dev por el `noindex` deliberado.
- **Sin verificar:** producción en su dominio, Turnstile con carga real en Lighthouse, datos de campo, criterios manuales de accesibilidad (lector de pantalla, teclado, 320 px) y el contraste de zonas que axe dejó «incomplete» en la home.
- **Pendiente de este bloque:** páginas por servicio (mejora SEO de más impacto, para después del lanzamiento y con contenido nuevo en Sanity), titulares con «a la medida» y «Bizagi» y descripciones diferenciadas (se editan en el Studio), enlaces internos en los artículos y nuevos artículos propuestos.

## 8. Fase F — Ensayo general (D-1)

- [ ] **F-1** Repetir en dev la secuencia completa del Día D hasta donde no afecte producción (variables, build, pruebas) y medir cuánto tarda cada paso (la construcción tarda unos minutos).
- [ ] **F-2** Confirmar la ventana con el cliente y con quien responde los leads; avisar quién está disponible durante el corte.
- [ ] **F-3** Tener a mano: registros DNS anotados (D-1), acceso a Cloudflare, Sanity, Resend, GitHub, el teléfono para 2FA y este documento.
- [ ] **F-4** Reunión corta de Go/No-Go (criterios de la sección 1) y registro de la decisión.

## 9. Día D — Runbook

Registrar hora de inicio y de cada paso en la bitácora (sección 15).

1. [ ] Verificar los criterios Go (sección 1) y que no hay compilaciones en curso.
2. [ ] Cloudflare → variables de compilación: `PUBLIC_SITE_URL=https://arenait.co` y `PUBLIC_ALLOW_INDEXING=true`. Reintentar la construcción desde `main` (commit etiquetado). Esperar a que termine sin errores.
3. [ ] Asociar `arenait.co` al Worker (Domains & Routes → Custom domain). Si el apex ya tiene un registro o una regla de redirección, resolver el conflicto según el inventario D-2 (por confirmar el comportamiento exacto en el panel).
4. [ ] Crear la regla de redirección `www.arenait.co/*` → `https://arenait.co/$1` (301, conserva query). Confirmar que el sitio anterior sigue disponible por su origen para la reversión.
5. [ ] Confirmar SSL/TLS (modo Full/Full strict), certificado emitido y HSTS sin `includeSubDomains`.
6. [ ] `npm run verify:live -- https://arenait.co --prod` → debe terminar sin ✘ (indexación activa, canonical, sitemap, cabeceras, versión de la política, 0 leads públicos).
7. [ ] Probar redirecciones del sitio anterior: muestreo de las URLs mapeadas en D-3 (esperado 301 y destino 200).
8. [ ] Prueba real del formulario en el dominio final (captcha, lead, aviso al cliente, acuse al visitante). Borrar el lead de prueba.
9. [ ] Navegador: consola sin violaciones de CSP, menú móvil, banner de cookies, analítica según DEC-3, 404, `/admin` con sesión (CORS de Sanity y Turnstile con el dominio final).
10. [ ] Confirmar que `dev.arenait.co` ya lo sirve el Worker de pruebas (D-14), con `Disallow: /`, `noindex` y la cabecera `X-Robots-Tag`.
11. [ ] Search Console: verificar propiedad y enviar `sitemap-index.xml`; solicitar la indexación de la home.
12. [ ] Lighthouse y axe sobre el dominio final; comparar con la medición del 24/11/2026 y registrar.
13. [ ] Comunicar al cliente: sitio publicado, qué se verificó, cómo reportar fallos. (Revisión de una persona designada por Arena IT o Antonio antes de enviar.)
14. [ ] Actualizar `PLAN-PRODUCCION.md`, `CONTEXT.md` y `BACKLOG.md` con el estado real y la hora del corte.

**Criterios para detener y revertir durante el corte:** el formulario no guarda o no notifica; errores 5xx en páginas principales; certificado inválido; violaciones de CSP que rompen el sitio; redirecciones en bucle; correo del dominio afectado.

## 10. Reversión

- **Disparadores:** los de la sección 9 o cualquier hallazgo crítico en las primeras 24 horas.
- **Pasos:** (1) desasociar el dominio del Worker o restaurar los registros/reglas DNS anotados en D-1 (el TTL de 5 min lo hace rápido); (2) poner `PUBLIC_ALLOW_INDEXING=false` y reconstruir si ya se envió el sitemap; (3) retirar el 301 de `dev`; (4) avisar al cliente; (5) registrar causa y corrección antes de reintentar.
- **No se retira el sitio anterior de `www`** hasta confirmar el lanzamiento (DEC-6).
- Los leads recibidos mientras estuvo activo están en Sanity: no se pierden con la reversión.

## 11. Verificación posterior inmediata (D+0, mismo día)

- [ ] Cada ruta responde 200 (o 301/404 esperado): inicio, servicios (13), proyectos y detalle, nosotros, blog (2), contacto, política, 404, `robots.txt`, `sitemap-index.xml`, `portafolio-arena-it.pdf`.
- [ ] `robots.txt` permite el rastreo y no expone `/admin` ni `/api`; el sitemap no contiene `/admin` ni borradores.
- [ ] Cabeceras: CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, X-Content-Type-Options.
- [ ] Favicon y apple-touch-icon se ven en pestañas y al guardar en pantalla de inicio; el logo se ve bien en encabezado, menú móvil y pie.
- [ ] Imágenes OG correctas al compartir en LinkedIn, WhatsApp y Slack (cachés de las redes pueden tardar; usar sus depuradores).
- [ ] Correo del dominio (MX) sigue funcionando: enviar y recibir una prueba a `datos@arenait.co` y a la cuenta del cliente.
- [ ] Cloudflare: logs del Worker sin errores; el Worker responde desde el dominio y no desde `workers.dev`.
- [ ] Analítica registrando (si se activó).

## 12. Seguimiento (D+1 a D+30)

- [ ] **D+1:** revisar logs del Worker (respuestas `201` en `/api/leads`, errores 4xx/5xx), bandeja del cliente y spam, cobertura en Search Console. *(lista paso a paso en `docs/guias-antonio/D1-revision-18-12-2026.md`)*
- [ ] **D+3:** primeros datos de analítica; corregir enlaces rotos reportados; confirmar que el cliente recibe y responde los leads.
- [ ] **D+7:** línea base de métricas; reportes DMARC; segunda prueba de correo (DKIM propio en PASS); retirar el sitio anterior de `www` si el cliente confirma.
- [ ] **D+14:** si los reportes DMARC salen limpios, subir DMARC a `quarantine`. Revisar cobertura de indexación y consultas.
- [ ] **D+30:** informe de resultados (visitas, conversión, consultas), revisión de Lighthouse/axe, `npm audit`, vencimientos (dominio, certificados, planes), y decisión sobre experimentos de conversión y casos autorizados nuevos.
- [ ] **D+30 (Sanity):** evaluar la actualización de `sanity` 6.24.0 → 7.1.0 (salto de versión mayor). Se prueba primero en la rama `desarrollo` contra el dataset `development`: `npm run lint`, `npm run check`, pruebas unitarias, build y `verify-live --dataset=development`. Solo se lleva a `main` si todo pasa. No se hace antes de la salida.
- [ ] **D+30 (dependencias):** subir `eslint` (arrastra `cross-spawn` 7.0.6, avisos de inyección de comandos en Windows; es la única crítica de `npm audit`, solo en herramientas de desarrollo, no en producción ni en `--omit=dev`) en una rama aparte, junto con la revisión de Sanity 7.x, y repetir `npm audit` y el panel de Dependabot de GitHub (reporta 38 frente a 32 de `npm audit`; comprobar la diferencia). Sin `npm audit fix --force`. Evaluado el 18/12/2026.
- [ ] **D+30 (Vercel residual):** el origen CORS administrado `https://arenait.vercel.app` (Sanity → API → CORS) pertenece a un Studio desplegado; revisar en Sanity → Studios y retirarlo si ya no se usa.
- [ ] **Recurrente:** `npm audit` mensual; revisión de contenido trimestral; actualización de dependencias; prueba del formulario mensual.

## 13. Entrega, operación y propiedad

- [ ] **H-1 (C + A)** Definir titularidad y traspaso (DEC-10) de: cuenta de Cloudflare y DNS, repositorio de GitHub (hoy `aalmonacid/arenait`, repo público), organización de Sanity, cuenta de Resend, registrador del dominio. Dejar por escrito quién paga qué y cuándo renueva cada servicio (valores y fechas por confirmar; no se asumen).
- [x] **H-2 (A)** Garantizar que el cliente no depende de una sola persona: segundo administrador en Cloudflare, Sanity, GitHub y Resend; contactos de recuperación. *(17/12/2026: confirmado por Antonio junto con C-3)*
- [ ] **H-3 (A)** Documentos de entrega (`dossier/entrega/`, `GUIA-HABILITACION.md`): completar los campos `[POR DEFINIR]` y actualizar a la versión del lanzamiento (logo, analítica, dominio final). *(17/12/2026: los documentos 01 a 05 y el índice de `dossier/entrega/` se actualizaron a la versión 4.0 con el estado técnico real (dominio, Search Console, Web Analytics, WAF, tokens, política v1.3 y evidencias de producción en el checklist). Quedan los campos de negocio `[POR DEFINIR]` (titulares, planes y costos, vencimientos, contactos y términos de soporte); lista en `docs/guias-antonio/H-3-campos-por-completar.md`)* *(18/12/2026: `GUIA-HABILITACION.md` actualizada (token `arenait-prod-write`, widget `Arenait-PRD-Contacto`, error 401 «Session not found», decisiones de Bot Fight Mode, `no-transform` y Web Analytics manual, y «Al lanzar» marcado como ejecutado))* *(18/12/2026: respuestas de Antonio aplicadas a los documentos 02 a 05; quedan 6 datos en `docs/guias-antonio/H-3-campos-por-completar.md`) 18/12/2026: paquete consolidado `PaqueteEntrega-ArenaIT-v4.0` (HTML y PDF de 23 páginas, con las 6 capturas del Studio, valor propuesto del soporte y fecha de aceptación prevista 21/12/2026) y PDF individuales en `dossier/entrega/pdf/` (carpeta ignorada por git); el índice incluye los resultados públicos de PageSpeed (100/100/100/100 móvil y escritorio) y GTmetrix (A, 100 %/99 %) del 18/12/2026.*
- [ ] **H-4 (A)** Capacitación al cliente en el Studio: editar textos, publicar un caso (con autorización), ver y atender leads, qué dispara una nueva publicación (webhook). *(18/12/2026: guion de la sesión preparado en `docs/guias-antonio/H-4-guion-capacitacion.md`; falta realizar la sesión y registrar fecha y asistentes)*
- [x] **H-5 (A)** Runbook de incidentes (una página): sitio caído, formulario no envía, correo no llega, error en Studio, compilación fallida; a quién llamar y dónde mirar.
- [ ] **H-6 (A/C)** Acuerdo de soporte posterior al lanzamiento (garantía de correcciones, tiempos, qué es cambio de alcance). Se cierra con el cliente; no se define aquí.
- [x] **H-7 (CL)** Actualizar `AGENTS.md`, `CONTEXT.md`, `BACKLOG.md` y `PLAN-PRODUCCION.md` tras el lanzamiento y cerrar el repositorio como línea base (`v1.0.0`). *(17/12/2026: `AGENTS.md`, `CONTEXT.md`, `BACKLOG.md` y `PLAN-PRODUCCION.md` actualizados; línea base etiquetada como `v1.1.0` (ya existían `v1.0.0` a `v1.0.2` de agosto))*
- [ ] **H-8 (A)** Confirmar que el repositorio público no contiene secretos, borradores de clientes ni datos personales (`git grep` y revisión del historial relevante) antes de dejarlo así de forma permanente. *(16/12/2026, revisión parcial de Claude: sin tokens, claves ni cadenas de conexión en los archivos rastreados (solo el marcador de `.env.example`); correos personales solo de ejemplo en pruebas. **Hallazgo:** `src/lib/content.test.ts` traía en una expresión regular los nombres de clientes pendientes de autorización, y esos nombres siguen en el historial público de git (commit del portafolio básico). Corregido hacia adelante: la prueba ahora lee los nombres del archivo local ignorado. Limpiar el historial (reescribirlo con force push sobre un repositorio público) es decisión de Antonio y del cliente; sin eso los nombres quedan visibles en commits antiguos. El HTML del portafolio no trae nombres de cliente, solo títulos genéricos por sector. Falta revisar el historial por secretos antiguos con una herramienta dedicada.)* *(**17/12/2026, historial reescrito y publicado:** se reemplazaron por `[reservado]` los nombres de los clientes pendientes de autorización y de un intermediario en todo el historial de `main`, `desarrollo` y las etiquetas `v1.0.0` a `v1.0.2` (150 commits; 0 coincidencias en árboles y mensajes; los árboles de `desarrollo` y de las etiquetas quedan idénticos). Los commits cambian de hash y el commit inicial pierde la firma «Verified» de GitHub. Se respaldó el historial original en un archivo `.bundle` fuera del repositorio (contiene los nombres: guardarlo en un lugar privado). **Pendiente:** (1) reactivar el ruleset de `main`; (2) pedir a GitHub Support que purgue los commits antiguos, que siguen accesibles por su SHA y por las referencias `refs/pull/1` a `refs/pull/4` de los PR cerrados, y las vistas en caché; (3) la alternativa más drástica es borrar y recrear el repositorio con el mismo nombre, pero obliga a reconectar Cloudflare. Quien ya clonó el repositorio conserva el historial anterior.)* *(18/12/2026, revisión completa de Claude sobre archivos rastreados y el historial de `main` y `desarrollo`: sin tokens, claves ni claves privadas (las coincidencias antiguas eran hashes de integridad de `package-lock.json`); sin `.env` ni archivos privados rastreados; ningún nombre de caso pendiente aparece en el repositorio (el portafolio usa solo sector y descripción); se retiró el correo de Andrés Arenas de `GUIA-HABILITACION.md` y de este plan. Queda abierta la purga de commits antiguos y `refs/pull/*` en GitHub Support, y el teléfono de WhatsApp del portafolio, que es dato comercial público)*

## 14. Registro de riesgos

| # | Riesgo | Impacto | Mitigación | Dueño |
|---|---|---|---|---|
| R-1 | `dev.arenait.co` queda indexable con la misma compilación | SEO duplicado, pruebas visibles | D-14: segundo Worker de pruebas y `X-Robots-Tag` antes del Día D | A |
| R-2 | Se pierden URLs del sitio anterior | Caída de tráfico orgánico | D-3: inventario y 301 antes del corte | CL |
| R-3 | Conflicto de DNS del apex al asociar el dominio | Sitio caído | Inventario D-1/D-2, TTL 5 min, reversión escrita | A |
| R-4 | Se rompe el correo del dominio (MX/SPF/DKIM) | Pérdida de correos y leads | No tocar MX/TXT; prueba de correo antes y después | A |
| R-5 | Leads llegan a un buzón sin dueño | Leads sin respuesta | DEC-2, prueba real, monitoreo D+1 | C |
| R-6 | Política sin revisión jurídica | Riesgo legal | B-1 y B-3 como condición Go | J |
| R-7 | Analítica incompatible con la CSP o el consentimiento | Medición vacía o violaciones | E-2, E-4 en dev antes del corte | CL |
| R-8 | Dependencia de una sola persona y cuentas personales | Continuidad | H-1, H-2 | A |
| R-9 | Caída o cambio en Sanity, Resend o Cloudflare | Formulario o contenido afectados | Respaldo (D-4), alertas (E-8), runbook (H-5) | A |
| R-10 | Spam al formulario | Ruido y costos | WAF + Turnstile + honeypot; revisar a D+1 | A |
| R-11 | Logo/imágenes OG/PDF inconsistentes | Imagen de marca | A-3, A-4 | CL |
| R-12 | Casos de clientes publicados sin autorización | Legal y reputación | A-9; solo con autorización escrita | C |
| R-13 | Vencimiento del dominio o certificados | Sitio inaccesible | D-6, E-8 | A |
| R-14 | Cambios de último momento tras el congelamiento | Regresiones | D-16, CI obligatorio | CL |

## 15. Bitácora del lanzamiento (completar el Día D)

| Hora | Paso | Resultado | Responsable |
|---|---|---|---|
| 17/12/2026 | Política v1.3 publicada en Sanity `production`; `main` actualizado; variables de compilación cargadas | Hecho | Antonio y Claude |
| 17/12/2026 | Dominio `arenait.co` asociado al Worker `arenait`; redirección `www`; SSL Full (strict) | Hecho; `verify-live --prod` 87 ✔, 0 ✘ tras añadir `no-transform` al HTML | Antonio y Claude |
| 17/12/2026 | Prueba real del formulario | Primer intento 401 (token); tras reemplazarlo, guardó el lead y envió el acuse | Antonio |
| 17/12/2026 | Decisión sobre `no-transform` en el HTML | Antonio decide mantenerlo: consola limpia y CSP estricta a cambio de que el HTML no se comprima (33,8 KB frente a unos 7 KB con Brotli). Reevaluar en D+7 | Antonio |
| 17/12/2026 | Etiqueta `v1.1.0` sobre `main` (`7bd234f`) | Creada y subida | Claude |
| 18/12/2026 | Revisión D+1 (parte de Claude y capturas de Antonio) | `verify-live --prod` 87 ✔, 0 ✘; `count(lead)` anónimo = 0 en production y development; `no-transform` activo y sin script `challenge-platform`; `www` y `http` redirigen con 301; certificado vigente hasta 15/02/2027. Search Console: sitemap «Correcto» (9 páginas), indexación de la home solicitada. Web Analytics 24 h: 56 visitas, LCP 756 ms, INP 64 ms, CLS 0. Correo de Andrés confirmado, compilaciones en «Listo», sin incidentes reportados | Claude / Antonio |
| | | | |

## 16. Control de cobertura («que no se escape nada»)

| Área | Cubierta en |
|---|---|
| Decisiones del cliente | 2, 3 |
| Contenido, marca, logo, PDF, OG | 3 (A-3, A-4, A-7) |
| Legal, privacidad, cookies | 4, 7 |
| Seguridad, accesos, secretos, WAF | 5 |
| DNS, dominio, SSL, redirecciones, SEO | 6, 9, 10, 11 |
| Correo (SPF/DKIM/DMARC, destino de leads) | 5 (C-12), 6 (D-12, D-13, D-23) |
| Sanity (CORS, webhook, privacidad, respaldo) | 5 (C-5), 6 (D-4), 9 |
| Calidad (pruebas, rendimiento, accesibilidad) | 6.3, 11 |
| Analítica y medición | 7, 12 |
| Monitoreo y alertas | 7 (E-8), 13 (H-5) |
| Entrega, titularidad, capacitación, soporte | 13 |
| Reversión | 10 |
| Riesgos | 14 |

Si aparece un área nueva durante la preparación, se agrega aquí y en su fase antes de continuar.
