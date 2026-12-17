# D-1 — Exportar la zona DNS de `arenait.co`

Objetivo: tener copia de todos los registros antes del corte, para poder revertir. **No modificar MX ni TXT.**

1. Cloudflare -> seleccionar `arenait.co` -> **DNS** -> **Records**.
2. Usar **Export DNS records** (descarga el archivo de zona BIND). El nombre y tamaño del archivo los muestra el navegador antes de guardarlo.
3. Guardar el archivo fuera del repositorio (almacenamiento acordado) con fecha, p. ej. `dns-arenait-co-DD-MM-AAAA`.
4. Tomar una captura de la tabla completa de registros.
5. Anotar aparte, en una lista: MX (correo), TXT (SPF, DMARC, verificaciones), CNAME de Resend, y los registros de `@` y `www` que apuntan a GitHub Pages (relacionado con D-2).
6. Marcar D-1 en `PLAN-SALIDA-PRODUCCION.md`, sección 6.1.

Nota: la zona contiene solo información de DNS, sin secretos; aun así no la subas al repositorio.
