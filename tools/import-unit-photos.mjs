// Import source photos from the old WordPress media folder into src/assets.
//
// The old site stores originals in a flat /images/ directory with camera and
// Viber filenames. This script maps them to descriptive names, resizes the long
// edge to 1600 px and strips EXIF (including GPS) before they enter the repo.
//
// Usage:
//   node tools/import-unit-photos.mjs --source "C:/path/to/downloaded/images"
//
// Originals stay outside the repo. Re-running overwrites the imported files.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const sourceIndex = process.argv.indexOf('--source');
if (sourceIndex === -1 || !process.argv[sourceIndex + 1]) {
  console.error('Usage: node tools/import-unit-photos.mjs --source <dir>');
  process.exit(1);
}

const sourceDir = path.resolve(process.argv[sourceIndex + 1]);
const outputRoot = path.resolve('src/assets/units');

const manifest = {
  ap4: [
    ['viber_image_2022-06-07_19-37-39-670.jpg', '01-bedroom.jpg'],
    ['viber_image_2022-06-07_19-37-39-557.jpg', '02-living-dining.jpg'],
    ['apartman4__kuhinja.jpg', '03-kitchen-dining.jpg'],
    ['apartman4__ugaona.jpg', '04-sofa-corner.jpg'],
    ['apartman4__spavaca.jpg', '05-bedroom.jpg'],
    ['apartman4__trpezarija.jpg', '06-dining-nook.jpg'],
    ['apartman4__sank.jpg', '07-kitchen-bar.jpg'],
    ['apartman4__dnevna.jpg', '08-living-room.jpg'],
    ['wc__ap4.jpg', '09-bathroom.jpg'],
  ],
  ap2: [
    ['apartman2__dnevna__sofa.jpg', '01-living-room.jpg'],
    ['hol-ap-2-1.jpg', '02-terrace-lounge.jpg'],
    ['viber_image_2024-05-14_19-06-19-712.jpg', '03-bathroom.jpg'],
    ['hodnik-ap-2-4.jpg', '04-hallway.jpg'],
    ['spavaca-soba-ap2-5.jpg', '05-bedroom-green.jpg'],
    ['cajna-kuhinja-ap2-4.jpg', '06-tea-kitchen.jpg'],
    ['ap2terasa.jpg', '07-terrace-view.jpg'],
    ['viber_image_2026-04-10_13-05-26-111.jpg', '08-bedroom.jpg'],
    ['viber_image_2026-04-10_13-05-27-061.jpg', '09-bedroom-twin.jpg'],
    ['viber_image_2026-04-10_13-05-27-179.jpg', '10-bedroom-single-beds.jpg'],
    ['viber_image_2026-04-10_13-05-28-596.jpg', '11-bedroom-wardrobe.jpg'],
    ['viber_image_2026-04-10_13-05-29-022.jpg', '12-bedroom-window.jpg'],
  ],
  ap1: [
    ['ap1-dnevna-soba2.jpg', '01-living-room.jpg'],
    ['apartman1__wc.webp', '02-bathroom.webp'],
    ['apartman1__kuhinja.webp', '03-kitchen.webp'],
    ['apartman1__trpezarija.webp', '04-dining-room.webp'],
    ['ap-1-dnevna-soba-3.jpg', '05-living-room-tv.jpg'],
    ['ap1-spavaca-soba.jpg', '06-bedroom-single.jpg'],
    ['dnevna-soba-ap1.jpg', '07-living-room-open.jpg'],
    ['viber_image_2024-04-23_08-47-49-531-2.jpg', '08-bedroom-double.jpg'],
  ],
  ap5: [
    ['IMG_20230329_100702-1-scaled.jpg', '01-kitchen-dining.jpg'],
    ['IMG_20230329_101003-scaled.jpg', '02-living-room-tv.jpg'],
    ['IMG_20230329_100920-1-scaled.jpg', '03-living-dining.jpg'],
    ['IMG_20230329_101015-scaled.jpg', '04-lamp-detail.jpg'],
    ['IMG_20230329_095904-scaled.jpg', '05-bedroom.jpg'],
    ['IMG_20230329_100718-scaled.jpg', '06-coffee-detail.jpg'],
    ['IMG_20230329_100354-scaled.jpg', '07-bedroom-towels.jpg'],
    ['IMG_20230329_100300-scaled.jpg', '08-bathroom.jpg'],
  ],
  studio: [
    ['IMG-20250420-WA0016.jpg', '01-terrace.jpg'],
    ['IMG-20250420-WA0013.jpg', '02-interior-tv.jpg'],
    ['IMG-20250420-WA0014.jpg', '03-terrace-angle.jpg'],
    ['IMG-20250420-WA0015.jpg', '04-room.jpg'],
    ['IMG-20250420-WA0011.jpg', '05-dining-nook.jpg'],
    ['IMG-20250420-WA0012.jpg', '06-bed-detail.jpg'],
    ['IMG-20250420-WA0009.jpg', '07-sideboard-detail.jpg'],
    ['IMG-20250420-WA0010.jpg', '08-room-kitchenette.jpg'],
    ['IMG-20250420-WA0006.jpg', '09-room-wardrobe.jpg'],
    ['IMG-20250420-WA0002.jpg', '10-room-tv.jpg'],
    ['IMG-20250420-WA0004.jpg', '11-kitchen-dining.jpg'],
    ['IMG-20250420-WA0005.jpg', '12-kitchen.jpg'],
  ],
  shared: [
    ['dvoriste-1.jpg', 'yard-playground.jpg'],
    ['trambolina1.jpg', 'trampoline.jpg'],
  ],
};

let imported = 0;
let bytes = 0;

for (const [unit, files] of Object.entries(manifest)) {
  const targetDir = path.join(outputRoot, unit);
  await mkdir(targetDir, { recursive: true });

  for (const [source, target] of files) {
    const input = path.join(sourceDir, source);
    const output = path.join(targetDir, target);
    const buffer = await sharp(input)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    await writeFile(output, buffer);
    imported += 1;
    bytes += buffer.length;
  }
}

console.log(`Imported ${imported} photos (${(bytes / 1024 / 1024).toFixed(1)} MB) into ${outputRoot}`);
