/**
 * Respaldo de la Política de Tratamiento de Datos Personales: la versión 1.1
 * (15/11/2026) con su texto exacto, tal como estaba en la página antes de
 * pasar a Sanity. Se usa cuando Sanity no tiene ninguna versión completa
 * (regla «todo o nada», ver contentRules.ts) y la carga `scripts/seed-content.mjs`
 * como `privacyPolicy-1-1`.
 *
 * Los datos del responsable siguen sin confirmar: vacíos, la página los muestra
 * con `PendingContentTag`. No inventar valores (ver BACKLOG.md, Épica G).
 *
 * Importante para el script de carga: solo `import type` y extensión `.ts`.
 */
import type { PrivacyPolicy } from '../../types/sanity';
import { FALLBACK_POLICY_VERSION } from '../legal.ts';
import { pt } from './ptBuilder.ts';

const v11: PrivacyPolicy = {
    _id: 'privacyPolicy-1-1',
    version: FALLBACK_POLICY_VERSION,
    effectiveDate: '2026-11-15',
    intro: pt([
      [
        'p',
        'Esta política regula el tratamiento de los datos personales recolectados a través de este sitio web (incluyendo el formulario de contacto), en cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia.',
      ],
    ]),
    sections: [
      {
        title: '1. Responsable del tratamiento',
        showData: 'responsible',
      },
      {
        title: '2. Datos que recolectamos',
        body: pt([
          [
            'p',
            'A través del formulario de contacto de este sitio recolectamos: nombre completo, empresa, correo electrónico, teléfono (opcional), servicio de interés y el mensaje que nos escribas.',
          ],
        ]),
      },
      {
        title: '3. Finalidad del tratamiento',
        body: pt([
          [
            'p',
            'Los datos recolectados se usan exclusivamente para: (i) responder a tu solicitud de contacto, (ii) elaborar y dar seguimiento a propuestas comerciales, y (iii) mantener un registro interno de nuestras relaciones comerciales. No vendemos ni compartimos tus datos con terceros para fines distintos a los aquí descritos.',
          ],
        ]),
      },
      {
        title: '4. Derechos del titular',
        body: pt([
          ['p', 'Como titular de tus datos personales, tienes derecho a:'],
          [
            'ul',
            [
              '**Conocer** los datos personales que tratamos sobre ti.',
              '**Actualizar y rectificar** tus datos cuando sean parciales, inexactos, incompletos o estén desactualizados.',
              '**Suprimir** tus datos cuando su tratamiento no respete los principios, derechos y garantías constitucionales y legales.',
              '**Revocar la autorización** otorgada para el tratamiento de tus datos, en cualquier momento.',
            ],
          ],
        ]),
      },
      {
        title: '5. Mecanismos para ejercer tus derechos',
        body: pt([
          [
            'p',
            'Puedes ejercer cualquiera de los derechos anteriores escribiendo al siguiente canal:',
          ],
        ]),
        showData: 'rightsChannel',
      },
      {
        title: '6. Vigencia',
        body: pt([
          [
            'p',
            'Los datos personales se conservarán mientras exista una relación comercial vigente o potencial, o hasta que el titular solicite su supresión conforme a la sección anterior, lo que ocurra primero.',
          ],
        ]),
      },
      {
        title: '7. Proveedores que tratan datos por encargo',
        anchor: 'encargados',
        body: pt([
          [
            'p',
            'Para operar este sitio y atender tu solicitud usamos proveedores tecnológicos que tratan datos por cuenta nuestra y solo para esa finalidad:',
          ],
          [
            'ul',
            [
              '**Sanity**: almacenamiento de las solicitudes recibidas por el formulario.',
              '**Cloudflare**: alojamiento del sitio, protección contra tráfico abusivo y verificación anti-spam (Turnstile) al enviar el formulario.',
              '**Resend**: envío de los correos de aviso interno y de confirmación al visitante.',
            ],
          ],
          [
            'p',
            'Algunos de estos proveedores pueden almacenar o procesar datos en servidores ubicados fuera de Colombia. En ese caso la transmisión o transferencia se hace conforme a la Ley 1581 de 2012 y sus decretos reglamentarios.',
          ],
        ]),
      },
      {
        title: '8. Cookies',
        anchor: 'cookies',
        body: pt([
          [
            'p',
            'Este sitio usa únicamente cookies propias esenciales, necesarias para su funcionamiento básico (por ejemplo, recordar tu elección sobre este mismo aviso). Hoy no usamos cookies de analítica, medición ni publicidad de terceros.',
          ],
          [
            'p',
            'Si en el futuro se incorpora una herramienta de analítica u otra tecnología que use cookies no esenciales, esta sección se actualizará para describirla con precisión antes de activarla, y su uso quedará condicionado a que aceptes el aviso de cookies del sitio.',
          ],
        ]),
      },
    ],
};

/**
 * Versión 1.2 (22/11/2026): igual a la 1.1 con los datos del responsable
 * completados a partir del RUT (razón social y NIT). Por decisión del cliente
 * no se publica la dirección de la sede (es una vivienda): el domicilio se
 * indica a nivel de ciudad. El canal para ejercer derechos es un alias de
 * empresa (`datos@arenait.co`), que el cliente debe crear antes de publicar.
 * Fecha de vigencia = día de la publicación.
 */
const v12: PrivacyPolicy = {
  ...v11,
  _id: 'privacyPolicy-1-2',
  version: '1.2',
  effectiveDate: '2026-11-22',
  responsible: {
    legalName: 'ARENA IT SAS',
    nit: '900.604.701-2',
    address: 'Bogotá D.C., Colombia',
    rightsChannel: 'datos@arenait.co',
  },
  changeSummary:
    'Se completan los datos del responsable del tratamiento (razón social, NIT y domicilio) y el canal para ejercer los derechos de los titulares.',
};

/**
 * Versión 1.3: reescribe la sección 8 para describir la medición de visitas con
 * Cloudflare Web Analytics (sin cookies ni almacenamiento local, sin publicidad
 * ni seguimiento entre sitios). Texto aprobado por jurídica el 16/12/2026 (según
 * el implementador), incluido el párrafo sobre el guardado temporal de la campaña. Rige desde el día de la salida a producción: el 22/12/2026 es
 * la fecha prevista y se ajusta si el corte se mueve. Hasta entonces la vigente es
 * la 1.2, y la página de esta versión avisa que «aún no rige». La versión que ve el
 * público sale de Sanity: este respaldo solo se usa si el dataset no tiene políticas.
 */
const v13: PrivacyPolicy = {
  ...v12,
  _id: 'privacyPolicy-1-3',
  version: '1.3',
  effectiveDate: '2026-12-22',
  sections: v12.sections.map((section) =>
    section.anchor === 'cookies'
      ? {
          title: '8. Cookies y medición',
          anchor: 'cookies',
          body: pt([
            [
              'p',
              'Este sitio usa únicamente cookies propias esenciales, necesarias para su funcionamiento básico. Para entender cuántas personas visitan el sitio y cómo se comporta, usamos Cloudflare Web Analytics, que mide visitas y rendimiento de forma agregada, no usa cookies ni almacenamiento local en tu dispositivo y no te identifica individualmente. No usamos cookies de publicidad ni de seguimiento entre sitios. Si incorporamos otra herramienta que use cookies no esenciales, actualizaremos esta sección antes de activarla y te pediremos tu autorización.',
            ],
            [
              'p',
              'Para saber por qué campaña o sitio llegaste a nosotros, guardamos de forma temporal en tu navegador, solo mientras dura tu visita, el nombre de la campaña y el sitio de procedencia, sin datos que te identifiquen. Se borra al cerrar la pestaña.',
            ],
          ]),
        }
      : section,
  ),
  changeSummary:
    'La sección 8 describe la medición de visitas del sitio con Cloudflare Web Analytics, que no usa cookies ni almacenamiento local, reitera que no hay cookies de publicidad ni de seguimiento entre sitios e informa del guardado temporal, mientras dura la visita, de la campaña y el sitio de procedencia.',
};

export const fallbackPrivacyPolicies: PrivacyPolicy[] = [v11, v12, v13];
