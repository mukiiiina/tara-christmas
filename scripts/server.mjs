import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import QRCode from 'qrcode';
import { gzipSync } from 'node:zlib';
const port = +(process.env.PORT || 4173);
const ip = Object.entries(networkInterfaces())
  .sort(([a], [b]) => Number(!/WLAN|Wi-Fi/i.test(a)) - Number(!/WLAN|Wi-Fi/i.test(b)))
  .flatMap(([, l]) => l)
  .find(
    (x) =>
      !x.internal && x.family === 'IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address),
  )?.address;
let cached;
function currentBuild() {
  const index = existsSync('dist/index.html') ? 'dist/index.html' : 'Tara-圣诞树顶见.html';
  const stamp = statSync(index).mtimeMs;
  if (index !== cached?.index || stamp !== cached?.stamp) {
    const payload = readFileSync(index);
    cached = { index, stamp, payload, zip: gzipSync(payload, { level: 4 }) };
  }
  return cached;
}
currentBuild();
const url = 'http://' + (ip || 'localhost') + ':' + port + '/';
const qr = await QRCode.toBuffer(url, { scale: 9, margin: 3, color: { dark: '#071d3c' } });
const srv = createServer((req, res) => {
  let path = req.url.split('?')[0];
  if (path === '/qr.png') {
    res.writeHead(200, { 'Content-Type': 'image/png' });
    return res.end(qr);
  }
  if (!['/', '/index.html'].includes(path) || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404);
    return res.end();
  }
  const { zip, payload } = currentBuild();
  const gz = req.headers['accept-encoding']?.includes('gzip'),
    data = gz ? zip : payload;
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=UTF-8',
    'Cache-Control': 'no-cache',
    Vary: 'Accept-Encoding',
    'Content-Length': data.length,
    ...(gz ? { 'Content-Encoding': 'gzip' } : {}),
  });
  res.end(data);
});
srv.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error('端口 ' + port + ' 已被占用。如果已经启动游戏，请直接打开 ' + url);
  process.exitCode = 1;
});
srv.listen(port, ip ? '0.0.0.0' : '127.0.0.1', () => {
  if (ip) writeFileSync('手机扫码.png', qr);
  console.log('Tara · http://localhost:' + port + '/', url);
  console.log(ip ? '手机连接同一 Wi-Fi，打开“手机扫码.png”扫码试玩。' : '未找到局域网地址，目前仅支持本机试玩。');
  console.log('试玩时请保留此窗口。按 Ctrl+C 停止。');
});
