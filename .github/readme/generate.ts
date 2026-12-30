/**
 * Draws every image the README uses.
 *
 *   npm run generate
 *
 * Each image is drawn at three widths, and the README picks one with a
 * <picture> element (lib/theme.ts says which screens get which). Light and dark live inside each image. Nothing is
 * fetched, so the output only changes when the copy or the drawing code does.
 */

import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { STATIONS } from './lib/content.ts';
import { hero } from './lib/hero.ts';
import { rail } from './lib/rail.ts';
import { LAYOUTS } from './lib/theme.ts';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

function main(): void {
  mkdirSync(ASSETS, { recursive: true });
  for (const file of readdirSync(ASSETS)) {
    if (file.endsWith('.svg')) rmSync(join(ASSETS, file));
  }

  let count = 0;
  const write = (name: string, svg: string): void => {
    writeFileSync(join(ASSETS, name), svg);
    count += 1;
  };

  for (const layout of LAYOUTS) {
    write(`hero-${layout}.svg`, hero(layout));
    for (const station of STATIONS) {
      write(`step-${station.slug}-${layout}.svg`, rail(layout, station));
    }
  }
  console.log(`Drew ${count} images.`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
}
