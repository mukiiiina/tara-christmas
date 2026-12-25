// Run from the project root with node qa/pixel.mjs. The harness inspects a
// local copy of the game state and passes all input through the public API.
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--disable-background-networking'],
});
try {
  const base = resolve('qa/pixel-shots');
  mkdirSync(base, { recursive: true });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  await p.setContent(
    '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{width:100vw;height:100dvh;display:block}</style><canvas></canvas>',
  );
  let source = readFileSync('src/pixel.js', 'utf8')
    .split('// Shared pixel art kit')[0]
    .replace('export function createPixel', 'function createPixel');
  // The harness only reads motion state to verify optional platform interactions.
  source = source.replace(
    /get info\s*\(\)\s*\{/,
    'get motion(){return {distance,stomped,found,bonus,platform:perch?.y,air,chain,dx:position(nextItem()||{x:9999}),walker:nextItem()?.walker}},get info(){',
  );
  await p.addScriptTag({
    content:
      source +
      ';window.setup=(skill)=>{window.wins=[];window.hits=0;window.sounds=[];window.game=createPixel(document.querySelector("canvas"),{skill,sound:{play:s=>sounds.push(s)},onHit:()=>hits++,onWin:v=>wins.push(v)});window.frames=0;};window.advance=(sec)=>{for(let i=0;i<Math.round(sec*60);i++){game.update(1/60);frames++}};window.snap=()=>({wins,hits,info:game.info,time:frames/60,motion:game.motion})',
  });
  const capture = async (name) => p.screenshot({ path: resolve(base, name + '.png') });
  for (const skill of ['coffee', 'dj']) {
    await p.evaluate((s) => setup(s), skill);
    await capture(skill + '-start');
    await p.evaluate(() => {
      advance(1);
      if (game.info.running) throw Error('Started without input');
      game.press();
      advance(1);
      game.press();
      advance(0.32);
    });
    await capture(skill + '-first');
    await p.evaluate(() => {
      advance(1.85);
    });
    await capture(skill + '-gate');
    await p.evaluate(() => {
      advance(26);
    });
    const missed = await p.evaluate(() => snap());
    assert.equal(missed.wins.length, 0);
    assert.ok(missed.hits > 3);
    await p.evaluate((s) => setup(s), skill);
    let jumps = 0;
    await p.evaluate(() => game.press());
    for (let n = 0; n < 40; n++) {
      const state = await p.evaluate(() => {
        for (let i = 0; i < 270 && !wins.length; i++) {
          if (/^(跳！|二段跳！)/.test(game.info.hint)) break;
          advance(2 / 15);
        }
        return snap();
      });
      if (state.wins.length) break;
      jumps++;
      console.log(jumps, state.time, state.hits, state.info.hint, state.info.goal);
      const name = {
        1: 'gate',
        2: 'first',
        6: 'mail',
        10: 'double',
        14: 'second',
        15: 'orbit',
        19: 'rail',
        22: 'reward',
      }[jumps];
      await p.evaluate(() => game.press());
      if (name) {
        await p.evaluate(() => advance(4 / 15));
        await capture(skill + '-' + name);
      }
    }
    const end = await p.evaluate(() => snap());
    console.log(skill, JSON.stringify(end));
    assert.equal(end.wins.length, 1);
    assert.equal(end.hits, 0);
    assert.equal(end.info.progress, 1);
    assert.ok(end.time > 35 && end.time < 52);
    await p.evaluate(() => {
      game.press();
      advance(2);
    });
    assert.equal(await p.evaluate(() => wins.length), 1);
    assert.ok(end.motion.found > 0 && end.motion.bonus > 10);
    // Jump over the street from the first lower ledge, then walk across the upper one.
    await p.evaluate((s) => setup(s), skill);
    const route = async (part) =>
      p.evaluate((part) => {
        if (part === 0) game.press();
        for (let i = 0; i < 150; i++) {
          const m = game.motion;
          if (part === 0 && game.info.hint.startsWith('跳！')) {
            game.press();
            advance(0.46);
            break;
          }
          if (part === 1 && m.platform === 61 && m.chain === 1 && m.dx < 141) break;
          if (part === 2 && m.platform === 99 && m.dx < 27) break;
          if (part === 3 && m.walker && m.dx < 85) {
            game.press();
            advance(1.03);
            break;
          }
          advance(1 / 30);
        }
        return snap();
      }, part);
    const present = await route(0);
    assert.equal(present.motion.found, 1);
    await capture(skill + '-box');
    const low = await route(1);
    assert.equal(low.motion.platform, 61);
    await capture(skill + '-low');
    await p.evaluate(() => game.press());
    const high = await route(2);
    assert.equal(high.motion.platform, 99);
    await capture(skill + '-upper');
    const bounce = await route(3);
    console.log(skill, bounce);
    assert.equal(bounce.motion.stomped, 1);
    await capture(skill + '-bounce');
    assert.equal(bounce.hits, 0);
  }
  await p.setViewportSize({ width: 360, height: 640 });
  await p.evaluate(() => {
    setup('dj');
    game.resize();
    advance(0.5);
  });
  await capture('small');
  await p.setViewportSize({ width: 412, height: 915 });
  await p.evaluate(() => {
    game.resize();
    advance(0.5);
  });
  await capture('tall');
  assert.deepEqual(errors, []);
  console.log('Pixel scene passed');
} finally {
  await browser.close();
}
