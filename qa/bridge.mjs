import { chromium } from 'playwright-core';
import { buildSync } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-unsafe-swiftshader', '--disable-background-networking'],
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
      contents: `import {createBridge} from './src/pixelBridge.js';const r=document.querySelector('canvas');
Object.assign(window,{r,setup(skill){window.game?.dispose(); window.wins=[];window.hits=0;
 window.game=createBridge(r,{skill,onWin:v=>wins.push(v),onHit:()=>hits++,sound:{play(){}}});
 game.resize();game.update(0)},
 tap(wrong=false){game.press((game.info.side ^ +wrong)?.8:.2);},
 ticks(n,draw=true){for(let i=0;i<n;i++)game.update(1/15);if(draw)game.update(0);return [game.info,wins,hits]},
 cross(i){tap();ticks(12,false);for(let k=0;k<44&&game.info.action!=='go';k++)ticks(1,false);if(game.info.action!=='go')throw Error('Timing failed'); tap();ticks(16,false);}
 });setup('dj');`,
    },
  });
  await p.addScriptTag({ content: script.outputFiles[0].text });
  const out = resolve('qa/bridge-shots');
  mkdirSync(out, { recursive: true });
  const snap = async (file) => {
    await p.screenshot({ path: resolve(out, file + '.png') });
  };
  for (const skill of ['dj', 'coffee']) {
    if (skill === 'coffee') await p.setViewportSize({ width: 360, height: 670 });
    console.log(
      await p.evaluate((s) => {
        setup(s);
        return ticks(10);
      }, skill),
    );
    await snap(skill);
    assert.equal(
      await p.evaluate(() => {
        tap(true);
        ticks(5, false);
        return game.info.action;
      }),
      'miss',
    );
    await p.evaluate(() => ticks(9, false));
    for (let j = 0; j < 12; j++) {
      if (j === 0) {
        await p.evaluate(() => {
          tap();
          ticks(12);
        });
        await snap(skill + '-cross');
        await p.evaluate(() => {
          for (let k = 0; k < 44 && game.info.action !== 'go'; k++) ticks(1, false);
          ticks(0);
        });
        await snap(skill + '-go');
        await p.evaluate(() => {
          tap();
          ticks(16, false);
        });
      } else await p.evaluate(() => cross());
      if ([4, 9, 12].includes(j + 1)) {
        console.log(await p.evaluate(() => ticks(0)));
        await snap(skill + '-' + (j + 1));
      }
    }
    const [info, wins, hits] = await p.evaluate(() => ticks(21, false));
    assert.equal(wins.length, 1);
    assert.equal(hits, 1);
    assert.equal(info.progress, 1);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
