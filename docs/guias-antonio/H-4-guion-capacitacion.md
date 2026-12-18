# H-4 — Guion de capacitación en el Studio (Arena IT)

> Sesión de 60 a 75 minutos con quien edite el contenido y quien atienda los contactos. Se hace en **el Studio de producción** (`https://arenait.co/admin`) con la guía `dossier/entrega/01-guia-edicion-contenido.html` abierta; los cambios de práctica se hacen en el **entorno de pruebas** (`https://dev.arenait.co/admin`) para no tocar lo que ven los visitantes. No lleves ni muestres contraseñas, claves ni tokens. Lo revisa una persona de Gattaca antes de usarlo con el cliente.

**Asistentes sugeridos:** Andrés Arenas (gerente) y quien edite contenido; Antonio Almonacid conduce.
**Antes de la sesión:** que cada asistente tenga su invitación a Sanity aceptada y MFA activo; abrir ambos Studios; tener un caso de práctica (inventado) y un artículo de práctica.

| Min | Tema | Qué se hace | Dónde está en la guía |
|---|---|---|---|
| 0–5 | Ingreso y orientación | Entrar a `/admin`, ver los tipos de contenido y distinguir producción de pruebas. | 1 y 2 |
| 5–20 | Editar y publicar | Cambiar un texto de la página de inicio en pruebas, **Publicar**, esperar 1 a 2 minutos y verlo. Explicar que cada publicación recompila el sitio (webhook de Sanity a Cloudflare) y qué hacer si no cambia. | 3 |
| 20–30 | Servicios | Editar un servicio: orden, destacado (máximo 2) e ícono. Los 13 servicios existen; no se borran, se editan. | 2 y 3 |
| 30–40 | Casos de estudio | Crear un caso de práctica **sin cliente nombrado**. Regla: un caso con cliente nombrado solo se publica con autorización escrita; los pendientes siguen como borradores. | 4 |
| 40–47 | Blog | Crear y publicar un artículo de práctica; cómo despublicarlo. | 5 |
| 47–55 | Contactos recibidos | Ver un contacto en el Studio: es solo lectura, con página de origen y campaña. Cómo borrar uno de prueba. Qué llega por correo y qué recibe el visitante. | 2 y runbook, sección de operación |
| 55–62 | Política de datos | Crear una versión nueva con «Rige desde»; la vigente es la de fecha más reciente que no sea futura. Esto lo revisa el área jurídica antes de publicar. | 6 |
| 62–68 | Qué no se edita desde el panel | Dominio, correo, formulario, seguridad y código: se piden a quien administre el sitio. | 8 |
| 68–75 | Cuándo avisar y a quién | Sitio caído, formulario sin enviar, correo que no llega: ver el runbook de incidentes y los contactos de escalamiento. | `RUNBOOK-INCIDENTES.md` |

## Ejercicios de práctica (en pruebas)
1. Cambiar el texto del botón de la portada y verificar el resultado en `dev.arenait.co`.
2. Crear un artículo de práctica, publicarlo y despublicarlo.
3. Abrir un contacto de prueba y borrarlo.
4. Describir en voz alta qué pasa tras pulsar **Publicar** (webhook, compilación, 1 a 2 minutos).

## Criterios de salida
- Cada asistente publicó un cambio en pruebas por sí mismo.
- Saben distinguir producción de pruebas por la dirección.
- Conocen la regla de casos con cliente y que los contactos tienen datos personales (solo lectura y gestión interna).
- Saben dónde está el runbook y a quién avisar.

## Constancia (se completa el día de la sesión)
- Fecha: [POR DEFINIR]
- Asistentes: [POR DEFINIR]
- Observaciones: [POR DEFINIR]
