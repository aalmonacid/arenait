import { describe, expect, it, vi } from 'vitest';
import { buildCopyEmail, buildOwnerEmail, isMailConfigured, oneLine, sendEmail } from './mailer';
import type { Lead } from './leadValidation';

const lead: Lead = {
  fullName: 'Ana Pérez',
  company: 'Empresa SAS',
  corporateEmail: 'ana@empresa.com',
  phone: '3001234567',
  serviceOfInterest: 'business-intelligence-analitica',
  interestModel: 'celula-dedicada',
  message: 'Necesitamos un tablero.\nGracias',
  source: 'lead-capture-form',
  policyAccepted: true,
  policyVersion: '1.0',
};

const mail = { to: 'a@b.co', subject: 's', text: 't' };

describe('oneLine', () => {
  it('quita saltos de línea y recorta', () => {
    expect(oneLine('hola\r\nBcc: x@y.com   mundo')).toBe('hola Bcc: x@y.com mundo');
    expect(oneLine('x'.repeat(300)).length).toBe(120);
  });
});

describe('buildOwnerEmail', () => {
  it('incluye el detalle completo y responde al visitante', () => {
    const m = buildOwnerEmail(lead, 'dueno@arenait.co', 'https://dev.arenait.co/admin');
    expect(m.to).toBe('dueno@arenait.co');
    expect(m.replyTo).toBe('ana@empresa.com');
    expect(m.subject).toContain('Empresa SAS');
    for (const piece of [
      'Ana Pérez',
      'ana@empresa.com',
      '3001234567',
      'Business Intelligence y analítica',
      'Célula dedicada',
      'Necesitamos un tablero.',
    ]) {
      expect(m.text).toContain(piece);
    }
  });

  it('el asunto nunca tiene saltos de línea aunque el nombre los traiga', () => {
    const m = buildOwnerEmail(
      { ...lead, company: '', fullName: 'Ana\nBcc: x@y.com' },
      'd@x.co',
      'u',
    );
    expect(m.subject).not.toMatch(/[\r\n]/);
  });
});

describe('buildOwnerEmail: origen y sitio', () => {
  it('muestra «Origen» solo si hay datos de atribución', () => {
    expect(buildOwnerEmail(lead, 'd@x.co', 'u').text).not.toContain('Origen:');
    const m = buildOwnerEmail(
      {
        ...lead,
        pageOrigin: '/contacto',
        referrerHost: 'google.com',
        utmSource: 'li',
        utmCampaign: 'c1',
      },
      'd@x.co',
      'u',
    );
    expect(m.text).toContain(
      'Origen: /contacto · desde google.com · utm_source=li · utm_campaign=c1',
    );
    expect(m.text).not.toContain('utm_medium');
  });

  it('el nombre del sitio sale de la URL del sitio, sin dominio fijo', () => {
    const m = buildOwnerEmail(lead, 'd@x.co', 'u', 'https://dev.arenait.co');
    expect(m.text).toContain('desde el formulario de dev.arenait.co.');
    expect(m.text).not.toContain('formulario de arenait.co');
  });
});

describe('buildCopyEmail: portafolio', () => {
  it('incluye el enlace al portafolio con la URL del sitio', () => {
    const m = buildCopyEmail(lead, 'https://dev.arenait.co/');
    expect(m.text).toContain('https://dev.arenait.co/portafolio-arena-it.pdf');
    expect(m.text).not.toMatch(/<[a-z]/i);
  });

  it('sin URL del sitio omite el enlace', () => {
    expect(buildCopyEmail(lead).text).not.toContain('portafolio');
  });
});

describe('buildCopyEmail', () => {
  it('va al visitante como acuse fijo, con la nota de "si no fuiste tú"', () => {
    const m = buildCopyEmail(lead);
    expect(m.to).toBe('ana@empresa.com');
    expect(m.text).toContain('Si no fuiste tú');
    expect(m.replyTo).toBeUndefined();
  });

  it('no repite ningún texto libre del visitante (anti-abuso)', () => {
    const m = buildCopyEmail({
      ...lead,
      fullName: 'Visita ESTE enlace malicioso',
      company: 'EMPRESA-FALSA',
      message: 'MENSAJE-ARBITRARIO http://phishing.example',
    });
    const all = `${m.subject}\n${m.text}`;
    for (const piece of ['malicioso', 'EMPRESA-FALSA', 'ARBITRARIO', 'phishing', 'Visita']) {
      expect(all).not.toContain(piece);
    }
  });
});

describe('sendEmail', () => {
  const cfg = { apiKey: 'k', from: 'Arena IT <contacto@arenait.co>' };

  it('no envía nada sin configuración', async () => {
    const f = vi.fn();
    expect(isMailConfigured({})).toBe(false);
    expect(await sendEmail({}, mail, f)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });

  it('envía un POST a Resend con autorización y cuerpo JSON', async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    const ok = await sendEmail(cfg, { ...mail, replyTo: 'r@b.co' }, f);
    expect(ok).toBe(true);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer k');
    const body = JSON.parse(init.body);
    expect(body.to).toEqual(['a@b.co']);
    expect(body.reply_to).toBe('r@b.co');
    expect(body.from).toBe(cfg.from);
  });

  it('devuelve false sin lanzar si el proveedor rechaza o la red falla', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const rejected = vi.fn().mockResolvedValue({ ok: false, status: 422 });
    const down = vi.fn().mockRejectedValue(new Error('x'));
    expect(await sendEmail(cfg, mail, rejected)).toBe(false);
    expect(await sendEmail(cfg, mail, down)).toBe(false);
    spy.mockRestore();
  });
});
