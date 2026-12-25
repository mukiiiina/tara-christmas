import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-background-networking'],
});
try {
  const W = +(process.env.W || 390),
    H = +(process.env.H || 844);
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
  });
  const p = await ctx.newPage(),
    output = process.env.PICS || 'qa/now';
  mkdirSync(output, { recursive: true });
  p.on('pageerror', (e) => console.error('ERROR', e));
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 200));
  });
  p.setDefaultTimeout(5000);
  const snap = async (s) => {
    await p.waitForTimeout(610);
    await p.screenshot({ path: resolve(output, s + '.png') });
    console.log(s);
  };
  const tap = async (s) => p.locator('#' + s).tap();
  await p.goto(process.env.URL || pathToFileURL(resolve('dist/index.html')).href);
  await p.evaluate(() => document.fonts.ready);
  await snap('home');
  await tap('closet');
  await snap('closet');
  await tap('wardrobeExit');
  await tap('start');
  await snap('desk');
  await tap('nextline');
  await snap('letter');
  await tap('nextline');
  await snap('wish');
  await tap('coffee');
  await snap('chat');
  await tap('pair');
  await snap('sling');
  await tap('stop');
  await snap('pause');
  await tap('home');
  await snap('resume');
  for (let r = 1; r < 4; r++) {
    await tap('map');
    if (r === 1) await snap('map');
    await p.locator('#stations button').nth(r).tap();
    await tap('dj');
    await tap('pair');
    await snap('level' + (r + 1));
    if (r === 2) {
      await tap('rightPaw');
      await snap('bridge');
    }
    await tap('stop');
    await tap('home');
  }
} finally {
  await browser.close();
}
