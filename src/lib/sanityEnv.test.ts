import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('sanityEnv', () => {
  it('usa production por defecto', async () => {
    const env = await import('./sanityEnv');
    expect(env.SANITY_PROJECT_ID).toBe('xbayv7k2');
    expect(env.SANITY_DATASET).toBe('production');
    expect(env.IS_PRODUCTION_DATASET).toBe(true);
  });

  it('toma el dataset de PUBLIC_SANITY_DATASET y marca el entorno como no productivo', async () => {
    vi.stubEnv('PUBLIC_SANITY_DATASET', 'development');
    vi.resetModules();
    const env = await import('./sanityEnv');
    expect(env.SANITY_DATASET).toBe('development');
    expect(env.IS_PRODUCTION_DATASET).toBe(false);
  });

  it('el aviso al dueño lleva [DEV] fuera de producción y no en producción', async () => {
    const lead = { fullName: 'Ana', company: 'Acme', corporateEmail: 'ana@acme.co' } as never;
    const prod = await import('./mailer');
    expect(prod.buildOwnerEmail(lead, 'a@b.co', 'https://x/admin').subject).toBe(
      'Nuevo contacto en Arena IT: Acme',
    );
    vi.stubEnv('PUBLIC_SANITY_DATASET', 'development');
    vi.resetModules();
    const dev = await import('./mailer');
    expect(dev.buildOwnerEmail(lead, 'a@b.co', 'https://x/admin').subject).toBe(
      '[DEV] Nuevo contacto en Arena IT: Acme',
    );
  });
});
