import { readConsent, writeConsent } from '/scripts/consent.js';

const banner = document.getElementById('cookie-consent-banner');
const acceptButton = document.getElementById('cookie-accept');
const rejectButton = document.getElementById('cookie-reject');
const whatsappButton = document.getElementById('whatsapp-float');

// Mientras el aviso está visible reserva su alto al final de la página y en el
// desplazamiento por foco: así ningún control (p. ej. «Enviar mensaje» en móvil) queda
// oculto detrás de él (WCAG 2.2, 2.4.11 «foco no oculto»). Se fija con CSSOM, que la CSP permite.
const root = document.documentElement;
function reserveBannerSpace() {
  if (!banner) return;
  root.style.setProperty('--cookie-banner-h', `${banner.offsetHeight}px`);
  root.classList.add('has-cookie-banner');
}
// El navegador no cuenta el aviso fijo al decidir si un control enfocado «ya se ve»:
// si queda por debajo del borde superior del aviso, se desplaza lo justo para descubrirlo.
document.addEventListener('focusin', (event) => {
  if (!banner || !root.classList.contains('has-cookie-banner')) return;
  const target = event.target;
  if (!(target instanceof Element) || banner.contains(target)) return;
  const overlap = target.getBoundingClientRect().bottom - banner.getBoundingClientRect().top;
  if (overlap > 0) window.scrollBy({ top: overlap + 16, behavior: 'instant' });
});

function releaseBannerSpace() {
  root.classList.remove('has-cookie-banner');
  root.style.removeProperty('--cookie-banner-h');
}

if (!readConsent()) {
  banner?.classList.remove('hidden');
  whatsappButton?.classList.add('hidden');
  reserveBannerSpace();
  window.addEventListener('resize', () => {
    if (root.classList.contains('has-cookie-banner')) reserveBannerSpace();
  });
}

function decide(choice) {
  writeConsent(choice);
  banner?.classList.add('hidden');
  releaseBannerSpace();
  whatsappButton?.classList.remove('hidden');
  window.dispatchEvent(new CustomEvent('arenait:consent-changed', { detail: { choice } }));
}

acceptButton?.addEventListener('click', () => decide('accepted'));
rejectButton?.addEventListener('click', () => decide('rejected'));
