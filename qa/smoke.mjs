import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-background-networking'],
});
try {
  const alt = !!process.env.ALTERNATE,
    W = alt ? 360 : 390,
    H = alt ? 670 : 844,
    output = process.env.PICS || 'qa/shots';
  mkdirSync(output, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    acceptDownloads: true,
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text());
      console.error(m.text().slice(0, 300));
    }
  });
  p.setDefaultTimeout(6200);
  // Advance only the frame clock in deterministic steps. The unmodified bundle receives normal browser inputs.
  await p.addInitScript(() => {
    let t = null,
      loop = null;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      if (loop === null || loop === cb) {
        loop = cb;
        return 1;
      }
      return raf(cb);
    };
    window.advance = (n) => {
      if (!t) t = performance.now();
      for (let i = 0; i < n; i++) loop((t += 1000 / 15));
    };
  });
  const tick = async (n) => p.evaluate((n) => window.advance(n), n);
  const loc = (id) => p.locator('#' + id);
  const tap = async (id) => {
    await loc(id).tap();
  };
  const txt = (id) => loc(id).textContent();
  const app = loc('app');
  const mode = async (m) => assert.equal(await app.getAttribute('data-mode'), m);
  const phase = async (m) => assert.equal(await app.getAttribute('data-phase'), m);
  const snap = async (name) => {
    await p.waitForTimeout(320);
    await p.screenshot({ path: resolve(output, name + '.png') });
    console.log(name);
  };
  const cdp = await ctx.newCDPSession(p);
  const drag = async (dx, dy, aim) => {
    const e = (type, x, y) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await e('touchStart', W * 0.5, H * 0.67);
    await e('touchMove', W * 0.5 + (dx * H) / 844, H * 0.67 + (dy * H) / 844);
    if (aim) {
      await tick(1);
      await snap(aim);
    }
    await e('touchEnd');
  };
  const dot = () => p.touchscreen.tap(W * 0.5, H * 0.6);
  await p.goto(process.env.URL || pathToFileURL(resolve('dist/index.html')).href);
  await p.evaluate(() => document.fonts.ready);
  await tick(8);
  await snap('home');
  await tap('sound');
  await tap('sound');
  await tap('start');
  await tick(12);
  await mode('story');
  await tap('nextline');
  await tick(9);
  await snap('letter');
  await tap('nextline');
  await tick(10);
  await snap('wish');
  await tap(alt ? 'coffee' : 'dj');
  await tick(11);
  await snap('chat');
  await tap('pair');
  await mode('play');
  await tick(7);
  await snap('sling');
  await tap('stop');
  await tap('resume');
  await drag(0, 32);
  await tick(12);
  await snap('miss');
  await tick(24);
  await phase('ready'); // Aim via the same guidance a player sees. A drag stays held until a moving target crosses it.
  for (let i = 0; i < 9; i++) {
    await phase('ready');
    if (i === 1) await snap('star');
    if (i === 2) await snap('snow');
    if (i === 5) await snap('bell');
    const x = W * 0.5,
      y = H * 0.67;
    const e = (type, dx, dy) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: x + (dx * H) / 844, y: y + (dy * H) / 844 }],
      });
    await e('touchStart', 0, 0);
    let found = false;
    for (let t = 0; t < 75; t++) {
      const dx = [-35, 105, -60, -61, 60, -73, -68, 62, -69][i];
      await e('touchMove', t % 2 ? dx + 0.5 : dx, 137);
      await tick(1);
      if ((await txt('hint')).includes('松手')) {
        found = true;
        break;
      }
    }
    assert.ok(found, 'Cannot aim step ' + i);
    if (i === 0) await snap('aim');
    if (i === 3) await snap('bellAim');
    if (i === 7) await snap('skyAim');
    await e('touchEnd');
    await tick(4);
    if (i === 0) await snap('launch');
    let frames = 0;
    while ((await app.getAttribute('data-phase')) === 'fly' && frames++ < 22) await tick(1);
    if ([3, 5, 7, 8].includes(i)) {
      await phase('relay');
      await tick(4);
      if (i === 3) {
        await snap('relay');
        await dot();
        await tick(1);
        await phase('relay');
      }
      let j = 0;
      while (!(await txt('hint')).startsWith('现在') && j++ < 34) await tick(1);
      assert.ok(j < 34);
      if (i === 5) await snap('catch');
      await dot();
      await phase('rebound');
      await tick(4);
      if (i === 5) await snap('rebound');
      await tick(5);
    }
    await phase('boost');
    await tick(9);
    if (i === 0) await snap('fly');
    if (i === 8) await snap('burst');
    await tick(24);
  }
  await mode('reward');
  await snap('cap');
  await tap('continue');
  await tick(11);
  await mode('play');
  await snap('pixel');
  await tap('stop');
  await tap('home');
  await tick(7);
  await mode('cover');
  await tap('resumeRun');
  await tick(2);
  assert.equal(await app.getAttribute('data-round'), '1');
  // Run the pixel route from visible jump cues, including the higher paths on the express and star track.
  await dot();
  let jumps = 0,
    high = false,
    jump = false,
    orbit = false;
  for (let n = 0; n < 580 && (await app.getAttribute('data-mode')) === 'play'; n++) {
    let h = await txt('hint');
    if (h.startsWith('跳！') || h.startsWith('二段跳！')) {
      await dot();
      jumps++;
      if (jumps === 1 && !jump) {
        await tick(6);
        await snap('jump');
        jump = true;
      }
      if (h.startsWith('二段跳！') && !high && (await txt('goal')).includes('极光')) {
        await tick(4);
        await snap('high');
        high = true;
      }
      if (h.startsWith('二段跳！') && (await txt('goal')).includes('星轨') && !orbit) {
        await tick(5);
        await snap('orbit');
        orbit = true;
      }
    }
    await tick(2);
  }
  console.log('pixel jumps', jumps);
  await mode('reward');
  await snap('wand');
  await tap('continue');
  await tick(10);
  await mode('post');
  await snap('post');
  await p.locator('#buddies button').first().tap();
  await tick(4);
  assert.ok(await p.locator('#buddies button').first().isDisabled());
  for (let n of [1, 0, 2]) {
    await p.locator('#buddies button').nth(n).tap();
    await tick(5);
    if (n === 1) await snap('reply');
    await tap('postNext');
  }
  await tick(10);
  await mode('play');
  await snap('bridge');
  const b = loc('paws'),
    jumpBridge = async () => tap((await b.getAttribute('data-side')) === '1' ? 'rightPaw' : 'leftPaw');
  await tap(alt ? 'rightPaw' : 'leftPaw');
  await tick(5);
  assert.equal(await b.getAttribute('data-action'), 'miss');
  await tick(9);
  for (let i = 0; i < 12; i++) {
    await jumpBridge();
    await tick(12);
    if (i === 0) await snap('cross');
    let j = 0;
    while ((await b.getAttribute('data-action')) !== 'go' && j++ < 44) await tick(1);
    assert.ok(j < 44);
    if (i === 0) await snap('green');
    if (i === 6) await snap('glacier');
    await jumpBridge();
    await tick(16);
    if (i === 5) await snap('mid');
    if (i === 9) await snap('drums');
  }
  await tick(21);
  await mode('reward');
  await snap('bag');
  await tap('continue');
  await tick(8);
  await snap('night');
  await dot();
  await tick(55);
  await snap('recover');
  await tick(9);
  if ((await txt('hint')).includes('重试')) await dot();
  let act = 0;
  for (let j = 0; j < 235 && (await app.getAttribute('data-mode')) === 'play'; j++) {
    const h = await txt('hint');
    if (h.startsWith('向右') || h.startsWith('向左')) {
      await drag(h.startsWith('向右') ? 64 : -64, 0);
      act++;
    } else if (h.startsWith('现在')) {
      await dot();
      act++;
    } else if (h.includes('重试') || h.includes('起跑')) await dot();
    await tick(4);
    if (j === 19) await snap('dream');
    if (j === 31) await snap('dreamGate');
    if (j === 91) await snap('dreamIce');
    if (j === 137) await snap('dreamRush');
  }
  console.log('moves', act);
  await mode('summit');
  await tick(24);
  await snap('summit');
  await tick(42);
  await mode('finale');
  await snap('globe');
  await drag(83, 0);
  await tick(5);
  await tap('unwrap');
  await tick(24);
  await mode('card');
  await snap('card');
  const dl = p.waitForEvent('download');
  await tap('save');
  console.log((await dl).suggestedFilename());
  await tap('library');
  await snap('album');
  await tap('dismiss');
  await tap('again');
  await mode('chat');
  await p.reload();
  await tick(10);
  await tap('closet');
  await tick(5);
  await snap('dress');
  assert.equal(await p.locator('#outfits button:enabled').count(), 5);
  await tap('wardrobeExit');
  await tap('album');
  assert.equal(await txt('count'), '1 / 6');
  assert.deepEqual(errors, []);
  console.log('SMOKE PASS');
} finally {
  await browser.close();
}
