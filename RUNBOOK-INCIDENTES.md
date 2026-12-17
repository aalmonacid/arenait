# Runbook de incidentes — Arena IT (H-5)

Actualizado: 16/12/2026. Responsable técnico: Antonio Almonacid. Dueño del sitio: Andrés Arenas. Ningún valor de clave va en tickets, correos ni chats: solo nombres de variables.

**Entornos**

| | Producción | Pruebas |
|---|---|---|
| Rama | `main` | `desarrollo` |
| Worker | `arenait` | `arenait-dev` |
| Dominio | `arenait.co` | `dev.arenait.co` |
| Dataset Sanity | `production` | `development` |

Flujo: `desarrollo` -> prueba en `dev.arenait.co` -> fusión a `main`. Ante cualquier fallo, primero confirmar **en qué entorno** ocurre.

## Aviso y escalamiento

1. Antonio diagnostica (primera línea).
2. Si afecta al sitio público, al formulario o al correo de leads: avisar a Andrés Arenas (cliente) con hora de inicio y estado. Canal y teléfono: por confirmar.
3. Registrar causa y corrección en la bitácora (`PLAN-SALIDA-PRODUCCION.md`, sección 15) y en `CONTEXT.md`.

## a) El sitio no responde o da 5xx

1. Probar `https://arenait.co` y una ruta interna; comparar con `dev.arenait.co`.
2. Cloudflare -> Workers & Pages -> `arenait` -> Logs/Observability: buscar excepciones. Revisar Builds: ¿el último despliegue falló o es reciente?
3. Revisar `cloudflarestatus.com` por incidentes de la plataforma.
4. DNS/dominio: que `arenait.co` siga asociado al Worker (Domains & Routes) y el certificado sea válido.
5. Si coincide con un despliegue reciente: **reversión rápida** (abajo).

## b) El formulario no envía o no guarda

Síntoma típico: «No se pudo guardar la solicitud».

1. Reproducir en el navegador con la consola abierta (pestaña Network, `/api/leads`).
2. **Turnstile:** ¿el widget carga? Revisar que `TURNSTILE_SITE_KEY` (compilación) y `TURNSTILE_SECRET_KEY` (runtime) sean del widget del entorno correcto y que el dominio esté en el widget.
3. **WAF / reglas de Cloudflare:** Security -> Events; buscar bloqueos a `/api/leads`.
4. **`SANITY_API_WRITE_TOKEN`:** debe existir como **secreto de runtime en Producción** del Worker (no solo en Vista previa), con permiso de escritura y no revocado.
5. Logs del Worker: un `201` en `/api/leads` indica éxito; 4xx/5xx indican dónde falla.
6. Tras corregir, enviar un lead de prueba y borrarlo en el Studio.

## c) El correo no llega

1. Confirmar primero que el lead **sí se guardó** en el Studio (si sí, el problema es solo el correo).
2. Variables (secretos de runtime): `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER`.
3. **`MAIL_FROM`** debe ser exactamente `Arena IT <contacto@arenait.co>`, **sin comillas** y con el dominio verificado en Resend. El 16/12/2026 un `MAIL_FROM` mal cargado hizo fallar el correo.
4. `MAIL_TO_OWNER` en producción debe apuntar al correo del cliente (en pruebas, al de Antonio).
5. Resend -> Logs: ver si el envío se rechazó (error de remitente, clave inválida) o se entregó (entonces revisar spam del destinatario).
6. Resend -> Domains: SPF y DKIM en «Verified». Revisar también DMARC del dominio en el DNS (`_dmarc`). No tocar MX/TXT sin respaldo D-1.
7. Después de cambiar un secreto, hacer un envío de prueba.

## d) El Studio `/admin` falla

1. **CORS de Sanity** (Sanity -> proyecto -> API -> CORS): deben estar `arenait.co` y `dev.arenait.co` (y `localhost` para desarrollo), con credenciales permitidas. Un dominio nuevo o cambiado sin CORS rompe el Studio.
2. Verificar que el entorno apunte al dataset correcto (`PUBLIC_SANITY_DATASET`).
3. Token/sesión: cerrar sesión y volver a entrar; si el error es de escritura de leads, ver sección b.
4. Consola del navegador: errores de CORS o 401/403 indican la causa.

## e) Falla una compilación en Cloudflare Workers Builds

1. Leer el log de la compilación (Workers & Pages -> Worker -> Builds).
2. **Variables de compilación vs. secretos de runtime:** las `PUBLIC_*` y `TURNSTILE_SITE_KEY` van como variables de **compilación** (se incrustan al construir); `SANITY_API_WRITE_TOKEN`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER` van como **secretos de runtime**. Cambiar una de compilación exige reconstruir.
3. **KV huérfano `*-session` con error 10014 («namespace already exists»):** eliminar el namespace KV huérfano (p. ej. `arenait-dev-session`) en Cloudflare -> Storage & Databases -> KV y reintentar la compilación. Ocurrió el 16/12/2026 en `arenait-dev`.
4. **Comando de despliegue de `arenait-dev`:** debe ser `npx wrangler deploy --config dist/server/wrangler.json --name arenait-dev`. Sin `--name` desplegaría sobre producción.
5. «Could not read file: dist/server/wrangler.json»: la rama de producción configurada no tiene el adaptador de Cloudflare (ver `GUIA-HABILITACION.md`).

## f) Cloudflare avisa que abrirá un PR para poner `"name"` en `wrangler.jsonc`

**NO fusionarlo.** `wrangler.jsonc` fija `arenait` y es la base de producción; ese PR pondría `"arenait-dev"` y renombraría el Worker de producción. Cerrar el PR; el nombre de pruebas se controla solo con `--name arenait-dev` en el comando de despliegue de ese Worker.

## g) Reversión rápida (plan, sección 10)

- **Código malo desplegado:** en Cloudflare -> Worker -> Deployments, volver a una versión anterior (rollback) o revertir el commit en `main` (`git revert`) y dejar que reconstruya. El comportamiento exacto del rollback en el panel: por confirmar.
- **Problema de dominio/DNS:** desasociar `arenait.co` del Worker o restaurar los registros anotados en D-1 (TTL de 5 min). No se retira el sitio anterior de `www` (GitHub Pages) hasta confirmar el lanzamiento.
- **Indexación:** si ya se envió el sitemap, poner `PUBLIC_ALLOW_INDEXING=false` y reconstruir.
- Los leads quedan en Sanity: no se pierden con una reversión.
- Avisar al cliente y registrar causa antes de reintentar.

## Lista de comprobación tras resolver

- [ ] `npm run verify:live -- https://arenait.co --prod` sin ✘ (en pruebas: `node scripts/verify-live.mjs https://dev.arenait.co --dataset=development`).
- [ ] Lead de prueba guardado, aviso y acuse recibidos; lead de prueba borrado.
- [ ] Bitácora actualizada.
