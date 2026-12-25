import { chromium } from 'playwright-core';
import { buildSync } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--disable-background-networking'],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await p.setContent(
    '<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>',
  );
  const script = buildSync({
    bundle: true,
    write: false,
    stdin: {
      resolveDir: process.cwd(),
      contents: `import {createDream} from './src/pixelDream.js';
 const r=document.querySelector('canvas');
 Object.assign(window,{r,setup(skill){window.game?.dispose(); window.wins=[];window.hits=0;
 window.game=createDream(r,{skill,onWin:v=>wins.push(v),onHit:()=>hits++,sound:{play(){}}});
 game.resize();game.update(0)},
 tap(){game.press(.5,.7);game.release(.5,.7)},
 swipe(sign){game.press(.5,.72);game.move(.5+sign*.155,.73);game.release(.5+sign*.155,.73)},
 skip(t,auto=false){for(let i=0;i<t*60;i++){
 if(auto){const h=game.info.hint;if(h.startsWith('向右'))swipe(1);if(h.startsWith('向左'))swipe(-1);if(h.startsWith('现在'))tap()}
 game.update(1/60)}game.update(0);return [game.info,wins,hits,r.width,r.height]},
 playSlow(forceRetry=false){
 setup('dj');tap();let actions=0;
 let previousGoal='';
 let i=0;
 for(;i<235&&!wins.length;i++){
 const {hint:h,goal}=game.info;
 if(h.includes('重试')){previousGoal=goal;tap()}
 if(!forceRetry||goal===previousGoal){
 if(h.startsWith('向右')){swipe(1);actions++}
 if(h.startsWith('向左')){swipe(-1);actions++}
 if(h.startsWith('现在')){tap();actions++}
 }
 for(let n=0;n<4;n++)game.update(1/15);
 }
 game.update(0);
 return {actions,hits,wins,time:i*4/15};
 }});setup('dj');`,
    },
  });
  await p.addScriptTag({ content: script.outputFiles[0].text });
  const out = resolve('qa/dream-shots-pixel');
  mkdirSync(out, { recursive: true });
  const snap = async (file) => {
    await p.screenshot({ path: resolve(out, file + '.png') });
  };
  await snap('start');
  console.log('idle', await p.evaluate(() => skip(6)));
  console.log(
    'miss',
    await p.evaluate(() => {
      tap();
      return skip(4);
    }),
  );
  assert.equal(await p.evaluate(() => hits), 1);
  await p.evaluate(() => {
    setup('dj');
    tap();
  });
  for (const [t, k] of [
    [1.55, 'turn'],
    [4.85, 'jump'],
    [0.8, 'air'],
    [1.38, 'gate'],
    [5.62, 'purple'],
    [5.4, 'cyan'],
    [3.9, 'ice'],
    [5.4, 'twin'],
    [6.5, 'gold'],
    [3.25, 'tree'],
    [3.36, 'ascent'],
    [2.25, 'end'],
  ]) {
    const data = await p.evaluate((t) => skip(t, true), t);
    console.log(k, ...data);
    await snap(k);
  }
  console.log(errors);
  assert.deepEqual(errors, []);
  assert.deepEqual(await p.evaluate(() => wins), [{ score: 100, perfect: 5 }]);
  await p.setViewportSize({ width: 375, height: 667 });
  console.log(
    'retry',
    await p.evaluate(() => {
      setup('coffee');
      tap();
      skip(4);
      tap();
      return skip(48, true);
    }),
  );
  assert.equal(await p.evaluate(() => wins.length), 1);
  assert.equal(await p.evaluate(() => wins[0].perfect), 4);
  await snap('end-wide');
  const slow = await p.evaluate(() => playSlow());
  console.log('slow', slow);
  assert.ok(slow.time > 40 && slow.time < 45);
  assert.equal(slow.hits, 0);
  assert.deepEqual(slow.wins, [{ score: 100, perfect: 5 }]);
  const recover = await p.evaluate(() => playSlow(true));
  console.log('recover', recover);
  assert.equal(recover.hits, 5);
  assert.deepEqual(recover.wins, [{ score: 75, perfect: 0 }]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
