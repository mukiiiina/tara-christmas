import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
const file = async (p) => (await readFile(p, 'utf8')).replace(/\r\n/g, '\n');
const { outputFiles } = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: ['safari16', 'chrome100'],
  minify: true,
  legalComments: 'none',
  charset: 'utf8',
});
let html = (await file('src/page.html')).replace(
  '/*style*/',
  (await file('src/style.css')) + '\n' + (await file('src/pixel.css')),
);
for (const [, name] of html.matchAll(/@file\(([^)]+)\)/g)) {
  const type = { png: 'image/png', webp: 'image/webp', ttf: 'font/ttf', woff2: 'font/woff2' }[
    name.split('.').at(-1)
  ];
  const encoded = (await readFile('media/' + name)).toString('base64');
  html = html.replaceAll('@file(' + name + ')', 'data:' + type + ';base64,' + encoded);
}
const license = (await Promise.all(['node_modules/three/LICENSE', 'media/Fusion-OFL.txt'].map(file))).join(
  '\n',
);
html = html
  .replace('/*licenses*/', () => license)
  .replace('/*script*/', () => outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
await copyFile('dist/index.html', 'Tara-圣诞树顶见.html');
console.log('Built offline HTML', (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB');
