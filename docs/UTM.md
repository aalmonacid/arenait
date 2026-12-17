# Convención UTM — Arena IT (E-7)

Objetivo: saber de dónde llega cada consulta del formulario. Úsala en enlaces a `https://arenait.co` puestos en correos, firmas, redes y mensajes. **No** uses UTM en enlaces internos del propio sitio.

## Parámetros

Siempre en minúsculas, sin espacios ni tildes, con guion medio para separar palabras.

| Parámetro | Qué indica | Valores permitidos |
|---|---|---|
| `utm_source` | Dónde está el enlace | `linkedin`, `firma-correo`, `correo`, `whatsapp`, `facebook`, `instagram`, `x`, `youtube`, `directorio`, `evento` |
| `utm_medium` | Tipo de canal | `social`, `email`, `mensaje`, `referido`, `impreso` |
| `utm_campaign` | Iniciativa concreta | Texto corto libre en minúsculas, p. ej. `lanzamiento-2026`, `bizagi-ia`, `portafolio` |

Nuevos valores de `source` o `medium`: agregarlos a esta tabla antes de usarlos, para no dispersar los reportes.

## Ejemplos

- Firma de correo: `https://arenait.co/?utm_source=firma-correo&utm_medium=email&utm_campaign=firma`
- Publicación en LinkedIn: `https://arenait.co/servicios?utm_source=linkedin&utm_medium=social&utm_campaign=lanzamiento-2026`
- Envío a clientes: `https://arenait.co/contacto?utm_source=correo&utm_medium=email&utm_campaign=portafolio`
- WhatsApp: `https://arenait.co/?utm_source=whatsapp&utm_medium=mensaje&utm_campaign=lanzamiento-2026`

## Cómo se guardan en cada lead

Al enviar el formulario, el lead guarda `pageOrigin` (la página del formulario), `referrerHost` (solo el host del sitio de procedencia) y `utmSource`, `utmMedium` y `utmCampaign`. No se guardan datos personales adicionales.

**El enlace puede llevar a cualquier página** (desde el 17/12/2026): al llegar con `utm_*` o desde otro sitio, `/scripts/attribution.js` guarda esos datos en el `sessionStorage` de la pestaña, y el formulario los envía aunque la persona llegue a `/contacto` navegando. Reglas: una llegada nueva con `utm_*`, o desde otro sitio, reemplaza lo guardado; la navegación interna no lo cambia; los `utm_*` de la propia URL de `/contacto` mandan. Se borra al cerrar la pestaña. Si la persona llegó sin UTM, esos campos quedan vacíos.

## Cómo leerlos en el Studio

1. Entrar a `https://arenait.co/admin`.
2. Abrir **Leads** y seleccionar una solicitud.
3. Revisar `utmSource`, `utmMedium`, `utmCampaign`. Si no aparecen, el esquema aún no está desplegado en producción (por confirmar).
4. Para contar por campaña: pestaña Vision del Studio (si está habilitada, por confirmar) con una consulta GROQ como `*[_type=="lead" && utmCampaign=="lanzamiento-2026"]`.

Cloudflare Web Analytics también agrupa visitas por referente y UTM; los leads de Sanity siguen siendo la fuente de verdad de conversión.
