# D-9 — Redirección de `www` a `arenait.co`

Parte del Día D (paso 4). El sitio anterior de `www` (GitHub Pages) no se retira hasta confirmar el lanzamiento.

1. Cloudflare -> `arenait.co` -> **Rules** -> **Redirect Rules** -> crear regla.
2. Condición: el nombre de host es igual a `www.arenait.co`.
3. Acción: redirección dinámica, expresión `concat("https://arenait.co", http.request.uri.path)`; código **301**; marcar **Preserve query string** (conservar la consulta).
   Equivalente con patrón: `www.arenait.co/*` -> `https://arenait.co/${1}`.
4. Asegurar que `www` tenga un registro DNS con proxy activo (nube naranja); si no, la regla no se aplica. Por confirmar cómo está hoy el registro de `www`.
5. Guardar y comprobar:
   ```
   curl -sI "https://www.arenait.co/servicios?utm_source=prueba"
   ```
   Esperado: `301` y `location: https://arenait.co/servicios?utm_source=prueba`.
6. Probar también la home y una ruta antigua mapeada en D-3.
7. Reversión: desactivar la regla (plan, sección 10).
