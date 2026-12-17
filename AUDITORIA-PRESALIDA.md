# Auditoría previa a la salida — Arena IT

Fecha: 16/12/2026. Rama `lote/auditoria`. Alcance: A-5, A-7, A-8, D-8, C-10 de `PLAN-SALIDA-PRODUCCION.md`.

Método: `npm run build` local (sin `.env`, sin `PUBLIC_ALLOW_INDEXING` ni `PUBLIC_SITE_URL`; el build leyó el dataset público `production`), revisión de los 12 HTML de `dist/client/`, `git grep` sobre el código, y consulta anónima de solo lectura a `https://xbayv7k2.apicdn.sanity.io/v2025-01-01/data/query/production` (31 documentos de contenido; sin leads). Sin tokens, sin escritura en Sanity, sin tocar Cloudflare.

## Resumen

| Severidad | Cantidad |
| --------- | -------- |
| Crítico   | 0        |
| Alto      | 3        |
| Medio     | 5        |
| Bajo      | 6        |

Estado: no hay bloqueantes de código. Los tres hallazgos altos son verificaciones de negocio/configuración que deben cerrarse antes de abrir al público. `npm run lint` y `npm run test:unit` pasan (ver final).

## Hallazgos

### Altos

**H-1. Correo de derechos ARCO `datos@arenait.co` debe existir y recibir correo antes de salir.**
Aparece en la política vigente (documento Sanity `privacyPolicy-1-2`, campo `responsible.rightsChannel`) y en el respaldo `src/lib/content/privacyPolicy.ts:128,140`. `scripts/verify-live.mjs:377` lo exige. El comentario del código dice que "el cliente debe crear" el buzón. Es el único canal publicado para ejercer derechos sobre datos personales (Ley 1581/2012). Corrección: crear y probar el buzón (enviar y recibir), o cambiar el valor en el Studio.

**H-2. Terceros e instituciones nombrados en `/proyectos` sin constancia de autorización en el repositorio.**
Hallazgo de verificación, no de código. Conviene confirmar que la autorización escrita cubre cada caso publicado:
- Proyectos con `authorization: "autorizado"` (cliente nombrado): `project-aplicacion-movil-gestion-ganadera` y `project-sistema-nube-taurusweb-ovisweb` (publicados).
- El campo `intermediary` muestra un intermediario nombrado en varios proyectos publicados (`src/lib/content/projects.ts:22,43,63` y siguientes; mismo valor en Sanity). Nombrar a un intermediario es nombrar a un tercero. Confirmar con quién corresponda que puede mostrarse.
- `project-implementacion-procesos-bizagi-entidades-publicas` (`authorization: "entidad-publica"`): el campo `client` es genérico, pero el texto "Qué hicimos" (`src/lib/content/projects.ts:29`) nombra tres entidades públicas concretas. Es contradictorio con un caso presentado como genérico. Corrección: o se confirma que son públicas y citables, o se reescribe de forma genérica en el Studio y en el respaldo.

**H-3. Indexación y canónico dependen de variables que hoy no están definidas en el build.**
En el build local salen `<meta name="robots" content="noindex, nofollow">` en todas las páginas y `robots.txt` con `Disallow: /` (`src/layouts/BaseLayout.astro:32,83`, `src/pages/robots.txt.ts`). Es correcto para dev, pero en producción hay que definir en el build de Cloudflare `PUBLIC_ALLOW_INDEXING=true` y `PUBLIC_SITE_URL` con el dominio definitivo. Si falta `PUBLIC_SITE_URL`, el canónico, `og:url`, sitemap y JSON-LD salen con el valor por defecto `https://arenait.co` (`astro.config.mjs:11`). El comentario de ese archivo indica que hoy `arenait.co` redirige a `www`: si el dominio final es `www.arenait.co`, los canónicos apuntarían al dominio equivocado. Validar con `npm run verify:live -- --prod` después del deploy.

### Medios

**M-1. La política y el aviso de cookies dicen "no medimos", pero el código ya incluye Cloudflare Web Analytics.**
`src/layouts/BaseLayout.astro:34,293-299` carga el beacon cuando existe `PUBLIC_CF_ANALYTICS_TOKEN`. Textos que lo contradicen en cuanto se active: banner de cookies ("Hoy no utilizamos cookies de analítica", visible en los 12 HTML), `src/lib/content/privacyPolicy.ts:112` y el documento Sanity `privacyPolicy-1-2` ("no usamos cookies de analítica, medición ni publicidad de terceros"). Corrección: o no se define el token en producción, o se publica la versión 1.3 de la política (el anexo de `PLAN-SALIDA-PRODUCCION.md` ya trae el texto propuesto) y se ajusta el banner. Validación jurídica por el área responsable.

**M-2. Cifras de resultado en un proyecto: "cerca de 12 horas a 30 minutos".**
`src/lib/content/projects.ts:182,190`, mismo texto en Sanity (`project-centralizacion-informacion-supermercados`). Es una cifra de rendimiento, no una cifra prohibida de las listas del proyecto, pero debe estar respaldada por el cliente o por registros propios. Confirmar el origen. Misma advertencia para "sin interrupción del servicio" y "entre 2025 y 2026" en `project-migracion-nube-proyecto-bizagi`.

**M-3. Funciones de IA de Bizagi citadas por nombre ("AI Agents, AI Workers, Ask Ada").**
`src/lib/content/services.ts:102` y el servicio Sanity correspondiente. Son nombres de producto de un tercero que dependen de versión y licenciamiento. Verificar vigencia y nombres exactos en la documentación de Bizagi antes de publicar, o reformular en genérico ("funciones de IA de la plataforma, según la versión"). No usa el logo ni la palabra "partner", correcto.

**M-4. Versión histórica 1.1 de la política muestra 4 etiquetas "pendiente de confirmar con el cliente".**
`/politica-de-tratamiento-de-datos/version-1-1` (razón social, NIT, domicilio y canal ARCO, vía `PendingContentTag`; origen `src/components/PolicyView.astro:125,135` con datos del documento `privacyPolicy-1-1`, que no tiene `responsible`). Está en `noindex` y fuera del sitemap, pero es una URL pública enlazada desde la política vigente. La versión vigente (1.2) y el resto de las páginas no tienen etiquetas. La prueba E2E (`e2e/smoke.spec.ts:135`) solo revisa las páginas principales, no esta. Decisión de Antonio: dejarla como historial legítimo, completar los campos en el documento `privacyPolicy-1-1` (con asesoría legal, porque altera una versión histórica) o dejar de publicarla.

**M-5. `PUBLIC_SITE_URL` está bien aplicado en las páginas, pero hay dominios y marca fijos en piezas auxiliares.**
- `src/lib/mailer.ts:85`: el correo al dueño dice "formulario de arenait.co" con el dominio escrito a mano .
- `scripts/verify-live.mjs:20`: `EXPECTED_CANONICAL_ORIGIN = 'https://arenait.co'` fijo; si el dominio final es `www`, `verify:live --prod` dará falsos fallos.
- `scripts/portafolio/portafolio.html:101,207`: "arenait.co" impreso en el PDF del portafolio (`public/portafolio-arena-it.pdf`); se debe regenerar si el dominio cambia.

### Bajos

**B-1. Marca "ArenaIT" en archivos de configuración (no visible al público).** `.env.example:37` (`MAIL_FROM=ArenaIT <contacto@arenait.co>`): si alguien copia el ejemplo literal, los correos salen con remitente "ArenaIT". Debe decir `Arena IT <contacto@arenait.co>` (el comentario de `src/lib/mailer.ts:7` ya lo muestra bien). Los demás usos (`wrangler.jsonc:2`, comentarios de `Icon.astro:4` y `contact.ts:6` citando el nombre del PDF) son válidos. No se corrigió: el archivo está fuera de los permitidos.
**B-2. Comentarios internos de desarrollo se publican en el HTML** (ej. comentario de `src/components/WhatsAppButton.astro:13-16` aparece en cada página; "auditoría a11y 2026-09-04, Épica J"). No es visible ni sensible, pero revela la historia interna. Opcional: usar comentarios de frontmatter.
**B-4. Dos URLs para la misma política.** `/politica-de-tratamiento-de-datos` y `/version-1-2` tienen contenido idéntico con canónicos distintos; ambas versiones están en `noindex` salvo la vigente, así que no hay riesgo real, solo orden.
**B-5. Afirmaciones absolutas.** "Ninguna entrega sale sin pruebas aprobadas" (`src/lib/content/home.ts:63`, `servicesPage.ts:84`) y "resultados medibles" (servicios, `nosotros`). Son compromisos comerciales; confirmar que se pueden sostener. No son cifras ni certificaciones prohibidas.
**B-6. Código muerto con etiqueta pendiente.** `src/pages/_recursos/index.astro:15,97` usa `PendingContentTag` ("Rol objetivo"); por el prefijo `_` no se genera ruta y no aparece en `dist/`. Si algún día se activa, mostraría etiqueta.
**B-7. WhatsApp duplicado.** El número `573002156898` está en `src/lib/contact.ts:11`, `src/lib/content/settings.ts:12` y en `siteSettings` (Sanity). Hoy coinciden. Confirmar con el cliente que es el número definitivo (es el único canal de contacto telefónico visible en las 16 apariciones del botón; no hay teléfono ni correo públicos en el sitio, más allá de `datos@arenait.co` en la política).

## A-5 — Etiquetas pendientes, teléfonos, correos y enlaces

- `[PENDIENTE]` / `PendingContentTag`: 0 apariciones en los HTML de las 8 páginas principales (home, servicios, proyectos, nosotros, contacto, blog + 2 artículos, política vigente, 404). Solo `version-1-1` de la política (M-4). 0 coincidencias de "lorem", "TBD" o "xxx".
- Dataset `production`: 31 documentos, 0 con texto de pendiente ("PENDIENTE", "lorem", "TBD"). Único falso positivo: "solicitud pendiente" en un proyecto (texto legítimo).
- Enlaces: no hay `mailto:` ni `tel:` con valor, ni redes sociales (sin `sameAs`, decisión documentada en `BaseLayout.astro:50`). Un `href="#"` solo aparece dentro del bundle JS del Studio (`VideoPlayer`), no en páginas. Enlaces externos: solo WhatsApp (`wa.me`) con mensaje URL-encodeado correcto.
- Archivo `public/portafolio-arena-it.pdf` existe y está enlazado desde `/nosotros` y `/servicios`.

## A-7 — Ortografía y marca

- Marca visible: 0 apariciones de "ArenaIT"/"Arenait"/"ARENAIT"/"Arena-IT" en HTML generado, JSON-LD, metadatos, pie, `mailer.ts` y `src/lib/content/`. Títulos con patrón `… | Arena IT`; JSON-LD `Organization.name` = "Arena IT"; correos con "Arena IT". El dataset tampoco tiene variantes.
- Tildes y erratas: se revisó el texto de las 12 páginas y los 31 documentos de Sanity con búsquedas de tildes omitidas, palabras repetidas, espacios dobles y signos mal espaciados. Sin hallazgos reales. El único contenido sin tilde son slugs y `value` de formularios (correcto).
- Correcciones aplicadas en `src/lib/content/*`: ninguna (no se encontraron erratas).
- No verificado: no se hizo corrector ortográfico automático con diccionario (no disponible sin instalar dependencias); la revisión fue por patrones y lectura. Recomendable una lectura humana final de las páginas de servicios y de las dos entradas del blog.

## A-8 — Afirmaciones prohibidas y nombres de clientes

- `git grep -i` (código, scripts, e2e, schemas, public): 0 apariciones de ISO 27001/25010, TOGAF, porcentajes de disponibilidad, TCO/ahorros, "partner" ni "Codec". Únicas menciones de ISO 27001 están en pruebas E2E que verifican su ausencia. "SLA" aparece solo como modalidad (`services.ts:247`, `servicesPage.ts:96`, portafolio) sin cifras. "Profesionales certificados en Bizagi" aparece de forma permitida.
- Dataset `production`: mismas búsquedas en los 31 documentos: 0 coincidencias. Único porcentaje/cifra: ver M-2.
- Casos pendientes: la consulta anónima no ve borradores (`drafts.*` = 0), lo que es consistente con "5 pendientes como borradores sin publicar". Los 9 documentos `project` publicados tienen `authorization` en {`autorizado` (2), `anonimo` (6), `entidad-publica` (1)}; ninguno `pendiente`. No se pudo auditar el contenido de los borradores (requiere token; fuera de alcance). Ver H-2 para los publicados con nombre.
- Repositorio: `scripts/seed/private/` y `SiteBenchmark/` no tienen historial en git (`git log --all` vacío) y están en `.gitignore`. Sin patrones de llaves/tokens en `git grep`.

## D-8 — Dominios fijos y `PUBLIC_SITE_URL`

- Canónico, `og:url`, sitemap, `robots.txt` (línea `Sitemap:`) y JSON-LD derivan de `Astro.site` (`astro.config.mjs:11`, `PUBLIC_SITE_URL`). Las 12 páginas en el build tienen canónico coherente; el sitemap lista 9 URLs (sin `/admin`, 404 ni versiones de política). Cero apariciones de `dev.arenait.co`, `www.arenait.co` o `arenait.vercel.app` en `dist/client/**`.
- Dominios fijos en código (excluyendo pruebas): `astro.config.mjs:11` (valor por defecto, ver H-3), `src/lib/mailer.ts:85` (texto del correo), `scripts/verify-live.mjs:20,212,377`, `scripts/portafolio/portafolio.html:101,207`, `src/lib/content/privacyPolicy.ts:128,140` (correo `datos@arenait.co`, ver H-1). En pruebas: `dev.arenait.co` en `leadNotify.test.ts`, `leadValidation.test.ts`, `turnstile.test.ts`, `mailer.test.ts` (aceptable).

## C-10 — `npm audit --omit=dev`

Comando: `npm audit --omit=dev` (también `--json` para el detalle; sin `fix` ni `--force`). Salida resumida: **25 avisos: 11 altos, 14 moderados, 0 críticos**.

| Origen | Paquetes | Severidad | ¿Llega al Worker desplegado? |
| ------ | -------- | --------- | ---------------------------- |
| Cadena del CLI de Sanity | `@sanity/cli`, `@sanity/cli-build`, `@sanity/cli-core`, `@sanity/runtime-cli`, `@sanity/workbench-cli`, `@sanity/workflows-cli`, `@oclif/*`, `@module-federation/*`, `@vercel/frameworks`, `skills`, `tar`, `js-yaml`, `minimatch`, `node-html-parser` | altos y moderados | No. Herramientas de línea de comandos que corren en el equipo de desarrollo/CI. |
| Cadena de Wrangler | `wrangler` (directo), `miniflare`, `@cloudflare/vite-plugin`, `ws` | altos | No. Wrangler es la herramienta de despliegue y emulación local; no se empaqueta en el Worker. |
| Cadena de build de Astro | `astro` (directo), `svgo`, `css-select`, `css-what` | moderados | No en ejecución; se usan al compilar (optimización de SVG). La corrección que sugiere npm es degradar a `astro@5.15.9` (cambio mayor y contrario a `CONTEXT.md`), no recomendable. |

Conclusión: ningún aviso identifica un paquete del código que se ejecuta en el Worker en producción ni de `src/`; todos son de herramientas de build/CLI o de desarrollo local (`wrangler` figura en `dependencies` pero es herramienta, no runtime). Riesgo práctico bajo; las vulnerabilidades (DoS por `ws`, `tar`, `minimatch`, prototype pollution en `js-yaml` al procesar YAML) requieren entrada maliciosa en el equipo de quien construye. Recomendación: no forzar; esperar versiones nuevas de `sanity` y `wrangler` y reevaluar con `npm outdated` en el siguiente ciclo. No se verificó en la práctica el bundle final del Worker (`dist/server`) para descartar al 100 % la inclusión de esos paquetes; se puede confirmar buscando `ws`/`tar` en el bundle.

## Qué debe editar Antonio en el Studio (Sanity, no se escribió nada)

1. `privacyPolicy-1-2` / `privacyPolicy-1-1`: decisiones de M-1 y M-4.
2. `project-implementacion-procesos-bizagi-entidades-publicas`: nombres de entidades en "Qué hicimos" (H-2).
3. Campo `intermediary` de los proyectos con intermediario (H-2).
4. `project-centralizacion-informacion-supermercados` (cifra 12 h a 30 min) y `service` de Bizagi (nombres de funciones de IA), si el cliente no los confirma (M-2, M-3).

## Verificación de calidad

Rama `lote/auditoria`, solo se añadió este archivo.
- `npm run build`: OK (12 páginas, sitemap-index generado).
- `npm run lint`: salida 0, sin errores.
- `npm run test:unit`: 15 archivos, 164 pruebas pasadas.
