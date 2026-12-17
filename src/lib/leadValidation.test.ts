import { describe, expect, it } from 'vitest';
import {
  LIMITS,
  MAX_BODY_BYTES,
  isAllowedOrigin,
  isJsonContentType,
  leadDocumentId,
  validateLead,
} from './leadValidation';
import { INTEREST_MODEL_OPTIONS, SERVICE_OPTIONS } from './leadOptions';

const valid = {
  fullName: 'Ana Pérez',
  company: 'Empresa SAS',
  corporateEmail: 'ana@empresa.com',
  phone: '3001234567',
  serviceOfInterest: 'business-intelligence-analitica',
  interestModel: 'bolsa-de-horas',
  message: 'Necesitamos un tablero de indicadores.',
  source: 'lead-capture-form',
  companyWebsite: '',
  policyAccepted: true,
  policyVersion: '2026-09-04',
};

describe('validateLead', () => {
  it('acepta un payload válido y lo normaliza', () => {
    const result = validateLead({ ...valid, fullName: '  Ana Pérez  ' });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') {
      expect(result.lead.fullName).toBe('Ana Pérez');
      expect(result.lead.policyAccepted).toBe(true);
    }
  });

  it('normaliza a «otro» un servicio que no está en la lista (por ejemplo, un título anterior)', () => {
    const result = validateLead({ ...valid, serviceOfInterest: 'Business Intelligence' });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') expect(result.lead.serviceOfInterest).toBe('otro');
  });

  it('acepta el servicio vacío y los 15 valores de la lista', () => {
    for (const option of SERVICE_OPTIONS) {
      const r = validateLead({ ...valid, serviceOfInterest: option.value });
      expect(r.kind === 'ok' && r.lead.serviceOfInterest).toBe(option.value);
    }
    const empty = validateLead({ ...valid, serviceOfInterest: '' });
    expect(empty.kind === 'ok' && empty.lead.serviceOfInterest).toBe('');
  });

  it('acepta el modelo de interés de la lista y el vacío', () => {
    for (const option of INTEREST_MODEL_OPTIONS) {
      const r = validateLead({ ...valid, interestModel: option.value });
      expect(r.kind === 'ok' && r.lead.interestModel).toBe(option.value);
    }
    const empty = validateLead({ ...valid, interestModel: '' });
    expect(empty.kind === 'ok' && empty.lead.interestModel).toBe('');
  });

  it('rechaza un modelo de interés que no está en la lista', () => {
    const r = validateLead({ ...valid, interestModel: 'gratis' });
    expect(r).toEqual({ kind: 'invalid', error: 'El modelo de interés no es válido.' });
  });

  it('acepta correos de dominios personales (ya no se bloquean)', () => {
    expect(validateLead({ ...valid, corporateEmail: 'ana@gmail.com' }).kind).toBe('ok');
  });

  it('detecta el honeypot antes que cualquier otra validación', () => {
    const result = validateLead({ ...valid, fullName: '', companyWebsite: 'http://spam.example' });
    expect(result.kind).toBe('honeypot');
  });

  it('rechaza cuerpos que no son objetos', () => {
    for (const body of [null, 'texto', 42, [], undefined]) {
      expect(validateLead(body).kind).toBe('invalid');
    }
  });

  it('exige nombre y correo', () => {
    expect(validateLead({ ...valid, fullName: '   ' }).kind).toBe('invalid');
    expect(validateLead({ ...valid, corporateEmail: '' }).kind).toBe('invalid');
  });

  it('rechaza correos con formato inválido', () => {
    for (const email of ['sin-arroba', 'a@b', '@x.com', 'a b@x.com']) {
      expect(validateLead({ ...valid, corporateEmail: email }).kind).toBe('invalid');
    }
  });

  it('exige aceptar la política: solo true estricto cuenta', () => {
    expect(validateLead({ ...valid, policyAccepted: false }).kind).toBe('invalid');
    expect(validateLead({ ...valid, policyAccepted: 'true' }).kind).toBe('invalid');
    expect(validateLead({ ...valid, policyAccepted: 1 }).kind).toBe('invalid');
  });

  it('aplica el tope de longitud a cada campo', () => {
    for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
      const payload = { ...valid, [key]: 'x'.repeat(LIMITS[key] + 1) };
      // el correo largo además incumple formato, pero igual debe rechazarse
      expect(validateLead(payload).kind, key).toBe('invalid');
    }
  });

  it('permite exactamente el tope de longitud', () => {
    const result = validateLead({ ...valid, message: 'x'.repeat(LIMITS.message) });
    expect(result.kind).toBe('ok');
  });

  it('elimina caracteres de control pero conserva saltos de línea', () => {
    const result = validateLead({ ...valid, message: 'línea 1\n\u0000línea 2\u0007' });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') expect(result.lead.message).toBe('línea 1\nlínea 2');
  });

  it('colapsa saltos de línea en campos de una sola línea y filtra bidi/U+2028', () => {
    const result = validateLead({
      ...valid,
      fullName: 'Ana\nCorreo: falso@x.com',
      company: 'Empresa\u2028SAS\u202E',
      message: 'a\u2029b',
    });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') {
      expect(result.lead.fullName).toBe('Ana Correo: falso@x.com');
      expect(result.lead.company).toBe('EmpresaSAS');
      expect(result.lead.message).toBe('ab');
    }
  });

  it('ignora un source desconocido', () => {
    const result = validateLead({ ...valid, source: 'otro-sitio' });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') expect(result.lead.source).toBe('lead-capture-form');
  });

  it('ignora campos extra que no pertenecen al lead', () => {
    const result = validateLead({ ...valid, _id: 'hack', _type: 'otro', admin: true });
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') {
      expect(Object.keys(result.lead)).not.toContain('_id');
      expect(Object.keys(result.lead)).not.toContain('admin');
    }
  });
});

describe('validateLead: copia y captcha', () => {
  it('sendCopy es false salvo que llegue true estricto', () => {
    const base = validateLead(valid);
    expect(base.kind === 'ok' && base.sendCopy).toBe(false);
    const yes = validateLead({ ...valid, sendCopy: true });
    expect(yes.kind === 'ok' && yes.sendCopy).toBe(true);
    for (const v of ['true', 1, 'yes']) {
      const r = validateLead({ ...valid, sendCopy: v });
      expect(r.kind === 'ok' && r.sendCopy).toBe(false);
    }
  });

  it('conserva el token del captcha y lo recorta si es excesivo', () => {
    const r = validateLead({ ...valid, turnstileToken: 'abc123' });
    expect(r.kind === 'ok' && r.captchaToken).toBe('abc123');
    const long = validateLead({ ...valid, turnstileToken: 'x'.repeat(5000) });
    expect(long.kind === 'ok' && long.captchaToken.length).toBe(2048);
    const none = validateLead(valid);
    expect(none.kind === 'ok' && none.captchaToken).toBe('');
  });

  it('el honeypot sigue ganando aunque venga el token', () => {
    const r = validateLead({ ...valid, companyWebsite: 'x', turnstileToken: 't' });
    expect(r.kind).toBe('honeypot');
  });
});

describe('isAllowedOrigin', () => {
  const url = 'https://dev.arenait.co/api/leads';

  it('acepta el mismo origen', () => {
    expect(isAllowedOrigin(url, 'https://dev.arenait.co')).toBe(true);
  });

  it('rechaza otro origen, otro subdominio o distinto protocolo', () => {
    expect(isAllowedOrigin(url, 'https://evil.example')).toBe(false);
    expect(isAllowedOrigin(url, 'https://www.arenait.co')).toBe(false);
    expect(isAllowedOrigin(url, 'http://dev.arenait.co')).toBe(false);
  });

  it('rechaza un Origin malformado', () => {
    expect(isAllowedOrigin(url, 'no es una url')).toBe(false);
  });

  it('sin Origin solo acepta Sec-Fetch-Site: same-origin', () => {
    expect(isAllowedOrigin(url, null)).toBe(false);
    expect(isAllowedOrigin(url, null, 'cross-site')).toBe(false);
    expect(isAllowedOrigin(url, null, 'same-origin')).toBe(true);
  });
});

describe('isJsonContentType', () => {
  it('acepta application/json con o sin charset y rechaza el resto', () => {
    expect(isJsonContentType('application/json')).toBe(true);
    expect(isJsonContentType('application/json; charset=utf-8')).toBe(true);
    expect(isJsonContentType('text/plain')).toBe(false);
    expect(isJsonContentType('application/x-www-form-urlencoded')).toBe(false);
    expect(isJsonContentType(null)).toBe(false);
  });
});

describe('leadDocumentId', () => {
  it('usa el prefijo lead. para que el documento sea privado en datasets públicos', () => {
    expect(leadDocumentId('abc')).toBe('lead.abc');
    expect(leadDocumentId()).toMatch(/^lead\.[0-9a-f-]{36}$/);
  });

  it('genera IDs distintos', () => {
    expect(leadDocumentId()).not.toBe(leadDocumentId());
  });
});

describe('constantes', () => {
  it('el tope del cuerpo cubre un mensaje máximo con margen', () => {
    // 4000 chars de mensaje en UTF-8 de hasta 4 bytes por carácter = 16000 bytes
    // para el mensaje solo: el tope debe seguir siendo un límite razonable.
    expect(MAX_BODY_BYTES).toBeGreaterThanOrEqual(16 * 1024);
  });
});

describe('atribución opcional del lead (E-3)', () => {
  function ok(extra: Record<string, unknown>) {
    const r = validateLead({ ...valid, ...extra });
    if (r.kind !== 'ok') throw new Error('el lead debía ser válido');
    return r.lead;
  }

  it('acepta valores válidos', () => {
    const lead = ok({
      pageOrigin: '/servicios/bizagi',
      referrerHost: 'WWW.Google.com',
      utmSource: 'linkedin',
      utmMedium: 'cpc',
      utmCampaign: 'lanzamiento',
    });
    expect(lead.pageOrigin).toBe('/servicios/bizagi');
    expect(lead.referrerHost).toBe('www.google.com');
    expect(lead.utmSource).toBe('linkedin');
    expect(lead.utmMedium).toBe('cpc');
    expect(lead.utmCampaign).toBe('lanzamiento');
  });

  it('sin atribución el lead es válido y no trae esas claves', () => {
    const lead = ok({});
    for (const key of ['pageOrigin', 'referrerHost', 'utmSource', 'utmMedium', 'utmCampaign']) {
      expect(key in lead).toBe(false);
    }
  });

  it('recorta valores demasiado largos sin rechazar el lead', () => {
    const lead = ok({
      pageOrigin: '/' + 'a'.repeat(500),
      utmSource: 'x'.repeat(500),
      utmMedium: 'y'.repeat(500),
      utmCampaign: 'z'.repeat(500),
    });
    expect(lead.pageOrigin).toHaveLength(200);
    expect(lead.utmSource).toHaveLength(100);
    expect(lead.utmMedium).toHaveLength(100);
    expect(lead.utmCampaign).toHaveLength(100);
  });

  it('descarta un host demasiado largo', () => {
    expect(ok({ referrerHost: 'a'.repeat(130) + '.com' }).referrerHost).toBeUndefined();
  });

  it('quita HTML, saltos de línea y caracteres de control', () => {
    const lead = ok({
      utmSource: 'goo\r\nBcc: x@y.com\u0000<script>alert(1)</script>',
      utmCampaign: 'a\u202Eb',
      pageOrigin: '/ruta\nOtra: línea',
    });
    expect(lead.utmSource).not.toMatch(/[\r\n<>]/);
    expect(lead.utmSource).not.toContain('\u0000');
    expect(lead.utmCampaign).toBe('ab');
    expect(lead.pageOrigin).not.toMatch(/[\r\n]/);
  });

  it('descarta paths que no empiezan por / o son protocol-relative', () => {
    for (const bad of [
      'servicios',
      'https://evil.example/x',
      '//evil.example',
      '<b>/x</b>',
      42,
      null,
    ]) {
      expect(ok({ pageOrigin: bad }).pageOrigin, String(bad)).toBeUndefined();
    }
  });

  it('descarta hosts inválidos y nunca rechaza el lead', () => {
    for (const bad of [
      'no es host',
      'https://google.com/ruta',
      'a.com/x?y=1',
      'user@host.com',
      'host:8080',
      '<x>',
      '',
      5,
    ]) {
      expect(ok({ referrerHost: bad }).referrerHost, String(bad)).toBeUndefined();
    }
  });
});
