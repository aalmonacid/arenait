# D-4 — Respaldo del dataset de Sanity

**Atención:** el dataset `production` incluye **leads con datos personales**. Guardar el archivo **fuera del repositorio** (que es público) y en almacenamiento acordado con el cliente. Nunca hacer commit del `.tar.gz`.

1. En una carpeta fuera del repo, con sesión iniciada en Sanity (`npx sanity login` si hace falta):
   ```
   npx sanity dataset export production respaldo-production-DD-MM-AAAA.tar.gz
   ```
   Ejecutarlo desde el proyecto para que tome la configuración (`sanity.cli.ts`), pero indicando una ruta de salida fuera del repo.
2. Solo contenido, sin leads: añadir `--types` con la lista de tipos de contenido (sin `lead`). Comprobar la sintaxis exacta con `npx sanity dataset export --help`. Los tipos están en `schemas/`.
3. Verificar que el archivo existe y no está vacío.
4. Moverlo al almacenamiento acordado y borrar copias temporales. Registrar fecha y ubicación en la bitácora (sin rutas con datos sensibles).
5. Repetir después del lanzamiento (plan, sección 6.1).

Confirmar que `.gitignore` no necesita ajuste si el archivo se genera dentro del repo: lo más seguro es no generarlo allí.
