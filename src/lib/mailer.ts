/**
 * Envío de correos transaccionales con Resend (https://resend.com), sin
 * dependencias nuevas: una llamada `fetch` a su API.
 *
 * Variables de entorno (todas server-only, se cargan como secretos en Cloudflare):
 * - RESEND_API_KEY   clave de la API de Resend.
 * - MAIL_FROM        remitente, por ejemplo `Arena IT <contacto@arenait.co>`. El
 *                    dominio debe estar verificado en Resend (registros DNS).
 * - MAIL_TO_OWNER    buzón que recibe cada contacto nuevo (opcional).
 *
 * Sin RESEND_API_KEY o MAIL_FROM no se envía nada y el formulario sigue
 * funcionando. Los correos son siempre texto plano (sin HTML): lo que escribe el
 * visitante nunca se interpreta como marcado.
 */
import type { Lead } from './leadValidation';
import { interestModelLabel, serviceLabel } from './leadOptions';
import { IS_PRODUCTION_DATASET } from './sanityEnv';

// En el entorno de pruebas (dataset distinto de `production`) el aviso al dueño lleva [DEV]
// para no confundirlo con un contacto real.
const ENV_TAG = IS_PRODUCTION_DATASET ? '' : '[DEV] ';

export interface MailConfig {
  apiKey?: string;
  from?: string;
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

/** Una sola línea, sin saltos: evita inyectar encabezados por el asunto. */
export function oneLine(value: string, max = 120): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function isMailConfigured(config: MailConfig): boolean {
  return Boolean(config.apiKey && config.from);
}

export async function sendEmail(
  config: MailConfig,
  email: OutgoingEmail,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!isMailConfigured(config)) return false;

  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.from,
        to: [email.to],
        subject: email.subject,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error('Resend respondió con error:', response.status);
    }
    return response.ok;
  } catch (error) {
    console.error('No se pudo enviar el correo:', error);
    return false;
  }
}

/** Host legible de la URL del sitio; si no es una URL válida devuelve el texto tal cual. */
function siteHost(site: string): string {
  try {
    return new URL(site).host;
  } catch {
    return site;
  }
}

/** Aviso al dueño del sitio con el detalle completo del contacto. */
export function buildOwnerEmail(
  lead: Lead,
  to: string,
  studioUrl: string,
  site?: string,
): OutgoingEmail {
  const who = lead.company || lead.fullName;
  const siteName = site ? siteHost(site) : 'el sitio';
  const origin = [
    lead.pageOrigin,
    lead.referrerHost ? `desde ${lead.referrerHost}` : '',
    lead.utmSource ? `utm_source=${lead.utmSource}` : '',
    lead.utmMedium ? `utm_medium=${lead.utmMedium}` : '',
    lead.utmCampaign ? `utm_campaign=${lead.utmCampaign}` : '',
  ].filter(Boolean);
  return {
    to,
    subject: oneLine(`${ENV_TAG}Nuevo contacto en Arena IT: ${who}`),
    replyTo: lead.corporateEmail,
    text: [
      `Recibiste un nuevo contacto desde el formulario de ${siteName}.`,
      '',
      `Nombre: ${lead.fullName}`,
      `Empresa: ${lead.company || '—'}`,
      `Correo: ${lead.corporateEmail}`,
      `Teléfono: ${lead.phone || '—'}`,
      `Servicio de interés: ${lead.serviceOfInterest ? serviceLabel(lead.serviceOfInterest) : '—'}`,
      `Modelo de interés: ${lead.interestModel ? interestModelLabel(lead.interestModel) : '—'}`,
      ...(origin.length ? [`Origen: ${origin.join(' · ')}`] : []),
      '',
      'Mensaje:',
      lead.message || '—',
      '',
      `Detalle en el panel: ${studioUrl}`,
      '',
      'Puedes responder directamente a este correo: la respuesta llega al visitante.',
    ].join('\n'),
  };
}

/**
 * Acuse de recibo para el visitante que lo solicitó. Es un texto FIJO: no
 * repite nada de lo que escribió el visitante (nombre, empresa, mensaje).
 * Si lo hiciera, el formulario serviría para enviar texto arbitrario, con
 * remitente de Arena IT, a cualquier dirección de correo (phishing o spam).
 */
export function buildCopyEmail(lead: Pick<Lead, 'corporateEmail'>, site?: string): OutgoingEmail {
  const base = site?.replace(/\/+$/, '');
  return {
    to: lead.corporateEmail,
    subject: 'Recibimos tu mensaje en Arena IT',
    text: [
      'Hola,',
      '',
      'Recibimos tu mensaje y te escribiremos pronto con una propuesta concreta.',
      'No necesitas hacer nada más por ahora.',
      ...(base
        ? ['', `Mientras tanto, puedes ver nuestro portafolio: ${base}/portafolio-arena-it.pdf`]
        : []),
      '',
      '—',
      'Arena IT · Tecnología para la operación diaria.',
      '',
      'Recibes este correo porque alguien indicó esta dirección en el formulario de contacto de Arena IT. Si no fuiste tú, puedes ignorarlo.',
    ].join('\n'),
  };
}
