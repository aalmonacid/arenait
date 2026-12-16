/**
 * Proyecto y dataset de Sanity del entorno que se compila.
 *
 * Cada Worker se compila con su propia variable de compilación PUBLIC_SANITY_DATASET:
 * - producción (`arenait`, rama main):        sin definir o `production`.
 * - pruebas (`arenait-dev`, rama desarrollo): `development`.
 *
 * Se lee con import.meta.env (compilación del sitio y del Studio, que corre en el
 * navegador) y, si no existe, con process.env (CLI de Sanity). El mismo valor lo usan
 * astro.config.mjs (lectura del sitio), el cliente de escritura de leads y el Studio.
 * Ver PLAN-SALIDA-PRODUCCION.md, sección «Separación de entornos».
 */
const fromVite = import.meta.env?.PUBLIC_SANITY_DATASET;
const fromNode = typeof process !== 'undefined' ? process.env?.PUBLIC_SANITY_DATASET : undefined;

export const SANITY_PROJECT_ID = 'xbayv7k2';
export const SANITY_DATASET: string = fromVite || fromNode || 'production';
/** `false` en el entorno de pruebas: se usa, por ejemplo, para marcar los correos con [DEV]. */
export const IS_PRODUCTION_DATASET = SANITY_DATASET === 'production';
