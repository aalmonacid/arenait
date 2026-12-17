# Borrador — aviso al cliente por la salida de `arenait.co`

> **Borrador para revisión.** Lo debe leer y ajustar una persona (Antonio) antes de enviarlo a Arena IT. Los campos entre `[ ]` se completan con datos que no están en el repositorio; no se inventan. Hay dos versiones: la del **aviso previo** (se envía antes del corte) y la de **confirmación** (se envía cuando `verify-live --prod` y la prueba real del formulario den resultado).

---

## 1. Aviso previo (enviar entre el 18 y el 21/12/2026)

**Asunto:** Salida a producción del sitio de Arena IT — martes 22/12/2026

Hola Andrés:

Te confirmo cómo será la salida del sitio nuevo a `arenait.co`, según lo que aprobaste por escrito.

**Cuándo:** el martes 22/12/2026 por la mañana (hora de Bogotá), con una ventana estimada de `[POR DEFINIR tras el ensayo del 21/12: duración]`. Antes del corte hacemos un ensayo general el lunes 21/12.

**Qué cambia:**
- `arenait.co` pasa a mostrar el sitio nuevo (Software, Bizagi e IA). Las direcciones del sitio anterior que conocemos (`/experiencia`, `/alianzas`, `/casos-de-estudio` y similares) redirigen a su página equivalente.
- Los mensajes del formulario de contacto empezarán a llegar a **`[correo del cliente confirmado para MAIL_TO_OWNER]`**. Cada aviso trae el detalle del contacto y una línea «Origen» con la página y, si hubo, la campaña. Quien escribe recibe un acuse de recibo. Por favor revisa también la carpeta de spam la primera semana y avísame si algo no llega.
- Se activa la medición de visitas con Cloudflare Web Analytics y se publica la versión 1.3 de la política de tratamiento de datos, que ya revisó jurídica y que describe esa medición.

**Qué necesito de ti antes del corte:**
1. Confirmar el correo donde quieres recibir los contactos (arriba).
2. `[POR DEFINIR: cualquier acceso o dato pendiente: titularidad de cuentas, administrador de Google Workspace, registrador del dominio]`.
3. Una persona de tu lado disponible el martes por la mañana para responder el primer contacto de prueba y confirmar que lo recibe.

**Si algo sale mal:** el sitio anterior se mantiene disponible y podemos volver a él en minutos. Tomo la decisión de revertir y te aviso de inmediato.

**Después del corte:** el seguimiento de la primera semana (formulario, correo, buscadores, velocidad) y un informe breve.

Cualquier duda me escribes.

`[Firma de Antonio Almonacid]`

---

## 2. Confirmación (enviar cuando el corte esté verificado)

**Asunto:** Sitio publicado en `arenait.co` — verificación del 22/12/2026

Hola Andrés:

El sitio nuevo ya está publicado en `arenait.co`. Esto es lo que verifiqué `[hora]`:

- Las páginas principales cargan por HTTPS, `www.arenait.co` redirige a `arenait.co` y las direcciones del sitio anterior redirigen a su equivalente. `[confirmar con el resultado real de verify-live --prod]`
- El formulario de contacto guardó un mensaje de prueba y el aviso llegó a `[correo]`. `[confirmar con la prueba real; indicar que el mensaje de prueba se borró]`
- La política de datos vigente es la versión 1.3 y el formulario enlaza a ella. `[confirmar]`
- La medición de visitas está activa. `[confirmar cuando aparezcan visitas en el panel]`

**Qué puedes esperar los próximos días:** los buscadores tardan en reindexar el sitio (días o semanas); no es una falla. Te enviaré un resumen a los 7 días.

**Cómo reportarme un problema:** escríbeme a `[correo o canal de soporte acordado]` con la página, la hora y, si puedes, una captura. `[POR DEFINIR: horario y tiempos de respuesta, según el documento de soporte y garantía]`

`[Firma de Antonio Almonacid]`

---

### Notas para quien revisa

- No se prometen cifras de disponibilidad, posicionamiento ni ahorros: no están confirmadas por el cliente (ver `AGENTS.md`).
- No se nombran clientes de `/proyectos` en el correo.
- Los tiempos de ensayo y de ventana se deben medir antes de comprometerlos.
