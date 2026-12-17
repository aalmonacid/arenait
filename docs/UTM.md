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

Al enviar el formulario, el sitio guarda en el lead los campos `utmSource`, `utmMedium` y `utmCampaign` (por confirmar el momento exacto de captura: el implementador está agregándolos). Si la persona llegó sin UTM, quedan vacíos. No se guardan datos personales adicionales.

## Cómo leerlos en el Studio

1. Entrar a `https://arenait.co/admin`.
2. Abrir **Leads** y seleccionar una solicitud.
3. Revisar `utmSource`, `utmMedium`, `utmCampaign`. Si no aparecen, el esquema aún no está desplegado en producción (por confirmar).
4. Para contar por campaña: pestaña Vision del Studio (si está habilitada, por confirmar) con una consulta GROQ como `*[_type=="lead" && utmCampaign=="lanzamiento-2026"]`.

Cloudflare Web Analytics también agrupa visitas por referente y UTM; los leads de Sanity siguen siendo la fuente de verdad de conversión.
