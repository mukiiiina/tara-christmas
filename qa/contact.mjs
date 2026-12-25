import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1620, height: 868 }, deviceScaleFactor: 1 });
  for (const [file, views] of [
    ['游戏实拍', ['aim', 'jump', 'glacier', 'dreamGate']],
    ['小屋与心愿', ['home', 'chat', 'reply', 'card']],
    ['像素雪镇', ['bellAim', 'high', 'orbit', 'summit']],
  ]) {
    const frames = await Promise.all(
      views.map(
        async (name) =>
          '<img alt="' +
          name +
          '" src="data:image/png;base64,' +
          (await readFile('qa/shots/' + name + '.png')).toString('base64') +
          '">',
      ),
    );
    await page.setContent(
      '<style>body{margin:12px;display:flex;gap:12px;background:#100d29}img{width:390px;height:844px;outline:1px solid #9a657f}</style>' +
        frames.join(''),
    );
    await page.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
    await page.screenshot({ path: file + '.png' });
  }
} finally {
  await browser.close();
}
