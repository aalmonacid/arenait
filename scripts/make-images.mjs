/**
 * Genera los derivados de imagen que el sitio sirve tal cual (el adaptador de
 * Cloudflare usa `imageService: 'passthrough'`, así que NO optimiza imágenes
 * en tiempo de ejecución). Ejecutar solo cuando cambien las fotos de origen:
 *
 *   node scripts/make-images.mjs
 *
 * Origen: scripts/img-src/*.jpg (fotos reales del sitio).
 * Salida (en public/, se versiona):
 *   (las og-*.jpg/png salen de `npm run og:generate`, con el logo)
 *   images/nosotros-{480,800,1200}.webp  cuadradas, para /nosotros
 *   favicon.ico                        48x48 (PNG dentro de ICO) desde favicon.svg
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'scripts/img-src';
const OUT = 'public';

await mkdir(`${OUT}/images`, { recursive: true });

// Open Graph (og-*.jpg/png): ya no se generan aquí; llevan el logo y salen de
// `npm run og:generate` (scripts/og/generate-og.mjs).

// /nosotros: tres anchos cuadrados (la imagen se muestra en un cuadrado).
for (const width of [480, 800, 1200]) {
  const info = await sharp(`${SRC}/nosotros-facade.jpg`)
    .resize(width, width, { fit: 'cover', position: 'attention' })
    .webp({ quality: 72 })
    .toFile(`${OUT}/images/nosotros-${width}.webp`);
  console.log(`nosotros-${width}.webp`, `${(info.size / 1024).toFixed(0)} KB`);
}

// favicon.ico, icon-192.png y apple-touch-icon.png salen del logo oficial («IT» y puntos
// del Tablero de Marca) y ya no se generan aquí.
