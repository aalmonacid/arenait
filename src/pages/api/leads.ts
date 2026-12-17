import type { APIRoute } from 'astro';
import {
  LEAD_NOTIFY_WEBHOOK_URL,
  MAIL_FROM,
  MAIL_TO_OWNER,
  RESEND_API_KEY,
  TURNSTILE_SECRET_KEY,
} from 'astro:env/server';
import { getSanityWriteClient } from '../../lib/sanityWriteClient';
import { checkRateLimit } from '../../lib/rateLimit';
import {
  MAX_BODY_BYTES,
  isAllowedOrigin,
  isJsonContentType,
  leadDocumentId,
  readBodyWithLimit,
  validateLead,
} from '../../lib/leadValidation';
import { notifyNewLead } from '../../lib/leadNotify';
import { verifyTurnstile } from '../../lib/turnstile';
import { buildCopyEmail, buildOwnerEmail, sendEmail } from '../../lib/mailer';

export const prerender = false;

function json(status: number, payload: Record<string, unknown>, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

export const POST: APIRoute = async (context) => {
  const { request } = context;

  // Solo se aceptan envíos desde este mismo sitio cuando el navegador informa
  // su origen (evita formularios ajenos apuntando a este endpoint).
  if (
    !isAllowedOrigin(
      request.url,
      request.headers.get('origin'),
      request.headers.get('sec-fetch-site'),
    )
  ) {
    return json(403, { ok: false, error: 'Origen no permitido.' });
  }

  if (!isJsonContentType(request.headers.get('content-type'))) {
    return json(415, { ok: false, error: 'El contenido debe enviarse como JSON.' });
  }

  // clientAddress lo resuelve el adaptador (en Cloudflare, de la cabecera
  // cf-connecting-ip). En local
  // (astro dev) cae a la IP del socket. Se accede dentro de un try/catch
  // porque Astro lanza un error si el adaptador en uso no soporta
  // clientAddress; en ese caso (u otro sin IP disponible), 'unknown' agrupa
  // todo ese tráfico bajo una sola clave (best-effort, ver limitación
  // documentada en src/lib/rateLimit.ts).
  let ip: string;
  try {
    ip = context.clientAddress || 'unknown';
  } catch {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  }

  const { limited, retryAfterSeconds } = checkRateLimit(ip);
  if (limited) {
    return json(
      429,
      {
        ok: false,
        error: 'Demasiadas solicitudes desde este origen. Intenta de nuevo en unos minutos.',
      },
      { 'Retry-After': String(retryAfterSeconds) },
    );
  }

  // Tope de tamaño del cuerpo: primero por la cabecera (barato) y luego por el
  // texto realmente leído, porque Content-Length puede faltar o mentir.
  const declaredLength = Number(request.headers.get('content-length') ?? '0');
  if (declaredLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: 'La solicitud es demasiado grande.' });
  }

  let rawBody: string;
  try {
    const read = await readBodyWithLimit(request, MAX_BODY_BYTES);
    if (read === null) {
      return json(413, { ok: false, error: 'La solicitud es demasiado grande.' });
    }
    rawBody = read;
  } catch {
    return json(400, { ok: false, error: 'No se pudo leer la solicitud.' });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json(400, { ok: false, error: 'El cuerpo de la solicitud debe ser JSON válido.' });
  }

  const result = validateLead(body);

  if (result.kind === 'honeypot') {
    // Bot: fingir éxito sin persistir nada ni revelar que fue detectado.
    return json(201, { ok: true });
  }

  if (result.kind === 'invalid') {
    return json(400, { ok: false, error: result.error });
  }

  const { lead, sendCopy, captchaToken } = result;

  // Captcha (Cloudflare Turnstile). Se verifica ANTES de escribir en Sanity o
  // enviar correos. En un despliegue real (build de producción) el secreto es
  // obligatorio: si falta (por ejemplo, cargado en el entorno equivocado del
  // Worker) se falla cerrado en lugar de aceptar envíos sin captcha. En
  // `astro dev` sigue siendo opcional para poder trabajar sin claves.
  const turnstileSecret = TURNSTILE_SECRET_KEY;
  if (!turnstileSecret && import.meta.env.PROD) {
    console.error('TURNSTILE_SECRET_KEY no está configurada: se rechaza el envío.');
    return json(503, {
      ok: false,
      error: 'El formulario no está disponible por ahora. Escríbenos por WhatsApp.',
    });
  }
  if (turnstileSecret) {
    const human = await verifyTurnstile(
      turnstileSecret,
      captchaToken,
      ip,
      fetch,
      new URL(request.url).hostname,
    );
    if (!human) {
      return json(400, {
        ok: false,
        captcha: true,
        error:
          'No pudimos verificar que eres una persona. Espera un momento a que termine la verificación e inténtalo de nuevo.',
      });
    }
  }

  try {
    const now = new Date().toISOString();
    // `_id` con prefijo `lead.`: documento privado para el API público de
    // Sanity (ver leadDocumentId en src/lib/leadValidation.ts).
    await getSanityWriteClient().create({
      _id: leadDocumentId(),
      _type: 'lead',
      ...lead,
      createdAt: now,
      policyAcceptedAt: now,
    });
  } catch (error) {
    // Solo estado y mensaje: el objeto de error completo puede incluir el
    // documento enviado (datos personales) y acabaría en Workers Logs.
    const detail = error as { statusCode?: number; message?: string };
    console.error('Error al guardar el lead en Sanity:', detail.statusCode, detail.message);
    return json(502, {
      ok: false,
      error: 'No se pudo guardar la solicitud. Intente nuevamente.',
    });
  }

  // Avisos (ninguno bloquea ni cambia el resultado del envío si falla):
  // - webhook opcional, sin datos personales (src/lib/leadNotify.ts);
  // - correo al dueño del sitio con el detalle completo, si MAIL_TO_OWNER existe;
  // - copia al visitante, solo si la pidió. La respuesta informa si salió o no,
  //   para que la pantalla de éxito no prometa algo que no ocurrió.
  const studioUrl = new URL('/admin', request.url).toString();
  const mail = { apiKey: RESEND_API_KEY, from: MAIL_FROM };
  const ownerTo = MAIL_TO_OWNER;
  // URL del sitio de la compilación (PUBLIC_SITE_URL vía `site` de astro.config.mjs).
  const site = import.meta.env.SITE || new URL(request.url).origin;

  const [, , copySent] = await Promise.all([
    notifyNewLead(LEAD_NOTIFY_WEBHOOK_URL, lead, studioUrl),
    ownerTo ? sendEmail(mail, buildOwnerEmail(lead, ownerTo, studioUrl, site)) : Promise.resolve(false),
    sendCopy ? sendEmail(mail, buildCopyEmail(lead, site)) : Promise.resolve(false),
  ]);

  const copy = !sendCopy ? 'not_requested' : copySent ? 'sent' : 'failed';

  // No se devuelve el ID interno del documento: el cliente no lo necesita.
  return json(201, { ok: true, copy });
};
