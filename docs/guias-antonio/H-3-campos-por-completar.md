# H-3 — Campos «[POR DEFINIR]» del dossier de entrega

> Generado el 17/12/2026 desde `dossier/entrega/` (carpeta ignorada por git). Son datos de negocio que no puede inventar nadie del equipo técnico: titulares, planes y costos, fechas de vencimiento, contactos y términos de soporte. **No incluyas contraseñas, claves ni tokens.** Cuando los tengas, se completan en los HTML y se regeneran los PDF.

Los documentos 01, 02, 03, 04 y el índice ya reflejan el estado técnico del lanzamiento del 17/12/2026; lo que falta es solo esto:

## 02 · Inventario de cuentas y accesos

- **GitHub (repositorio aalmonacid/arenait)**: [POR DEFINIR: acordar con Arena IT]; [POR DEFINIR: plan y costo]
- **Cloudflare: Workers (Worker arenait)**: [POR DEFINIR: titular actual]; [POR DEFINIR: acordar con Arena IT]; [POR DEFINIR: plan y costo]
- **Cloudflare: Workers (Worker arenait-dev, entorno de pruebas)**: [POR DEFINIR: acordar con Arena IT]; [POR DEFINIR: plan y costo]
- **Cloudflare: DNS (zona arenait.co)**: [POR DEFINIR: plan y costo]
- **Cloudflare: Turnstile (widget Arenait-PRD-Contacto)**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Cloudflare: Web Analytics (sitio arenait.co)**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Cloudflare: WAF (regla de límite de envíos)**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Sanity (proyecto xbayv7k2, dataset production)**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Resend**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Registrador del dominio .co**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Google Workspace (correo del dominio)**: [POR DEFINIR: titular actual]; [POR DEFINIR: plan y costo]
- **Google Search Console (propiedad de dominio arenait.co)**: [POR DEFINIR: cuenta de Google titular]
- **TURNSTILE_SECRET_KEY**: [POR DEFINIR: fecha]
- **LEAD_NOTIFY_WEBHOOK_URL (opcional)**: [POR DEFINIR: fecha]
- **Enlaces de implementación (Deploy Hook): uno para producción y otro para pruebas**: [POR DEFINIR: fecha]
- **SANITY_API_READ_TOKEN (solo si el dataset pasa a privado)**: [POR DEFINIR: fecha]
- **Todos los titulares al entregar confirmados y con MFA activo**: [POR DEFINIR]
- **Accesos de personas que salen del proyecto retirados**: [POR DEFINIR]
- **Secretos rotados tras el traspaso y cargados por Arena IT**: [POR DEFINIR]
- **Credenciales guardadas en el gestor de contraseñas de Arena IT**: [POR DEFINIR]

## 03 · Runbook de operación

- **Dominio .co: registrador [POR DEFINIR: nombre del registrador], titular [POR DEFINIR: titular], vencimiento [POR DEFINIR: fecha]. Activa la renovación automática y un recordatorio 60 días antes.**: [POR DEFINIR: nombre del registrador]; [POR DEFINIR: titular]; [POR DEFINIR: fecha]
- **Contactos de escalamiento, fila 1 (Operación del sitio, Arena IT)**: nombre, canal y horario [POR DEFINIR]
- **Contactos de escalamiento, fila 2 (Soporte técnico, Antonio Almonacid)**: nombre, canal y horario [POR DEFINIR]
- **Contactos de escalamiento, fila 4 (Área jurídica, datos personales)**: nombre, canal y horario [POR DEFINIR]

## 04 · Checklist de aceptación

- **Con la firma, las partes dejan constancia de que revisaron los criterios anteriores y de que lo que queda como «No cumple» está listado con acción y responsable. Fecha de aceptación: [POR DEFINIR].**: [POR DEFINIR]

## 05 · Soporte y garantía

- **Periodo de garantía: [POR DEFINIR: duración y fecha de inicio, por ejemplo desde la aceptación firmada].**: [POR DEFINIR: duración y fecha de inicio, por ejemplo desde la aceptación firmada]
- **Alcance: corrección de errores del sitio entregado frente a lo descrito en el dossier y en el checklist de aceptación. [POR DEFINIR: detalle del alcance].**: [POR DEFINIR: detalle del alcance]
- **Canal de reporte**: [POR DEFINIR: correo o herramienta de tickets]
- **Horario de atención**: [POR DEFINIR: días y horas]
- **Tiempo de primera respuesta**: [POR DEFINIR: por severidad]
- **Tiempo objetivo de resolución**: [POR DEFINIR: por severidad]
- **Severidades**: [POR DEFINIR: definición: sitio caído, formulario caído, error menor, solicitud de cambio]
- **Contenido nuevo, cambios de diseño y funcionalidades nuevas (se cotizan aparte) [POR DEFINIR: confirmar].**: [POR DEFINIR: confirmar]
- **Cambios hechos por personas de Arena IT o de otros proveedores en el código, el DNS o las cuentas, sin coordinación [POR DEFINIR: confirmar].**: [POR DEFINIR: confirmar]
- **Planes y costos de las plataformas (alojamiento, panel, correo y dominio): los asume Arena IT [POR DEFINIR: confirmar].**: [POR DEFINIR: confirmar]
- **Valor**: [POR DEFINIR: COP, sin IVA; confirmar vigencia del valor de la propuesta original]
- **Contratación**: [POR DEFINIR: fecha]
- **Horas incluidas de ajustes menores**: [POR DEFINIR: horas o alcance]
- **El soporte posterior no está contratado. Si Arena IT lo requiere, puede acordarse como mantenimiento periódico, bolsa de horas o mantenimiento y soporte con acuerdos de nivel de servicio. Modelo elegi**: [POR DEFINIR: definir]

## Quién decide qué

- **Titulares, planes, costos, vencimientos:** Arena IT, con quien administre cada cuenta (Cloudflare, Sanity, Resend, Google Workspace, registrador).
- **Contactos de escalamiento y canal de reporte:** Arena IT y Antonio Almonacid.
- **Garantía, alcance y tiempos (documento 05):** se acuerdan entre Arena IT y Antonio Almonacid; hoy es un borrador sin valor contractual (H-6).
- **Fecha de aceptación y firmas (documento 04):** el día de la reunión de entrega.
