import { expect, test, type Page, type Route } from '@playwright/test';

/**
 * Formulario de contacto (/contacto). El POST a /api/leads se simula con
 * page.route: ninguna prueba escribe contactos reales en Sanity ni envía correos.
 *
 * Turnstile: el widget solo existe si la compilación trae TURNSTILE_SITE_KEY
 * (en `astro dev` normal no la trae). Si está presente no se intenta saltarlo
 * ni falsear el token: el bloque se omite y se prueba solo con el sitio sin captcha.
 */

const LEADS = '**/api/leads';

interface LeadPayload {
  fullName: string;
  corporateEmail: string;
  message: string;
  serviceOfInterest: string;
  interestModel: string;
  policyAccepted: boolean;
  policyVersion: string;
  sendCopy: boolean;
  source: string;
  [key: string]: unknown;
}

async function openForm(page: Page, url = '/contacto', options?: { referer?: string }) {
  await page.goto(url, options);
  await expect(page.locator('#leadCaptureForm')).toBeVisible();
  test.skip(
    (await page.locator('#leadCaptureForm .cf-turnstile').count()) > 0,
    'El build trae TURNSTILE_SITE_KEY: el captcha real no se simula en e2e.',
  );
}

async function fillValid(page: Page) {
  await page.locator('#fullName').fill('Ana Prueba');
  await page.locator('#corporateEmail').fill('ana@example.com');
  await page.locator('#message').fill('Queremos automatizar un proceso de aprobaciones.');
}

/** Captura el cuerpo JSON del POST y responde con `respond`. */
function mockLeads(page: Page, respond: (route: Route) => Promise<void>) {
  const bodies: LeadPayload[] = [];
  return page
    .route(LEADS, async (route) => {
      bodies.push(route.request().postDataJSON() as LeadPayload);
      await respond(route);
    })
    .then(() => bodies);
}

test.describe('Formulario de contacto', () => {
  test('no envía sin consentimiento y muestra el error', async ({ page }) => {
    await openForm(page);
    const bodies = await mockLeads(page, (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );

    await fillValid(page);
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();

    await expect(page.locator('#policyError')).toBeVisible();
    await expect(page.locator('#policyAccepted')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#policyAccepted')).toBeFocused();
    expect(bodies).toHaveLength(0);

    // Al aceptar, el error se retira.
    await page.locator('#policyAccepted').check();
    await expect(page.locator('#policyError')).toBeHidden();
  });

  test('valida campos obligatorios y formato de correo', async ({ page }) => {
    await openForm(page);
    const bodies = await mockLeads(page, (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );

    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.locator('#fullNameError')).toBeVisible();
    await expect(page.locator('#emailError')).toBeVisible();
    await expect(page.locator('#messageError')).toBeVisible();
    await expect(page.locator('#policyError')).toBeVisible();
    await expect(page.locator('#fullName')).toBeFocused();

    // Correo con formato inválido: sigue marcado aunque lo demás esté completo.
    await page.locator('#fullName').fill('Ana Prueba');
    await page.locator('#corporateEmail').fill('no-es-un-correo');
    await page.locator('#message').fill('Hola');
    await page.locator('#policyAccepted').check();
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.locator('#emailError')).toBeVisible();
    await expect(page.locator('#corporateEmail')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#fullNameError')).toBeHidden();
    expect(bodies).toHaveLength(0);

    // Corregir el campo retira su error.
    await page.locator('#corporateEmail').fill('ana@example.com');
    await expect(page.locator('#emailError')).toBeHidden();
  });

  test('éxito: muestra la confirmación y envía versión de política, servicio y modelo', async ({
    page,
  }) => {
    await openForm(page);
    const bodies = await mockLeads(page, (route) =>
      route.fulfill({ status: 200, json: { ok: true, copy: 'not_requested' } }),
    );
    const policyVersion = await page
      .locator('#leadCaptureForm')
      .getAttribute('data-policy-version');
    expect(policyVersion).toBeTruthy();

    await fillValid(page);
    await page.locator('#serviceOfInterest').selectOption('bizagi');
    await page.locator('#interestModel').selectOption('celula-dedicada');
    await page.locator('#policyAccepted').check();
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();

    await expect(page.locator('#formSuccess')).toBeVisible();
    await expect(page.locator('#successTitle')).toContainText('Ana');
    await expect(page.locator('#successText')).toContainText('ana@example.com');
    await expect(page.locator('#leadCaptureForm')).toBeHidden();

    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({
      fullName: 'Ana Prueba',
      corporateEmail: 'ana@example.com',
      serviceOfInterest: 'bizagi',
      interestModel: 'celula-dedicada',
      policyAccepted: true,
      policyVersion,
      sendCopy: false,
      source: 'lead-capture-form',
      pageOrigin: '/contacto',
    });

    // «Enviar otro mensaje» vuelve al formulario limpio.
    await page.locator('#sendAnother').click();
    await expect(page.locator('#leadCaptureForm')).toBeVisible();
    await expect(page.locator('#fullName')).toHaveValue('');
  });

  test.describe('atribución del lead (sin datos personales)', () => {
    /** Envía el formulario válido y devuelve el cuerpo del POST. */
    async function submitAndCapture(page: Page) {
      const bodies = await mockLeads(page, (route) =>
        route.fulfill({ status: 200, json: { ok: true, copy: 'not_requested' } }),
      );
      await fillValid(page);
      await page.locator('#policyAccepted').check();
      await page.getByRole('button', { name: 'Enviar mensaje' }).click();
      await expect(page.locator('#formSuccess')).toBeVisible();
      expect(bodies).toHaveLength(1);
      return bodies[0];
    }

    test('envía utm_* de la URL y solo el host del referrer', async ({ page }) => {
      await openForm(
        page,
        '/contacto?utm_source=prueba&utm_medium=correo&utm_campaign=lanzamiento',
        { referer: 'https://www.google.com/search?q=secreto' },
      );
      const body = await submitAndCapture(page);

      expect(body).toMatchObject({
        pageOrigin: '/contacto',
        referrerHost: 'www.google.com',
        utmSource: 'prueba',
        utmMedium: 'correo',
        utmCampaign: 'lanzamiento',
      });
      // Ni la ruta ni la consulta del referrer viajan en el payload.
      expect(JSON.stringify(body)).not.toContain('secreto');
      expect(JSON.stringify(body)).not.toContain('/search');
    });

    test('sin utm ni referrer solo envía pageOrigin y omite el resto', async ({ page }) => {
      await openForm(page);
      const body = await submitAndCapture(page);

      expect(body.pageOrigin).toBe('/contacto');
      for (const key of ['referrerHost', 'utmSource', 'utmMedium', 'utmCampaign']) {
        expect(body).not.toHaveProperty(key);
      }
    });

    test('ignora el referrer del propio sitio y recorta valores utm largos', async ({ page }) => {
      const long = 'x'.repeat(150);
      await openForm(
        page,
        `/contacto?utm_source=%20%20${long}%20%20&utm_medium=%20&utm_campaign=ok`,
        {
          referer: 'http://localhost:4323/servicios',
        },
      );
      const body = await submitAndCapture(page);

      // Mismo host que el sitio: no es una fuente externa, se omite.
      expect(body).not.toHaveProperty('referrerHost');
      // Espacios recortados y máximo 100 caracteres.
      expect(body.utmSource).toBe('x'.repeat(100));
      // Un valor en blanco no se envía.
      expect(body).not.toHaveProperty('utmMedium');
      expect(body.utmCampaign).toBe('ok');
    });

    test('conserva la campaña de la página de llegada al navegar hasta /contacto', async ({
      page,
    }) => {
      await page.goto('/?utm_source=linkedin&utm_medium=social&utm_campaign=dia-d', {
        referer: 'https://www.linkedin.com/feed/secreto',
      });
      await page.goto('/servicios');
      await openForm(page);
      const body = await submitAndCapture(page);

      expect(body).toMatchObject({
        pageOrigin: '/contacto',
        referrerHost: 'www.linkedin.com',
        utmSource: 'linkedin',
        utmMedium: 'social',
        utmCampaign: 'dia-d',
      });
      expect(JSON.stringify(body)).not.toContain('secreto');
    });

    test('una llegada nueva desde otro sitio reemplaza la campaña anterior', async ({ page }) => {
      await page.goto('/?utm_source=vieja&utm_campaign=vieja');
      await page.goto('/servicios', { referer: 'https://www.bing.com/search?q=x' });
      await openForm(page);
      const body = await submitAndCapture(page);

      expect(body.referrerHost).toBe('www.bing.com');
      expect(body).not.toHaveProperty('utmSource');
      expect(body).not.toHaveProperty('utmCampaign');
    });

    test('los utm de la propia URL de /contacto mandan sobre lo guardado', async ({ page }) => {
      await page.goto('/?utm_source=guardada');
      await openForm(page, '/contacto?utm_source=directa');
      const body = await submitAndCapture(page);

      expect(body.utmSource).toBe('directa');
    });
  });

  for (const scenario of [
    {
      status: 500,
      body: { ok: false, error: 'Error interno de prueba.' },
      text: 'Error interno de prueba.',
    },
    { status: 429, body: { ok: false }, text: 'varios envíos seguidos' },
  ]) {
    test(`error ${scenario.status}: muestra el mensaje y permite reintentar`, async ({ page }) => {
      await openForm(page);
      let calls = 0;
      const bodies = await mockLeads(page, (route) => {
        calls += 1;
        return calls === 1
          ? route.fulfill({ status: scenario.status, json: scenario.body })
          : route.fulfill({ status: 200, json: { ok: true, copy: 'not_requested' } });
      });

      await fillValid(page);
      await page.locator('#policyAccepted').check();
      const submit = page.getByRole('button', { name: 'Enviar mensaje' });
      await submit.click();

      await expect(page.locator('#formError')).toBeVisible();
      await expect(page.locator('#formErrorText')).toContainText(scenario.text);
      await expect(page.locator('#formErrorWhatsapp')).toBeVisible();
      // El formulario sigue ahí, con lo escrito, y el botón vuelve a estar activo.
      await expect(page.locator('#leadCaptureForm')).toBeVisible();
      await expect(page.locator('#fullName')).toHaveValue('Ana Prueba');
      await expect(submit).toBeEnabled();
      await expect(page.locator('#formSuccess')).toBeHidden();

      // Reintento: el error se limpia y esta vez llega la confirmación.
      await submit.click();
      await expect(page.locator('#formSuccess')).toBeVisible();
      await expect(page.locator('#formError')).toBeHidden();
      expect(bodies).toHaveLength(2);
    });
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('el envío nativo no pone datos personales en la URL', async ({ page }) => {
    await page.goto('/contacto');
    await expect(page.locator('#leadCaptureForm')).toHaveAttribute('method', 'post');
    await page.locator('input[name="email"]').fill('secreto@example.com');
    await page.locator('textarea[name="message"]').fill('mensaje-secreto');
    await page.locator('#leadCaptureForm button[type="submit"]').click();
    await page.waitForLoadState();
    expect(page.url()).not.toContain('secreto');
    expect(page.url()).not.toContain('?');
  });
});

test.describe('aviso de cookies en móvil', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('el botón de enviar no queda detrás del aviso al enfocarlo', async ({ page }) => {
    await page.goto('/contacto');
    const banner = page.locator('#cookie-consent-banner');
    await expect(banner).toBeVisible();
    await page.locator('#leadCaptureForm button[type="submit"]').focus();
    const bannerBox = await banner.boundingBox();
    const buttonBox = await page.locator('#leadCaptureForm button[type="submit"]').boundingBox();
    expect(bannerBox && buttonBox).toBeTruthy();
    expect(buttonBox!.y + buttonBox!.height).toBeLessThanOrEqual(bannerBox!.y + 1);

    // Al decidir, el espacio reservado se libera.
    await page.locator('#cookie-reject, #cookie-accept').first().click();
    await expect(banner).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/has-cookie-banner/);
  });
});
