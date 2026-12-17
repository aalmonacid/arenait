# E-2d — Publicar la política de datos v1.3 en el Studio

> La v1.3 ya está en el código como respaldo (`src/lib/content/privacyPolicy.ts`, rige desde 22/12/2026), pero **el público ve lo que haya en Sanity**: mientras el dataset tenga versiones completas, el respaldo se ignora. Por eso hay que crear la v1.3 en el Studio. Texto aprobado por jurídica el 16/12/2026 (según Antonio). Incluye el párrafo sobre el guardado temporal de la campaña, que jurídica aprobó el 16/12/2026 (según Antonio).

## Cuándo

- **Producción:** el mismo día en que cargas `PUBLIC_CF_ANALYTICS_TOKEN` en el Worker `arenait` (Día D). La v1.3 dice que el sitio usa Web Analytics; no debe publicarse antes de que sea cierto, ni después de que el token esté activo. Orden del runbook: política primero (paso 2), token en la compilación del paso 3.
- **Pruebas:** puedes hacerlo antes, en el dataset `development` (`https://dev.arenait.co/admin`), para ensayar. En dev no hay analítica, así que ahí la v1.3 es solo un ensayo de la mecánica.

## Pasos

1. Abre el Studio del dataset correspondiente e inicia sesión.
2. **Política de datos (versión) → Crear nuevo.** (Es más rápido duplicar la 1.2: menú ⋯ → Duplicar, y luego cambiar solo lo de abajo.)
3. Campos:
   - **Versión:** `1.3`
   - **Rige desde:** la fecha del Día D (prevista 22/12/2026). Si pones una fecha futura, la página de la versión avisa «aún no rige» y la vigente sigue siendo la 1.2 hasta ese día (el sitio se recompila al publicar, no a medianoche: si la fecha es futura, recompila ese día con *Retry build*).
   - **Nota interna:** `La sección 8 describe la medición de visitas con Cloudflare Web Analytics, que no usa cookies ni almacenamiento local, reitera que no hay cookies de publicidad ni de seguimiento entre sitios e informa del guardado temporal, mientras dura la visita, de la campaña y el sitio de procedencia.`
   - **Responsable del tratamiento:** igual que la 1.2 (ARENA IT SAS, NIT 900.604.701-2, Bogotá D.C., Colombia, `datos@arenait.co`).
   - **Secciones:** las mismas de la 1.2, **salvo la 8**: cambia el título a `8. Cookies y medición`, deja el ancla `cookies` y reemplaza el texto por estos dos párrafos:

> Este sitio usa únicamente cookies propias esenciales, necesarias para su funcionamiento básico. Para entender cuántas personas visitan el sitio y cómo se comporta, usamos Cloudflare Web Analytics, que mide visitas y rendimiento de forma agregada, no usa cookies ni almacenamiento local en tu dispositivo y no te identifica individualmente. No usamos cookies de publicidad ni de seguimiento entre sitios. Si incorporamos otra herramienta que use cookies no esenciales, actualizaremos esta sección antes de activarla y te pediremos tu autorización.
>
> Para saber por qué campaña o sitio llegaste a nosotros, guardamos de forma temporal en tu navegador, solo mientras dura tu visita, el nombre de la campaña y el sitio de procedencia, sin datos que te identifiquen. Se borra al cerrar la pestaña.

4. **Publish.** Esto dispara el webhook de ese dataset y recompila el sitio (1–2 minutos).

## Comprobar

```powershell
node scripts/verify-live.mjs https://arenait.co --prod
```

- `Versión vigente de la política: 1.3` y `data-policy-version` igual en `/contacto`.
- En `/politica-de-tratamiento-de-datos` la sección 8 es la nueva y `#cookies` sigue funcionando (el banner enlaza a esa ancla).
- La v1.2 sigue disponible en `/politica-de-tratamiento-de-datos/version-1-2`: es el texto que aceptaron los contactos anteriores. No la borres.
