# E-2b — Cloudflare Web Analytics

1. Cloudflare -> **Analytics & Logs** -> **Web Analytics** -> **Add a site**.
2. Dominio: `arenait.co`. Elegir configuración **manual** (no la automática).
3. Copiar el **token** del beacon (no pegarlo en el repositorio ni en chats).
4. Cloudflare -> Workers & Pages -> Worker **`arenait`** (solo producción) -> Settings -> Variables and Secrets -> variable de **compilación** `PUBLIC_CF_ANALYTICS_TOKEN` = el token.
5. **No** definirla en `arenait-dev`.
6. Reconstruir `arenait` (Builds -> reintentar, o un commit en `main`) para que el token se incruste.
7. **Publicar el mismo día la política de privacidad v1.3** en el Studio (E-2d): la v1.2 dice que no hay analítica. Requiere revisión jurídica previa.
8. Comprobar (E-4): en el navegador, consola sin violaciones de CSP, petición a `cloudflareinsights.com` y visitas en el panel (pueden tardar en aparecer).
