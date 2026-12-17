import { defineConfig, envField } from 'astro/config';
import sanity from '@sanity/astro';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Señales de configuración incoherente entre entorno e indexación (solo avisan, no frenan el build).
const siteUrl = process.env.PUBLIC_SITE_URL ?? 'https://arenait.co';
const allowIndexing = process.env.PUBLIC_ALLOW_INDEXING === 'true';
const siteHost = new URL(siteUrl).hostname;
if (process.env.PUBLIC_SITE_URL && siteHost === 'arenait.co' && !allowIndexing) {
  console.warn(
    '[seo] ADVERTENCIA: PUBLIC_SITE_URL apunta a https://arenait.co pero PUBLIC_ALLOW_INDEXING no es "true": el sitio saldrá con noindex.',
  );
} else if (siteHost !== 'arenait.co' && allowIndexing) {
  console.warn(
    `[seo] ADVERTENCIA: PUBLIC_ALLOW_INDEXING es "true" con un host distinto de arenait.co (${siteHost}): se indexaría un entorno que no es producción.`,
  );
}

// Fecha del build para <lastmod> del sitemap. No se consulta Sanity desde la configuración,
// por eso los artículos usan también la fecha del build (no la de publicación).
const buildDate = new Date();

// https://astro.build/config
export default defineConfig({
  // Dominio canónico: el apex https://arenait.co (DEC-1); `www` redirige al apex por regla de Cloudflare.
  // Se define con PUBLIC_SITE_URL en las variables de compilación de cada entorno
  // (producción: https://arenait.co; pruebas: dev.arenait.co).
  site: siteUrl,
  // 'server' habilita las API routes (/api/leads), que corren como Worker de
  // Cloudflare. Las páginas de contenido se marcan `prerender = true`
  // individualmente y salen como archivos estáticos — ver CONTEXT.md §3.
  output: 'server',
  // URLs sin barra final (/contacto), igual que enlazan el menú y las redirecciones.
  trailingSlash: 'never',
  build: { format: 'file' },
  adapter: cloudflare({ imageService: 'passthrough' }),
  // Secretos que solo lee el servidor en tiempo de ejecución (Cloudflare los
  // entrega como variables del Worker, no como import.meta.env).
  env: {
    schema: {
      SANITY_API_WRITE_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_TO_OWNER: envField.string({ context: 'server', access: 'secret', optional: true }),
      LEAD_NOTIFY_WEBHOOK_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  integrations: [
    sanity({
      projectId: 'xbayv7k2',
      // Cada Worker se compila con su dataset (PUBLIC_SANITY_DATASET); ver src/lib/sanityEnv.ts.
      dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
      useCdn: false, // Recomendado para obtener los datos más recientes en operaciones críticas
      apiVersion: '2024-01-01',
      studioUrl: '/admin',
    }),
    react(),
    sitemap({
      serialize: (item) => ({ ...item, lastmod: buildDate.toISOString() }),
      // Auditoría SEO 2026-09-04 (Épica K): /admin (Sanity Studio) está prerenderizado
      // (src/pages/admin/[...index].astro) y sin este filtro aparecía publicado en
      // sitemap-0.xml real de producción — confirmado en vivo. No es contenido
      // público, se excluye explícitamente.
      // Las páginas por versión de la política (/politica-de-tratamiento-de-datos/version-n)
      // van con noindex: la vigente se indexa en /politica-de-tratamiento-de-datos.
      filter: (page) => {
        const { pathname } = new URL(page);
        return (
          !pathname.startsWith('/admin') &&
          !pathname.startsWith('/politica-de-tratamiento-de-datos/version-')
        );
      },
    }),
  ],
  vite: {
    resolve: {
      dedupe: ['react', 'react-dom', 'sanity', 'styled-components'],
    },
    optimizeDeps: {
      include: ['sanity', '@sanity/astro'],
    },
  },
});
