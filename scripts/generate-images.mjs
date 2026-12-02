import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SRC = path.resolve(__dirname, '../src/assets/images');
const OUT = path.resolve(__dirname, '../src/assets/images');

const sets = {
  work: [180, 358],
  journal: [100, 150],
};

for (const [folder, widths] of Object.entries(sets)) {
  const inputDir = path.join(SRC, folder);
  const outputDir = path.join(OUT, folder);

  const files = (await readdir(inputDir)).filter((file) => /\.(webp|jpe?g|png)$/i.test(file));

  for (const file of files) {
    const name = path.parse(file).name;

    for (const width of widths) {
      const image = sharp(path.join(inputDir, file)).resize({
        width,
        withoutEnlargement: true,
      });

      const target = path.join(outputDir, `${name}-${width}`);

      await image.clone().avif({ quality: 50 }).toFile(`${target}.avif`);
      await image.clone().webp({ quality: 75 }).toFile(`${target}.webp`);
      await image
        .clone()
        .jpeg({
          quality: 78,
          mozjpeg: true,
        })
        .toFile(`${target}.jpg`);
    }
  }
}

console.log('Images generated successfully!');
