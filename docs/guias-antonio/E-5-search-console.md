# E-5 — Google Search Console

Hacerlo el Día D (después de asociar el dominio y verificar con `verify:live`).

1. Entrar a Search Console -> **Agregar propiedad** -> **Dominio** -> `arenait.co`.
2. Copiar el registro **TXT** de verificación que indica Google.
3. Cloudflare -> DNS -> Records -> Add record: tipo TXT, nombre `@`, contenido el valor de Google. Agregarlo como registro **nuevo**; no editar ni borrar los TXT existentes (SPF, DMARC).
4. Volver a Search Console -> **Verificar** (puede tardar unos minutos).
5. **Sitemaps** -> enviar `sitemap-index.xml`.
6. **Inspección de URLs** -> `https://arenait.co/` -> **Solicitar indexación**.
7. Antes, confirmar que `PUBLIC_ALLOW_INDEXING=true` en `arenait` y que `robots.txt` permite el rastreo.
8. Revisar cobertura en D+1 y D+14.
