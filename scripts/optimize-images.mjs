import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const imagesDir = path.resolve('public/images');
const outputDir = path.resolve('public/images/webp');

const dishImages = [
  'sizzling-signature-platter.jpg',
  'sizzling-crispy-sisig-bagnet.jpg',
  'pork-sisig.jpg',
  'pork-sisig-grilled-pork-chop.jpg',
  'pork-sisig-chicken.jpg',
  'pork-sisig-chicharon-bulaklak.jpg',
  'palabok-overload.jpg',
  'beef-mami-overload.jpg',
  'chicharon-bulaklak.jpg',
  'fluffy-mango-float.jpg',
  'deep-fried-whole-bangus.jpg',
  'giant-special-tapioca.jpg',
  'grilled-bbq-pork-chop.jpg',
  'grilled-pork-belly-liempo.jpg',
];

async function optimize() {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const filename of dishImages) {
    const inputPath = path.join(imagesDir, filename);
    const outputPath = path.join(outputDir, filename.replace(/\.jpg$/, '.webp'));

    if (!fs.existsSync(inputPath)) {
      console.log(`Skipping missing: ${filename}`);
      continue;
    }

    try {
      const inputStats = fs.statSync(inputPath);
      await sharp(inputPath)
        .webp({ quality: 82, effort: 4 })
        .toFile(outputPath);

      const outputStats = fs.statSync(outputPath);
      const savings = ((inputStats.size - outputStats.size) / inputStats.size * 100).toFixed(1);
      console.log(`Converted: ${filename} -> ${path.basename(outputPath)} (${inputStats.size} -> ${outputStats.size} bytes, ${savings}% smaller)`);
    } catch (err) {
      console.error(`Failed to convert ${filename}:`, err.message);
    }
  }

  console.log('\nDone. WebP images are in public/images/webp/');
}

optimize();
