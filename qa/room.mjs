import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const out = resolve('qa/room-shots');
mkdirSync(out, { recursive: true });
const result = await build({
  entryPoints: ['src/room.js'],
  bundle: true,
  format: 'iife',
  globalName: 'Cabin',
  write: false,
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent(
    '<style>body{margin:0;overflow:hidden}canvas{display:block;image-rendering:pixelated;width:100vw;height:100vh}</style><canvas></canvas>',
  );
  await page.addScriptTag({ content: result.outputFiles[0].text });
  for (const [name, w, h, mode] of [
    ['home', 390, 844, 0],
    ['santa', 390, 844, 4],
    ['duo', 360, 670, 'dj'],
    ['duo2', 375, 667, 'coffee'],
    ['outfits', 780, 390, 'sheet'],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate((mode) => {
      const el = document.querySelector('canvas');
      el.width = mode === 'sheet' ? 480 : 240;
      el.height = Math.round((el.width * innerHeight) / innerWidth);
      const c = el.getContext('2d');
      c.imageSmoothingEnabled = false;
      const { room, drawHero, roomFX } = window.Cabin,
        w = el.width,
        h = el.height;
      if (mode === 'sheet') {
        c.fillStyle = '#42233e';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 7; i++)
            drawHero(c, i * 66 + 34, 72 + j * 80, 0.35, {
              outfit: i < 5 ? i : 0,
              skill: i === 5 ? 'dj' : i === 6 ? 'coffee' : '',
              pose: ['idle', 'jump', 'win'][j],
              scale: 1.18,
            });
      } else {
        c.drawImage(room(w, h), 0, 0);
        roomFX(c, 1.3);
        if (typeof mode === 'string') {
          drawHero(c, 77, h * 0.65, 1.3, { outfit: 2, scale: 1.7 });
          drawHero(c, 163, h * 0.65, 1.3, { skill: mode, scale: 1.7, flip: true });
        } else drawHero(c, w / 2, h * 0.65, 1.3, { outfit: mode, scale: mode ? 2.4 : 2.7 });
      }
    }, mode);
    await page.screenshot({ path: resolve(out, name + '.png') });
  }
  assert.deepEqual(errors, []);
  console.log('Cabin and sprites passed');
} finally {
  await browser.close();
}
