# Runbook del Día D — salida de `arenait.co`

> Documento operativo para el corte. Es la versión ejecutable de la sección 9 del `PLAN-SALIDA-PRODUCCION.md` (ver ahí la justificación y los riesgos). **No contiene secretos**: solo nombres de variables. Fecha propuesta: **martes 22/12/2026 por la mañana (hora de Bogotá)**, con ensayo general el lunes 21/12. Los tiempos de cada paso están **por medir** en el ensayo.
>
> Responsables: **A** = Antonio (paneles y comandos), **CL** = Claude (verificación y código). Registrar hora y resultado de cada paso en la bitácora del plan (sección 15).

## 0. Antes de empezar (todo debe estar en «sí»)

| # | Condición | Cómo se comprueba |
|---|---|---|
| 1 | Aprobación escrita del cliente archivada (cubre contenido, cifra, terceros, Bizagi y datos del gerente) | Correo en la carpeta de entrega |
| 2 | Política v1.3 aprobada por jurídico y lista para publicar en el Studio | Texto de la sección 8 del anexo del plan (sección 7) |
| 3 | `datos@arenait.co` entrega a una persona real | Prueba del 17/12/2026: llegó bien (según Antonio). Las solicitudes las atiende Andrés Arenas lo antes posible |
| 4 | Segunda prueba de correo con DKIM propio en PASS | Cabeceras del mensaje de prueba |
| 5 | CI de GitHub en verde sobre `main` y compilación de `main` en Cloudflare en verde | GitHub Actions y Workers Builds |
| 6 | DNS de la zona exportado y registros de GitHub Pages anotados (D-1, D-2) | `docs/guias-antonio/D-1-exportar-dns.md` |
| 7 | Respaldo del dataset hecho y guardado fuera del repo (D-4) | `docs/guias-antonio/D-4-respaldo-dataset.md` |
| 8 | Turnstile: `arenait.co` agregado a los hostnames del widget de producción (C-6) | Panel de Turnstile |
| 9 | Secretos del Worker `arenait` cargados (C-4) con `MAIL_TO_OWNER` = cuenta del cliente | Panel del Worker → Variables y secretos de runtime |
| 10 | Sitio creado en Cloudflare Web Analytics y token copiado, **sin cargarlo todavía** (E-2b) | `docs/guias-antonio/E-2b-web-analytics.md` |
| 11 | Token `seed-content` de Sanity revocado (C-1) | Sanity → API → Tokens |
| 12 | Ninguna compilación en curso y ningún cambio pendiente en `main` | Panel de Cloudflare y `git status` |
| 13 | Persona del cliente disponible para responder leads durante el corte | Mensaje de confirmación |

Si cualquiera de 1 a 11 falla, **no se sale** (No-Go). Se registra el motivo y se reprograma.

## 1. Pasos (en este orden)

### Paso 1 — Variables de compilación de producción (A)

En el Worker **`arenait`** → Configuración → Variables y secretos de **compilación** (no las de runtime), definir:

| Variable | Valor |
|---|---|
| `PUBLIC_SITE_URL` | `https://arenait.co` |
| `PUBLIC_ALLOW_INDEXING` | `true` |
| `TURNSTILE_SITE_KEY` | la site key del widget de producción `arenait-contacto` |
| `PUBLIC_CF_ANALYTICS_TOKEN` | el token del sitio de Web Analytics (sale el mismo día, ver paso 3) |
| `PUBLIC_SANITY_DATASET` | sin definir (cae en `production`) |

Revisar además que la rama de producción es `main` y que las compilaciones de ramas de no producción siguen desmarcadas.

### Paso 2 — Publicar la política v1.3 en el Studio (A)

La v1.3 debe quedar **publicada antes de que el token de analítica esté activo en el sitio**. Antes del corte el Worker `arenait` no tiene dominio ni `workers.dev`, así que no hay un `/admin` público de producción. Vías posibles (**por confirmar en el ensayo del 21/12**):

1. **Studio local contra producción:** en el repo, con el dataset por defecto (`production`), ejecutar `npm run dev` y abrir `http://localhost:4321/admin` (el origen `http://localhost:4321` ya está en el CORS de Sanity). Iniciar sesión, crear la versión 1.3 de la política con la sección 8 aprobada y publicarla.
2. **Después de asociar el dominio** (paso 4), hacerlo desde `https://arenait.co/admin`; en ese caso el sitio se recompila con la v1.3 vía el webhook «Republicar sitio» y la analítica debe quedar activa **después** de esa recompilación.

Verificar que la versión vigente es 1.3 y, para que dev no quede desfasado, aplicar el mismo cambio en el dataset `development`.

> Publicar en `production` dispara el webhook «Republicar sitio» y recompila `arenait` con las variables vigentes. Por eso las variables del paso 1 deben estar ya cargadas, y el paso 3 sirve para confirmar esa compilación.

### Paso 3 — Compilar desde `main` (A)

Reintentar la compilación de `main` en el Worker `arenait` (o hacer un push vacío a `main`). Esperar a «Listo». Si falla, **detener** y revisar el log (ver `RUNBOOK-INCIDENTES.md`).

### Paso 4 — Asociar el dominio (A)

Worker `arenait` → Dominios → agregar dominio personalizado `arenait.co`. En el asistente de políticas de bots de IA, **«Búsqueda» no debe quedar en Bloquear** (queremos aparecer en buscadores); entrenamiento y agentes se deciden con el cliente. Si el apex tiene registros apuntando a GitHub Pages, Cloudflare puede pedir resolver el conflicto: usar el inventario del paso previo (D-2) y **no tocar MX ni TXT de correo**.

### Paso 5 — Redirección de `www` (A)

Crear la regla `www.arenait.co/*` → `https://arenait.co/${1}` (301, conservando query). Guía: `docs/guias-antonio/D-9-redireccion-www.md`. El sitio anterior sigue vivo en su origen de GitHub Pages para poder revertir.

### Paso 6 — Certificado y SSL (A)

Confirmar certificado emitido y modo SSL/TLS en **Full (strict)**. HSTS sin `includeSubDomains`.

### Paso 7 — Verificación automática (CL)

```powershell
node scripts/verify-live.mjs https://arenait.co --prod
```

Esperado: **0 ✘** (indexación activa, canonical y sitemap con `arenait.co`, cabeceras, versión de política, 0 leads públicos, y la sección 7: sitio anterior en un salto, `www`→apex con ruta y query, `http`→`https`, PDF). Si hay ✘, **no se continúa**.

### Paso 8 — Prueba real del formulario (A)

En `https://arenait.co/contacto?utm_source=lanzamiento&utm_medium=prueba&utm_campaign=dia-d` enviar un lead de prueba con datos ficticios. Debe llegar el aviso al buzón del cliente (sin `[DEV]`, con la línea «Origen»), el acuse al visitante con el enlace al portafolio y el lead aparecer en Sanity `production`. **Borrar ese lead de prueba** del Studio al terminar.

### Paso 9 — Navegador y analítica (A + CL)

- Consola sin violaciones de CSP en inicio, servicios, proyectos, contacto y blog (escritorio y móvil).
- En Cloudflare → Web Analytics deben aparecer visitas del propio navegador en unos minutos.
- `/admin` abre con sesión y el Studio carga el dataset `production` (CORS y Turnstile del dominio final).

### Paso 10 — `dev.arenait.co` sigue siendo el entorno de pruebas (A + CL)

```powershell
curl.exe -sI https://dev.arenait.co/ | Select-String -Pattern "HTTP/|x-robots-tag"
curl.exe -s https://dev.arenait.co/robots.txt
```

Esperado: 200, `X-Robots-Tag: noindex, nofollow` y `Disallow: /`.

### Paso 11 — Buscadores (A)

Verificar la propiedad en Search Console (TXT en el DNS), enviar `https://arenait.co/sitemap-index.xml` y solicitar la indexación de la home. Guía: `docs/guias-antonio/E-5-search-console.md`.

### Paso 12 — Medición (CL)

Lighthouse y axe sobre `https://arenait.co` y comparación con la medición del 16/12/2026 en dev (rendimiento y accesibilidad esperados sin regresión; SEO debería subir porque ya no hay `noindex`).

### Paso 13 — Etiqueta y comunicación (CL + A)

```powershell
git tag -a v1.0.0 -m "Salida a produccion de arenait.co" ; git push origin v1.0.0
```

Redactar el aviso al cliente (lo revisa una persona antes de enviarlo): sitio publicado, qué se verificó y cómo reportar fallos.

### Paso 14 — Documentación (CL)

Actualizar `PLAN-SALIDA-PRODUCCION.md` (bitácora y casillas), `CONTEXT.md`, `BACKLOG.md`, `PLAN-PRODUCCION.md` y `AGENTS.md` con el estado real y la hora del corte.

## 2. Criterios para detener y revertir

Detener si ocurre cualquiera de estos: el formulario no guarda o no notifica; errores 5xx en páginas principales; certificado inválido; violaciones de CSP que rompen el sitio; redirecciones en bucle; el correo del dominio se ve afectado.

**Reversión (minutos, el TTL es de 5 min):**
1. Quitar `arenait.co` de los dominios del Worker `arenait` y restaurar los registros del inventario D-1 (GitHub Pages).
2. Quitar la regla de redirección de `www` si ya se creó.
3. Poner `PUBLIC_ALLOW_INDEXING=false` y recompilar si ya se envió el sitemap a Search Console.
4. Avisar al cliente y registrar causa y corrección antes de reintentar.

Los leads recibidos mientras estuvo activo están en Sanity y no se pierden con la reversión. No se borra el repositorio ni las Pages del sitio anterior durante 30 días.

## 3. Después del corte

Seguimiento D+1, D+3, D+7, D+14 y D+30 según la sección 12 del plan. Recordatorios:
- **D+1:** revisar respuestas `201` de `/api/leads`, la bandeja y el spam del cliente, y la cobertura en Search Console.
- **D+14:** si los reportes DMARC salen limpios, subir DMARC a `quarantine`.
- **D+30:** evaluar Sanity 7.x en `desarrollo` y retirar el origen CORS de Vercel.
