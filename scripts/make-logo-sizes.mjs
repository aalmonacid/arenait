// Genera las versiones reducidas del logo que usa src/components/Logo.astro
// (2× y 3× de los altos 40 px —encabezado— y 32 px —pie—) a partir de los
// originales de 900 px en public/images. Uso: npm run images:logo
import sharp from 'sharp';

const DIR = 'public/images';
for (const name of ['logo-arena-it', 'logo-arena-it-blanco']) {
  for (const h of [64, 80, 96, 120]) {
    const out = `${DIR}/${name}-${h}.png`;
    const info = await sharp(`${DIR}/${name}.png`)
      .resize({ height: h })
      .png({ compressionLevel: 9, palette: true, quality: 90 })
      .toFile(out);
    console.log(`${out} ${info.width}x${info.height} ${info.size} B`);
  }
}
