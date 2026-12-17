/**
 * Atribución de la visita (sin datos personales). Se carga en todas las páginas.
 *
 * Si la persona llega con parámetros utm_* o desde otro sitio, guarda en el
 * sessionStorage de la pestaña la campaña (utm_source, utm_medium, utm_campaign)
 * y el host de procedencia, para que el formulario de /contacto los envíe aunque
 * se llegue a él navegando desde otra página. No guarda nombres, correos ni rutas
 * o consultas del sitio de procedencia, y se borra al cerrar la pestaña.
 *
 * Reglas: una llegada con utm_* reemplaza lo guardado; una llegada desde otro
 * sitio sin utm_* también (es una fuente nueva); la navegación interna no cambia nada.
 * La lectura la hace /scripts/lead-form.js con la misma clave.
 */
const ATTRIBUTION_KEY = 'arenait:atribucion';
const MAX = 100;

/** Campaña y procedencia de la página actual ({} si no hay ninguna). */
function currentAttribution(loc = window.location, referrer = document.referrer) {
  const out = {};
  try {
    if (referrer) {
      const host = new URL(referrer).hostname;
      if (host && host !== loc.hostname) out.referrerHost = host.slice(0, MAX);
    }
  } catch {
    // Referrer no interpretable: se omite.
  }
  const params = new URLSearchParams(loc.search);
  for (const [key, param] of [
    ['utmSource', 'utm_source'],
    ['utmMedium', 'utm_medium'],
    ['utmCampaign', 'utm_campaign'],
  ]) {
    const value = (params.get(param) ?? '').trim().slice(0, MAX);
    if (value) out[key] = value;
  }
  return out;
}

function remember() {
  const current = currentAttribution();
  if (!Object.keys(current).length) return;
  try {
    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(current));
  } catch {
    // Almacenamiento bloqueado (modo privado estricto): el formulario usa la URL actual.
  }
}

remember();
