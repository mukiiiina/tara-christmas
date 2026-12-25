// Heart-mail express. Each world unit is one pixel at the native artwork scale.
// Upper and lower edges stay clear for the common HUD and control prompts.
const { sin, cos, PI, floor, round, max, min, abs } = Math;
const clamp = (n, lo, hi) => min(hi, max(lo, n));
const mod = (x, n) => ((x % n) + n) % n;
function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const night = '#131332',
  border = '#161636',
  mulberry = '#55274f';
const ice = '#abc8fb',
  frost = '#e3f4ff',
  milk = '#fff7e5',
  peach = '#ffa472',
  gold = '#ffcf75';
const rose = '#ea3654',
  glove = '#fffdf4',
  creamColor = '#ffefd9';
function surface(w, h) {
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  const c = image.getContext('2d');
  c.imageSmoothingEnabled = false;
  return c;
}
function box(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), round(w), round(h));
}
function pixel(c, x, y, color) {
  box(c, x, y, 1, 1, color);
}
function disk(c, x, y, r, color) {
  x = round(x);
  y = round(y);
  r = round(r);
  for (let j = -r; j <= r; j++) {
    const half = floor(Math.sqrt((r + 0.24) ** 2 - j * j));
    box(c, x - half, y + j, 2 * half + 1, 1, color);
  }
}
function line(c, x, y, X, Y, color, w = 1) {
  const len = max(1, abs(round(X) - round(x)), abs(round(Y) - round(y)));
  for (let i = 0; i <= len; i++) box(c, x + ((X - x) * i) / len, y + ((Y - y) * i) / len, w, w, color);
}
function glow(c, x, y, r, color, power = 1) {
  const grad = c.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color + '00');
  const a = c.globalAlpha;
  c.globalAlpha *= power;
  box(c, x - r, y - r, r * 2, r * 2, grad);
  c.globalAlpha = a;
}
function cross(c, x, y, r, color) {
  box(c, x - r, y, r * 2 + 1, 1, color);
  box(c, x, y - r, 1, r * 2 + 1, color);
  if (r > 2) box(c, x - 1, y - 1, 3, 3, color);
}
function heart(c, x, y, color) {
  box(c, x - 2, y - 1, 2, 3, color);
  box(c, x + 1, y - 1, 2, 3, color);
  box(c, x - 1, y, 3, 3, color);
  pixel(c, x, y + 3, color);
}
function bulb(c, x, y, color = peach, r = 5) {
  glow(c, x + 0.5, y + 0.5, r, color, 0.52);
  box(c, x - 1, y - 1, 3, 3, color);
  pixel(c, x, y, milk);
}
function fir(c, x, y, h, shade, snow, decor = false) {
  const rg = random(x * 13 + y);
  box(c, x - 1, y - h, 3, h, border);
  for (let i = 0; i < 4; i++) {
    const half = round(h * (0.092 + i * 0.045)),
      by = round(y - h + h * (0.29 + 0.213 * i));
    for (let k = -half; k <= half; k++) {
      const t = abs(k) / half,
        top = by - round(h * (0.307 - 0.266 * t ** 0.83));
      box(c, x + k, top, 1, by - top + round(2 * sin(2 * k)), shade);
      if (snow) box(c, x + k, top, 1, round(h * 0.045 + rg() * 2), snow);
    }
    if (decor)
      for (let k = -half + 2; k < half - 2; k += 6)
        bulb(c, x + k, by - 2 - round(abs(k) * 0.3), [gold, '#f68084', '#86efe3'][floor(rg() * 3)], 4);
  }
  if (decor) {
    glow(c, x, y - h, 9, gold, 0.8);
    cross(c, x, y - h, 3, '#fff4af');
  }
}
// Dot-matrix ceramic station and shop signs.
const glyph = {
  B: '65656',
  X: '55255',
  0: '75557',
  5: '74616',
  6: '34752',
  7: '71122',
  8: '75757',
  9: '75711',
  A: '25755',
  C: '34443',
  D: '65556',
  E: '74647',
  F: '74644',
  G: '34553',
  H: '55755',
  I: '72227',
  K: '55655',
  L: '44447',
  M: '57755',
  N: '57775',
  O: '25552',
  P: '65644',
  R: '65655',
  S: '34216',
  T: '72222',
  W: '55572',
  Y: '55222',
  1: '26227',
  2: '61247',
  3: '71217',
  4: '55711',
};
function sign(c, word, x, y, color) {
  for (const ch of word) {
    const bits = glyph[ch] || '00000';
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 3; i++) if (+bits[j] & (4 >> i)) pixel(c, x + i, y + j, color);
    x += 4;
  }
}
function sky(w, h, part) {
  const c = surface(w, h),
    rng = random(252 + part * 29),
    gradient = c.createLinearGradient(0, 0, 0, h);
  const colors = [
    ['#0e1031', '#292961', '#694797', '#bd568c', '#ffa284', '#373264'],
    ['#060d32', '#0c2355', '#065c80', '#33c5ba', '#99fff5', '#143269'],
    ['#08082f', '#24145e', '#852d9e', '#f667af', '#ffc693', '#322260'],
  ][part];
  [0.01, 0.2, 0.38, 0.49, 0.58, 0.8].forEach((t, i) => gradient.addColorStop(t, colors[i]));
  box(c, 0, 0, w, h, gradient);
  for (let i = 0; i < 520; i++) {
    const x = rng() * w,
      y = rng() * h * 0.55;
    c.globalAlpha = 0.19 + rng() * 0.55;
    pixel(c, x, y, rng() > 0.5 ? '#ede5ff' : '#ffaeda');
  }
  c.globalAlpha = 1;
  const x = round(w * [0.735, 0.66, 0.57][part]),
    y = round(h * [0.24, 0.31, 0.315][part]);
  if (part === 1) {
    // Polar light in two folded, translucent ribbons. Vary each vertical beam.
    for (let k = 0; k < 2; k++)
      for (let j = 0; j < w; j++) {
        const q = j / w,
          base = h * (0.318 + k * 0.055 + 0.066 * sin(q * 5.3 + 2 * k) + 0.025 * sin(q * 14 + 1.8 * k));
        const row = c.createLinearGradient(0, base - h * (0.1 + rng() * 0.128), 0, base + 3);
        row.addColorStop(0, '#42f7ff00');
        row.addColorStop(0.65, k ? '#44eff755' : '#32ffb875');
        row.addColorStop(0.95, k ? '#45eeffba' : '#50ffaaef');
        row.addColorStop(1, '#36e2ff00');
        box(c, j, 0, 1, base + 4, row);
      }
  }
  if (part === 0) {
    glow(c, x, y, 48, '#ffc076', 0.34);
    glow(c, x, y + 4, 23, '#ffd888', 0.48);
    for (let j = -17; j <= 17; j++)
      for (let i = -17; i <= 17; i++) {
        const r = i * i + j * j;
        if (r > 16.5 ** 2 || (i - 6.5) ** 2 + (j + 6) ** 2 < 16.4 ** 2) continue;
        pixel(c, x + i, y + j, r > 15 ** 2 ? '#ffbf67' : r > 13.5 ** 2 ? '#ffe397' : '#fffbd8');
      }
    cross(c, x + 6, y - 9, 2, milk);
    cross(c, x + 17, y - 5, 1, gold);
  } else {
    glow(c, x, y, 83, part === 1 ? '#95efff' : '#ff987f', 0.52);
    glow(c, x, y, 55, part === 1 ? '#a9edff' : '#ffcd8f', 0.32);
    const radius = [30, 20, 39][part],
      light = ['#fff2bd', '#fffefd', '#ffd68e'][part];
    const planet = c.createLinearGradient(0, y - radius, 0, y + radius);
    planet.addColorStop(0, light);
    planet.addColorStop(1, ['#ffb264', '#87def7', '#fc6474'][part]);
    disk(c, x, y + 1, radius, part === 1 ? '#6dd2fb' : '#ff936f');
    disk(c, x, y - 1, radius, planet);
    if (part === 2) {
      for (let j = 0; j < 11; j++) {
        const yy = j * 5 - 24,
          half = round(Math.sqrt(radius ** 2 - yy ** 2)) - 2;
        box(c, x - half, y + yy, half * 2, 1 + rng() * 3, j % 2 ? '#fffcd244' : '#f9457f42');
      }
      for (let i = 0; i < 360; i++) {
        const a = (PI * i) / 180,
          dx = 67 * cos(a),
          dy = 13 * sin(a) - 0.34 * dx;
        if (i < 180 || dx * dx + dy * dy > radius * radius) {
          box(c, x + dx, y + dy, 2, 5, '#bd55ad');
          box(c, x + dx, y + dy, 2, 3, '#ffd989');
          box(c, x + dx, y + dy, 2, 1, milk);
          box(c, x + dx * 1.09, y + dy * 1.16, 1, 1, '#ffe693');
        }
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const a = PI * (0.15 + rng() * 0.81);
        disk(c, x + 0.76 * radius * cos(a), y + 0.69 * radius * sin(a), 1 + rng() * 3, '#ffe39e55');
      }
      for (let k = 0; k < 6; k++) {
        const dx = rng() * 90 - 45,
          dy = rng() * 49 - 24;
        box(c, x + dx - 14, y + dy, 15 + rng() * 30, 1, '#fff8de67');
      }
    }
  }
  for (let i = 0; i < 15; i++) {
    const sx = rng() * w,
      sy = (0.127 + rng() * 0.3) * h;
    cross(c, sx, sy, i % 3 === 0 ? 2 : 1, i % 2 ? '#ffecb7' : '#afcfff');
  }
  return c.canvas;
}
// Tiny original character sprites, expressed in solid pixel runs. The same head
// and eye shapes are shared between the runner and both companion costumes.
function tara(c, x, y, t, pose, partner, frame, blinkNow) {
  const run = pose === 'run',
    fly = pose === 'jump',
    hurt = pose === 'hurt',
    win = pose === 'win';
  const f = run ? frame : 0,
    step = [0, 3, 0, -3][f];
  c.save();
  c.translate(round(x), round(y) + (run && !(f % 2) ? -1 : 0));
  if (!partner) {
    // Trailing scarf with a narrow gold stripe.
    const a = round(sin(t * 16) * 2);
    box(c, -24, -16 + a, 12, 5, border);
    box(c, -22, -15 + a, 11, 3, '#bd2747');
    box(c, -17, -15, 12, 5, border);
    box(c, -17, -14, 12, 3, rose);
    box(c, -21, -15 + a, 1, 3, gold);
    box(c, -24, -14 + a, 3, 2, rose);
  }
  const paw = (px, py, s) => {
    disk(c, px, py, s + 1, border);
    disk(c, px, py, s, '#97b8e7');
    disk(c, px, py - 1, s - 1, glove);
  };
  for (const s of [-1, 1])
    paw(s * (5 + step * (s === 1 ? 1 : -1)), fly ? (s === 1 ? -6 : -3) : -3 + (s * step > 1 ? -2 : 0), 3);
  disk(c, 0, -10, 9, border);
  disk(c, 0, -10, 8, ice);
  disk(c, 1, -11, 7, glove);
  if (!partner) {
    box(c, -8, -16, 17, 5, border);
    box(c, -7, -15, 15, 3, rose);
    box(c, -3, -15, 6, 1, '#ff8877');
    box(c, 6, -15, 1, 3, gold);
  }
  for (const s of [-1, 1]) paw(s * (8 + (fly ? 2 : 0)), win ? -17 : fly && s > 0 ? -15 : -9 + s * step, 3);
  // Cheek silhouette with two small white bumps.
  const widths = [
    0, 0, 0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 14, 14, 14, 14, 13, 13, 12, 11, 10, 8, 5,
  ];
  for (let j = 5; j < widths.length; j++) {
    const w = widths[j],
      yy = -42 + j;
    box(c, -w, yy, w * 2 + 1, 1, border);
    if (j < 28) box(c, -w + 1, yy, w * 2 - 1, 1, j >= 26 ? '#99bbe9' : j >= 25 ? '#d3e6ff' : glove);
    if (j > 8 && j < 25) box(c, -w + 1, yy, j > 15 ? 2 : 1, 1, '#d5e5fc');
  }
  box(c, 0, -38, 10, 4, border);
  box(c, 2, -39, 6, 2, border);
  box(c, 2, -37, 7, 5, glove);
  box(c, 3, -38, 4, 3, glove);
  const blink = hurt || blinkNow;
  for (const ex of [-5, 7]) {
    if (blink) {
      line(c, ex - 2, -23, ex, -22, border, 1);
      line(c, ex, -22, ex + 2, -23, border, 1);
    } else {
      const w = ex < 0 ? 7 : 6;
      box(c, ex - 2, -27, w - 2, 7, '#102156');
      box(c, ex - 3, -26, w, 5, '#102156');
      box(c, ex - 2, -26, 2, 2, milk);
      box(c, ex - 2, -22, w - 2, 1, '#76deff');
      pixel(c, ex + w - 4, -23, '#76deff');
    }
  }
  if (hurt) {
    pixel(c, -9, -22, ice);
    box(c, -9, -21, 2, 3, '#67c8ff');
    cross(c, 12, -41, 3, gold);
  }
  if (partner === 'bare') return c.restore();
  if (partner === 'dj') {
    for (let i = -14; i <= 14; i++) {
      const yy = -24 - round(Math.sqrt(1 - (i / 14) ** 2) * 15);
      box(c, i, yy - 2, 2, 4, border);
      box(c, i, yy, 2, 1, '#54fced');
    }
    for (const s of [-1, 1]) {
      disk(c, s * 14, -25, 5, border);
      disk(c, s * 14, -25, 4, '#328ca6');
      disk(c, s * 14, -25, 3, '#49d6cc');
      box(c, s * 14 - 1, -27, 2, 4, milk);
    }
  } else if (partner) {
    box(c, -11, -39, 17, 4, border);
    box(c, -9, -42, 14, 5, border);
    box(c, -8, -41, 12, 5, '#f69a57');
    box(c, -12, -37, 20, 3, '#ffc878');
    box(c, -8, -10, 12, 7, border);
    box(c, -7, -9, 10, 5, '#b76644');
    box(c, -5, -9, 3, 3, creamColor);
  } else {
    // Folded knit hat, with a pompom that swings as Tara runs.
    for (let j = 0; j < 11; j++) {
      const x0 = -11 - floor(j * 0.34),
        x1 = -5 + j;
      box(c, x0, -46 + j, x1 - x0, 1, border);
      if (j > 0) box(c, x0 + 1, -46 + j, x1 - x0 - 2, 1, '#ae183c');
      if (j > 0) box(c, -10, -46 + j, x1 + 9, 1, rose);
      if (j > 1) box(c, x1 - 3, -46 + j, 2, 1, '#ff7665');
    }
    for (let k = -14; k <= 4; k++) {
      const yy = -34 - floor((k + 12) * 0.25);
      box(c, k, yy - 1, 2, 6, border);
      box(c, k, yy, 1, 4, ice);
      box(c, k, yy, 1, k % 4 === 0 ? 2 : 3, glove);
    }
    paw(-16, -35 + round(sin(t * 8)), 3);
  }
  c.restore();
}
// Draw at native pixel scale and scale sprites as complete images. Fractional
// canvas transforms blur one-pixel eyes, especially on the smaller companion.
function spriteSheet(skill) {
  const sprites = new Map();
  return function draw(c, x, y, t, pose, companion = false) {
    const frame = pose === 'run' ? floor(t * 11) % 4 : 0;
    const blink = mod(t, 3.82) > 3.664 && pose !== 'win';
    const key = [pose, frame, blink, companion].join('/');
    if (!sprites.has(key)) {
      const sc = surface(54, 55);
      const animTime = (frame + 0.5) / 11;
      tara(sc, 28, 53, animTime, pose, companion ? skill : '', frame, blink);
      sprites.set(key, sc.canvas);
    }
    const width = companion ? 42 : 65,
      height = companion ? 43 : 66;
    c.drawImage(sprites.get(key), round(x - (width * 28) / 54), round(y - (height * 53) / 55), width, height);
  };
}
function envelope(c, x, y, t, magnetic) {
  x = round(x);
  y = round(y);
  const a = sin(t * 4);
  glow(c, x, y, 28 + a * 2, magnetic ? '#65fff4' : '#ffb161', 0.56);
  for (let i = 0; i < 4; i++) {
    const r = t * 1.3 + (i * PI) / 2;
    cross(c, x + cos(r) * 17, y + sin(r) * 15, (i % 2) + 1, i % 2 ? gold : milk);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const n = round(7 - j * 1.8),
        py = y - 4 + j * 3 + round(3 * a);
      box(c, s === 1 ? x + 10 : x - 10 - n, py, n, 3, '#9ac6fe');
      box(c, s === 1 ? x + 10 : x - 10 - n, py, n, 2, milk);
    }
  }
  box(c, x - 12, y - 8, 25, 17, '#4b2248');
  box(c, x - 11, y - 7, 23, 15, '#ffae52');
  box(c, x - 10, y - 6, 21, 13, '#fff6ca');
  for (const s of [-1, 1]) {
    line(c, x + s * 10, y + 5, x, y - 1, '#f7b16c');
    line(c, x + s * 10, y - 5, x, y + 1, '#e17150');
    line(c, x + s * 9, y - 5, x, y, '#ffc477');
  }
  heart(c, x, y, rose);
}
function barrier(c, x, y, t, high) {
  x = round(x);
  const h = high ? 35 : 24;
  for (const s of [-1, 1]) {
    box(c, x + s * 8 - 2, y - h, 5, h, border);
    box(c, x + s * 8 - 1, y - h + 2, 3, h - 3, '#bf594f');
    box(c, x + s * 8 - 4, y - 5, 9, 5, border);
    box(c, x + s * 8 - 3, y - 4, 7, 3, '#ff9357');
  }
  for (let k = 0; k < (high ? 2 : 1); k++) {
    const top = y - h + k * 12;
    box(c, x - 14, top, 29, 12, border);
    box(c, x - 13, top + 1, 27, 9, '#9b274b');
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 27; i++) pixel(c, x - 13 + i, top + 1 + j, (i + j) % 10 < 5 ? rose : milk);
    box(c, x - 13, top - 2, 27, 3, ice);
    box(c, x - 10, top - 3, 18, 3, frost);
    box(c, x + 5, top - 4, 6, 3, milk);
  }
  if (high) {
    disk(c, x, y - h - 5, 4, border);
    disk(c, x, y - h - 5, 3, rose);
    bulb(c, x, y - h - 5, '#ffa341', 8 + sin(t * 8) * 2);
  }
}
function snowWand(c, x, y) {
  for (let i = 0; i < 32; i++) box(c, x + i * 0.28, y - i, 4, 2, i % 7 < 4 ? rose : glove);
  glow(c, x + 10, y - 33, 23, gold, 0.85);
  cross(c, x + 10, y - 33, 10, gold);
  disk(c, x + 10, y - 33, 6, '#ffcf44');
  cross(c, x + 10, y - 33, 4, milk);
}
function tile(c, img, scroll) {
  for (let x = -mod(round(scroll), img.width); x < c.canvas.width; x += img.width) c.drawImage(img, x, 0);
}

export function createPixel(canvas, { skill = 'coffee', sound, onWin, onHit } = {}) {
  const c = canvas.getContext('2d', { alpha: false }),
    coffee = skill === 'coffee';
  const fx = [],
    rng = random(483);
  let w = 240,
    h = 464,
    ground = 359,
    hero = 53;
  let cloudMap;
  let t = 0,
    distance = 0,
    air = 0,
    vy = 0,
    hops = 0,
    buffer = 0,
    hitStop = 0,
    stun = 0,
    slow = false;
  let running = false,
    cleared = false,
    done = false,
    finishT = 0,
    count = 0,
    misses = 0,
    perfect = 0;
  const sprite = spriteSheet(skill);
  let message = '',
    messageT = 0,
    activeMagnet = false,
    magnetT = 0,
    pickup = null;
  const snow = Array.from({ length: 91 }, () => ({
    x: rng(),
    y: rng(),
    speed: rng() * 21 + 9,
    depth: rng(),
    bias: rng() * 6,
  }));
  const trails = [];
  let areas = [],
    part = 0,
    trans = 1,
    chain = 0,
    rewind = 0,
    returnTo = 0,
    returnFrom = 0;
  // Six beats per district, including an envelope checkpoint at its exit.
  // Spacing is expressed in seconds. Obstacles and the jump guide use the same clock.
  const items = [];
  let last = 0;
  const speeds = [91, 108, 130],
    labels = ['钟楼雪城', '极光快车', '云顶星轨'];
  const layouts = [
    [
      [1.7, 0],
      [2.32, 0],
      [1.87, 0],
      [2.28, 1],
      [2.11, 0],
      [2.36, 0],
    ],
    [
      [2.8, 1],
      [2.25, 0],
      [2.32, 2],
      [1.92, 0],
      [1.75, 1],
      [2.31, 1],
    ],
    [
      [2.87, 2],
      [1.98, 0],
      [1.57, 1],
      [2.4, 2],
      [1.82, 0],
      [2.33, 2],
    ],
  ];
  layouts.forEach((zone, p) =>
    zone.forEach(([gap, level], i) => {
      last += round(gap * speeds[p]);
      items.push({
        x: last,
        level,
        zone: p,
        type: i === zone.length - 1 ? 'letter' : 'gate',
        done: false,
        tries: 0,
      });
    }),
  );
  // Frost ledges are one-way surfaces. The first one sits under a natural
  // landing, then a higher route above the next obstacle rewards a second leap.
  const shelves = [],
    stars = [],
    gifts = [];
  function ledge(at, start, end, y, n) {
    const base = items[at],
      v = speeds[base.zone],
      a = round(base.x + start * v),
      b = round(base.x + end * v);
    shelves.push({ a, b, y, zone: base.zone });
    for (let i = 0; i < n; i++)
      stars.push({ x: round(a + ((b - a) * (i + 0.5)) / n), y: y + 24, taken: false, zone: base.zone });
  }
  function parcel(at) {
    const it = items[at];
    gifts.push({ x: round(it.x - speeds[it.zone] * 0.34), y: 110, zone: it.zone, opened: -1 });
  }
  for (const i of [0, 6, 12]) {
    const speed = speeds[items[i].zone];
    ledge(i, 0.025, i === 12 ? 0.72 : 1.01, 61, 3);
    ledge(i + 1, i === 12 ? -0.89 : -0.95, 0.44, 99, 4);
    if (i !== 12) parcel(i);
    // A roaming snowball is offset to catch the natural descent of a jump.
    const ball = items[i === 12 ? 14 : i + 2];
    if (ball.level !== 2) {
      ball.walker = true;
      ball.x += round(speed * 0.29);
    } else items[10].walker = true;
  }
  items[10].x += 30;
  ledge(3, 0.06, 0.97, 60, 3);
  parcel(3);
  ledge(8, 0.11, 0.98, 77, 3);
  ledge(15, 0.08, 0.83, 75, 3);
  parcel(9);
  for (const ball of items.filter((it) => it.walker)) {
    const v = speeds[ball.zone];
    for (let j = 0; j < 3; j++)
      stars.push({
        x: round(ball.x + (0.24 + j * 0.18) * v),
        y: 92 + (j === 1 ? 11 : 0),
        zone: ball.zone,
        taken: false,
      });
  }
  const walkerX = (it) => it.x + sin(t * 3.4) * 10;
  let perch = null,
    stomped = 0,
    bonus = 0,
    found = 0,
    spring = 0;
  function addStar(x, y, points) {
    bonus += points;
    burst(x, y, gold, 11);
    sound?.play('pop');
  }
  function touchRewards(before) {
    for (const gift of gifts) {
      if (gift.zone !== part || gift.opened >= 0 || abs(position(gift)) > 25) continue;
      if (before <= gift.y - 53 && air >= gift.y - 53 && vy > 0) {
        gift.opened = t;
        found++;
        addStar(hero + position(gift), ground - gift.y - 25, 3);
        say('顶出一颗圣诞星！  +3', 0.86);
      }
    }
    for (const s of stars) {
      if (s.zone !== part || s.taken || abs(position(s)) > 14 || abs(s.y - air - 24) > 19) continue;
      s.taken = true;
      addStar(hero + position(s), ground - s.y, 1);
    }
  }
  const position = (it) => it.x - distance;
  const heightFor = (i) => [76, 94, 137][i];
  const pace = () => speeds[part];
  const targetLevel = (it) => (it.type === 'letter' && it.tries >= 2 ? 0 : it.level);
  const nextItem = () => items.find((it) => !it.done);
  function jumpCue(it) {
    if (!it || it.zone !== part || rewind > 0 || hitStop > 0 || !running) return 0;
    const dt = position(it) / pace();
    if (dt < 0.055) return 0;
    if (perch && air > 40) return 0;
    if (!hops && dt <= (targetLevel(it) === 2 ? 1.04 : it.walker ? 0.975 : 0.665)) return 1;
    if (hops === 1 && targetLevel(it) === 2 && dt <= 0.565) return 2;
    return 0;
  }
  function say(text, duration = 1.1) {
    message = text;
    messageT = duration;
  }
  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++)
      fx.push({
        x,
        y,
        vx: rng() * 95 - 47,
        vy: -rng() * 78,
        age: 0,
        ttl: 0.26 + rng() * 0.53,
        color: i % 3 ? color : milk,
        star: i % 4 === 0,
      });
  }
  function resize() {
    const cw = canvas.clientWidth || 360,
      ch = canvas.clientHeight || 720;
    w = clamp(round((355 * cw) / ch), 254, 430);
    h = max(288, round((ch / cw) * w));
    ground = round(h * 0.744);
    hero = round(w * 0.255);
    canvas.width = w;
    canvas.height = h;
    canvas.style.imageRendering = 'pixelated';
    c.imageSmoothingEnabled = false;
    areas = [
      [sky(w, h, 0), horizon(h, ground), town(h, ground), street(h, ground), platform(h, ground)],
      [sky(w, h, 1), pass(h, ground, 1), pineLine(h, ground), null, train(h, ground)],
      [sky(w, h, 2), pass(h, ground, 2), castle(h, ground), null, rail(h, ground)],
    ];
    cloudMap = cloudLayer(h);
    render();
  }
  function jump() {
    if (hops >= 2) return;
    perch = null;
    vy = hops ? 247 : 275;
    hops++;
    buffer = 0;
    sound?.play(hops === 2 ? 'pop' : 'launch');
    burst(hero, ground - air - 2, hops === 2 ? '#75f4e9' : ice, 8);
  }
  function press() {
    if (cleared || done || rewind > 0) return;
    if (!running) {
      running = true;
      sound?.play('select');
      burst(hero - 6, ground, ice, 4);
      return;
    }
    if (hitStop > 0 || hops >= 2) {
      buffer = 0.12;
      return;
    }
    jump();
  }
  function recover(it) {
    perch = null;
    it.tries++;
    misses++;
    chain = 0;
    slow = false;
    onHit?.();
    sound?.play('miss');
    burst(hero + 10, ground - air - 16, '#ff7563', 18);
    // Keep collected mail, and retry only the current obstacle. On a third
    // attempt the companion clears a gate or brings a high letter closer.
    if (it.type === 'gate' && it.tries >= 3) {
      it.done = true;
      it.broken = true;
      say('搭子帮忙搬开了！');
      return;
    }
    rewind = 0.81;
    hitStop = 0.1;
    returnFrom = distance;
    returnTo = max(0, it.x - pace() * (it.level === 2 ? 1.74 : 1.52));
    stun = 0.51;
    say(
      it.tries >= 2
        ? '搭子来帮忙啦！'
        : it.type === 'letter'
          ? '信还在，回去再接！'
          : it.level === 2
            ? '再点一下，跳得更高！'
            : '再跳一次！',
      1.25,
    );
  }
  function collect(it, delta, dy, speed) {
    it.done = true;
    count++;
    chain++;
    const dt = max(0, delta / speed),
      whenCentered = dy - vy * dt + 260 * dt * dt;
    const accurate = abs(whenCentered) < 22;
    if (accurate) perfect++;
    burst(hero + 12, ground - air - 24, gold, 19);
    sound?.play(accurate ? 'perfect' : 'pop');
    say(activeMagnet ? '阿拍吸来了一封信！' : accurate ? '正中红心！' : '收到一封心愿信！');
    if (activeMagnet) magnetT = 0.48;
    pickup = { x: hero + delta, y: ground - air - dy - 21, age: 0, magnetic: activeMagnet };
    if (count === 3) {
      cleared = true;
      running = false;
      finishT = 0;
      slow = false;
      hitStop = 0;
      stun = 0;
      burst(hero, ground - air - 19, '#fb7d96', 18);
      say('三封都在！收到星星雪杖', 2);
    }
  }
  function simulate(dt) {
    t += dt;
    spring = max(0, spring - dt);
    messageT -= dt;
    magnetT -= dt;
    trans = min(1, trans + dt * 0.88);
    if (pickup) {
      pickup.age += dt;
      if (pickup.age > 0.48) pickup = null;
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 154 * dt;
      if (p.age > p.ttl) fx.splice(i, 1);
    }
    if (done || (!running && !cleared)) return;
    if (cleared) {
      finishT += dt;
      air = max(0, air - 175 * dt);
      if (finishT >= 1.35) {
        done = true;
        onWin?.({ score: max(72, 94 + perfect * 3 + bonus - min(22, misses * 3)), perfect });
      }
      return;
    }
    if (hitStop > 0) {
      hitStop -= dt;
      return;
    }
    stun = max(0, stun - dt);
    buffer -= dt;
    if (rewind > 0) {
      rewind = max(0, rewind - dt);
      const u = rewind / 0.81;
      distance = returnTo + (returnFrom - returnTo) * (0.5 - 0.5 * cos(u * PI));
      air = max(0, air - dt * 310);
      vy = 0;
      hops = 0;
      trails.length = 0;
      return;
    }
    const next = nextItem();
    if (next.zone !== part && distance >= items[part * 6 + 5].x + 25) {
      part = next.zone;
      trans = 0;
      say(part === 1 ? '上车！快车出发' : '星轨冲刺！', 1.05);
      burst(hero, ground - 32, '#70fff9', 22);
    }
    const focus =
      next.type === 'gate' &&
      position(next) / pace() < (next.level === 2 ? 1.25 : 0.93) &&
      position(next) > 12;
    slow = coffee && focus && air < 32 && stun <= 0;
    const speed = pace() * (slow ? 0.62 : 1);
    distance += speed * dt;
    if (perch && distance > perch.b + 4) perch = null;
    const before = air;
    if (!perch && (air > 0 || vy > 0)) {
      air += vy * dt - 260 * dt * dt;
      vy -= 520 * dt;
      if (vy < 0)
        perch =
          shelves.find(
            (ledge) =>
              ledge.zone === part &&
              distance >= ledge.a - 4 &&
              distance <= ledge.b + 4 &&
              before >= ledge.y &&
              air <= ledge.y,
          ) || null;
      if (air <= 0 || perch) {
        air = perch ? perch.y : 0;
        vy = 0;
        hops = 0;
        burst(hero - 3, ground - air - 1, ice, 4);
        if (buffer > 0) jump();
      }
    } else if (buffer > 0) jump();
    touchRewards(before);
    if (!trails.length || distance - trails.at(-1).d >= 2) {
      trails.push({ d: distance, air });
      if (trails.length > 39) trails.shift();
    }
    activeMagnet = false;
    const dx = position(next);
    if (next.walker) {
      const nx = walkerX(next) - distance;
      if (abs(nx) < 25 && before >= 27 && air <= 27 && vy < 0) {
        next.done = true;
        next.broken = true;
        chain++;
        stomped++;
        spring = 0.47;
        perch = null;
        air = 27;
        hops = 1;
        vy = 241;
        addStar(hero, ground - air, 2);
        say('踩中雪球！  +2', 0.86);
      } else if (abs(nx) < 18 && air < 23) recover(next);
      else if (nx < -22) {
        next.done = true;
        chain++;
      }
    } else if (next.type === 'gate') {
      if (abs(dx) < 18 && air < [23, 35, 64][next.level]) recover(next);
      else if (dx < -18) {
        next.done = true;
        chain++;
        burst(hero, ground - air - 23, part === 1 ? '#72ffef' : gold, 5);
        if (chain % 3 === 0) sound?.play('pop');
      }
    } else {
      const dy = heightFor(next.tries >= 2 ? 0 : next.level) + sin(t * 3) * 2 - air - 21;
      activeMagnet = (!coffee || next.tries >= 2) && abs(dx) < 40 && abs(dy) < 47 && air > 4;
      if ((abs(dx) < 18 && abs(dy) < 25) || activeMagnet) {
        collect(next, dx, dy, speed);
      } else if (dx < -39) recover(next);
    }
  }
  function hint() {
    if (cleared) return '三封都在！收到星星雪杖';
    if (!running) return '轻点起跑 · 跟着星星跳';
    const next = nextItem(),
      cue = jumpCue(next);
    if (cue === 2) return '二段跳！再点一次';
    if (cue === 1 && next.walker) return '跳！踩雪球弹上去';
    if (cue === 1)
      return next.type === 'letter' ? '跳！接住心愿信' : slow ? '跳！栗子帮你慢放' : '跳！跟着星星走';
    if (messageT > 0) return message;
    if (
      perch &&
      shelves.some((s) => s.zone === part && s.y > perch.y && s.a > distance && s.a - distance < 100)
    )
      return '再跳一次，走上层近路！';
    if (next?.walker && position(next) / pace() < 1.65) return '踩中雪球能弹起！';
    if (gifts.some((g) => g.zone === part && g.opened < 0 && position(g) > 25 && position(g) < 140))
      return '从底下顶开星星礼盒';
    if (next && position(next) / pace() < 1.64) {
      if (next.type === 'gate')
        return slow
          ? '栗子放慢了时间'
          : next.level === 2
            ? '双层礼物要二段跳'
            : next.level
              ? '越过礼物箱'
              : '准备跳过路障';
      if (targetLevel(next) === 2) return '高处的信要二段跳';
      return coffee ? '准备跳起接信' : '跳近一点，阿拍会吸住信！';
    }
    return hops === 1 ? '空中再点一次可以二段跳' : '轻点跳跃 · 空中再点二段跳';
  }
  function world(index) {
    const [skyMap, backMap, houses, streetMap, floorMap] = areas[index];
    c.drawImage(skyMap, 0, 0);
    c.globalAlpha = index === 1 ? 0.25 : 0.6;
    tile(c, cloudMap, distance * 0.032 + t * 0.72);
    c.globalAlpha = 1;
    tile(c, backMap, distance * 0.092);
    tile(c, houses, distance * (index === 1 ? 0.49 : 0.235));
    if (streetMap) tile(c, streetMap, distance * 0.58);
    c.save();
    c.translate(0, ground);
    tile(c, floorMap, distance);
    c.restore();
  }
  function render() {
    if (trans < 1) {
      world(part - 1);
      c.save();
      const x = w - (w + 75) * trans;
      c.beginPath();
      c.moveTo(x + 75, 0);
      c.lineTo(w, 0);
      c.lineTo(w, h);
      c.lineTo(x, h);
      c.closePath();
      c.clip();
      world(part);
      c.restore();
      for (let k = 0; k < 3; k++) line(c, x + 75 + 6 * k, 0, x + 6 * k, h, [milk, gold, '#ff8eae'][k], 4);
    } else world(part);
    for (let k = 0; k < 3; k++) {
      const shooting = mod(t + 1 + k * 2.6, 8.5);
      if (shooting < 1.5) {
        const sx = w * (0.87 - k * 0.15) - shooting * w * 0.31,
          sy = h * 0.106 + shooting * h * 0.104;
        for (let i = 30; i > 0; i--) {
          c.globalAlpha = (1 - i / 30) * 0.85;
          pixel(c, sx + i, sy - i * 0.61, '#ffedbe');
        }
        c.globalAlpha = 1;
        cross(c, sx, sy, 2, '#ffedbe');
        glow(c, sx, sy, 8, '#ffa884', 0.43);
      }
    }
    if (part === 0) {
      // Flying parcels pass in front of the moon above the lamp posts.
      const sx = round(mod(73 + distance * 0.17 + t * 6, w + 100) - 49),
        sy = round(h * 0.25 + 4 * sin(t * 1.5));
      for (let i = 0; i < 3; i++) {
        const bx = sx + i * 20,
          by = sy - i * 6 + round(1.2 * sin(t * 3 + i));
        if (i < 2) line(c, bx, by + 12, bx + 20, by + 6, '#8e4455');
        disk(c, bx, by, 7, night);
        disk(c, bx, by, 6, i === 1 ? '#1cdacf' : '#f44358');
        for (let j = -5; j <= 5; j++) box(c, bx + j, by - 1 - round(3 * sin(j * 0.6)), 1, 2, '#ffe286');
        line(c, bx - 4, by + 5, bx - 2, by + 11, night);
        line(c, bx + 4, by + 5, bx + 2, by + 11, night);
        box(c, bx - 4, by + 10, 9, 7, night);
        box(c, bx - 3, by + 11, 7, 5, i === 1 ? rose : '#e99348');
        box(c, bx, by + 11, 1, 5, gold);
      }
    }
    const y = ground - round(air),
      x = hero;
    for (const snowflake of snow) {
      const px = mod(
          snowflake.x * w -
            distance * (0.075 + 0.24 * snowflake.depth) -
            t * 4 +
            sin(snowflake.bias + t * 0.52) * 8,
          w,
        ),
        py = mod(snowflake.y * ground + t * snowflake.speed, ground);
      if (snowflake.depth > 0.93) cross(c, px, py, 1, '#f1e8fb');
      else pixel(c, px, py, snowflake.depth > 0.53 ? '#f0ecf8' : '#998fc9');
    }
    if (part > 0 && running)
      for (let i = 0; i < 13; i++) {
        const sx = mod(i * 107 - distance * (1.12 + i * 0.04), w + 32) - 28,
          sy = round(h * 0.141 + mod(i * 43, h * 0.54));
        box(c, sx, sy, 4 + i, 1, part === 1 ? '#98ffee61' : '#ffc3cb65');
      }
    if (chain >= 2 && !cleared) {
      const q = round(w * 0.86),
        j = round(h * 0.135);
      box(c, q - 32, j - 6, 60, 17, '#161340c9');
      box(c, q - 31, j - 7, 58, 1, '#ffc86c');
      box(c, q - 31, j + 11, 58, 1, '#e47565');
      sign(c, 'COMBO X' + chain, q - 17, j, gold);
      cross(c, q - 25, j + 2, 3, peach);
    }
    if (!cleared) {
      for (const shelf of shelves) {
        const sx = hero + shelf.a - distance;
        if (shelf.zone === part && sx < w && sx + shelf.b - shelf.a >= 0)
          snowPad(c, round(sx), ground - shelf.y, shelf.b - shelf.a, part);
      }
      for (const st of stars) {
        const sx = hero + position(st);
        if (!st.taken && st.zone === part && sx > -9 && sx < w + 9)
          festiveStar(c, sx, ground - st.y + round(2 * sin(t * 5 + st.x)));
      }
      for (const gift of gifts) {
        const sx = hero + position(gift);
        if (gift.zone === part && sx > -19 && sx < w + 19)
          bonusGift(c, sx, ground - gift.y, gift.opened < 0 ? -1 : t - gift.opened);
      }
      if (bonus) {
        const j = round(h * 0.135);
        box(c, 8, j - 6, 45, 17, '#161340c9');
        box(c, 9, j - 7, 43, 1, '#ffc86c');
        box(c, 9, j + 11, 43, 1, '#e47565');
        festiveStar(c, 17, j + 2);
        sign(c, 'X' + bonus, 27, j, gold);
      }
    }
    if (!cleared) {
      for (const it of items) {
        const dx = round(position(it)),
          ox = x + dx;
        if (ox < -38 || ox > w + 90 || (it.done && it.type === 'letter') || it.zone !== part) continue;
        if (it.walker) {
          if (!it.broken) snowPal(c, hero + walkerX(it) - distance, ground, t);
          continue;
        }
        if (!it.done) {
          const n = targetLevel(it) === 2 ? 5 : 3,
            curve = targetLevel(it) === 2 ? 106 : 64;
          for (let i = -n; i <= n; i++) {
            const u = i / (n + 1),
              ax = ox + u * pace() * (targetLevel(it) === 2 ? 0.91 : 0.565),
              ay = ground - 17 - curve * (1 - u * u);
            if (
              shelves.some(
                (s) =>
                  s.zone === part &&
                  ax > x + s.a - distance - 5 &&
                  ax < x + s.b - distance + 5 &&
                  abs(ay - ground + s.y) < 33,
              )
            )
              continue;
            if (ax < x + 20 || ax > w + 6 || (it.type === 'letter' && abs(i) < 2)) continue;
            diamond(c, ax, ay, i % 2 ? '#ffd149' : '#ff9f47');
          }
        }
        if (it.type === 'gate') {
          if (slow && !it.done) glow(c, ox, ground - 20, 42, '#f7c875', 0.46);
          if (it.broken) continue;
          if (!it.level) barrier(c, ox, ground, t, false);
          else {
            present(c, ox, ground);
            if (it.level === 2) present(c, ox, ground - 34);
          }
        } else {
          const oy = round(ground - heightFor(it.tries >= 2 ? 0 : it.level) - sin(t * 3) * 2);
          envelope(c, ox, oy, t, activeMagnet);
          const pulse = round(sin(t * 4) * 2);
          for (let k = 0; k < 2; k++) {
            const top = oy - 26 + pulse + k * 5;
            line(c, ox - 4, top, ox, top + 3, '#713158', 2);
            line(c, ox, top + 3, ox + 4, top, '#713158', 2);
            line(c, ox - 4, top, ox, top + 3, milk);
            line(c, ox, top + 3, ox + 4, top, milk);
          }
        }
      }
    }
    if (running && !rewind) {
      const pal = [
        ['#f85465', '#ffad45', '#fff0a8'],
        ['#146bef', '#25ecf4', '#dcffea'],
        ['#ea3888', '#ff9438', '#fff07f'],
      ][part];
      for (const point of trails) {
        const d = distance - point.d;
        if (d < 12 || d > x + 2) continue;
        const ty = ground - point.air - 19;
        c.globalAlpha = max(0, 0.92 - d / 78);
        for (let k = 0; k < 3; k++) box(c, x - d + 1, ty + k * 3 - 3, 4, 3, pal[k]);
        if (round(point.d) % 8 < 2) cross(c, x - d, ty + sin(d * 0.5) * 12, 2, milk);
        if (d % 6 < 2) glow(c, x - d, ty + 1, 13, pal[1], 0.7);
      }
      c.globalAlpha = 1;
    }
    const sw = max(4, round(24 - (perch ? 0 : air) * 0.096)),
      shadowY = perch ? ground - air : ground;
    box(c, x - sw / 2, shadowY, sw, 2, '#8294d2');
    box(c, x - sw / 2 + 2, shadowY + 2, sw - 4, 1, ice);
    if (spring > 0) glow(c, x, y - 12, 42, '#8cecff', spring * 1.5);
    const py = max(round(h * 0.2), ground - 95 - round(air * 0.72) + round(3 * sin(t * 3)));
    glow(c, x - 36, py - 17, 28, coffee ? gold : '#5dfff3', slow || magnetT > 0 ? 0.78 : 0.28);
    if (slow || magnetT > 0) {
      for (let i = 0; i < 3; i++)
        cross(c, x - 36 + cos(i * 2 + t) * 18, py - 16 + sin(i * 2 + t) * 17, 2, milk);
    }
    sprite(c, x - 36, py, t + 0.6, 'jump', true);
    if (coffee) {
      for (let k = 0; k < 2; k++)
        line(c, x - 41 + k * 5, py - 34, x - 42 + k * 5 + sin(t * 4), py - 39, '#f1d1c8');
    } else {
      box(c, x - 27, py - 34, 1, 6, '#77ffef');
      box(c, x - 27, py - 34, 4, 2, '#77ffef');
      box(c, x - 29, py - 29, 3, 2, '#77ffef');
    }
    if (jumpCue(nextItem())) {
      const ay = ground - 65 - air + round(sin(t * 15) * 2);
      glow(c, x, ay, 16, '#ffe260', 0.5);
      for (let k = 0; k < 2; k++) {
        line(c, x - 6, ay + k * 5, x, ay - 5 + k * 5, gold, 2);
        line(c, x, ay - 5 + k * 5, x + 6, ay + k * 5, gold, 2);
      }
    }
    if (running && air === 0)
      for (let k = 0; k < 5; k++) {
        const d = mod(t * 50 + k * 6, 28);
        box(c, x - 9 - d, ground - 1 - sin(d * 0.115) * 5, 2, 2, k % 2 ? ice : frost);
      }
    if (cleared) {
      glow(c, x, y - 30, 62, gold, 0.47);
      snowWand(c, x + 14, y - 11);
    }
    if (stun <= 0 || floor(stun * 16) % 2 === 0) c.globalAlpha = 1;
    else c.globalAlpha = 0.66;
    sprite(
      c,
      x,
      y,
      t,
      cleared ? 'win' : stun > 0 ? 'hurt' : air > 0 && !perch ? 'jump' : running ? 'run' : 'idle',
    );
    c.globalAlpha = 1;
    if (pickup) {
      const q = min(1, pickup.age / 0.32),
        tx = pickup.x + (x - pickup.x) * q,
        ty = pickup.y + (y - 24 - pickup.y) * q - 15 * sin(q * PI);
      if (pickup.magnetic && q < 1)
        for (let i = 1; i < 6; i++)
          cross(c, x + ((tx - x) * i) / 6, y - 24 + ((ty - y + 24) * i) / 6, 1, '#58fff5');
      if (q < 1) {
        c.globalAlpha = 1 - q;
        envelope(c, tx, ty, t, pickup.magnetic);
        c.globalAlpha = 1;
      }
      const r = round(pickup.age * 46);
      heart(c, x, y - 59 - r, rose);
      cross(c, x - 7, y - 56 - r, 1, gold);
      cross(c, x + 7, y - 60 - r, 1, gold);
    }
    if (!running && !cleared) {
      // Pixel-art jump button appears only before the first tap.
      const a = round(sin(t * 3) * 2);
      for (let i = 0; i < 2; i++) {
        const px = x + 27 + i * 6;
        line(c, px, ground - 22 + a, px + 4, ground - 18 + a, gold, 2);
        line(c, px + 4, ground - 18 + a, px, ground - 14 + a, gold, 2);
      }
    }
    for (const e of fx) {
      c.globalAlpha = min(1, (e.ttl - e.age) * 6);
      if (e.star) cross(c, e.x, e.y, 2, e.color);
      else box(c, e.x, e.y, 2, 2, e.color);
    }
    c.globalAlpha = 1;
  }
  resize();
  return {
    resize,
    press,
    release() {},
    move() {},
    update(dt) {
      let remain = min(0.25, max(0, dt));
      while (remain > 0) {
        const frame = min(remain, 1 / 90);
        simulate(frame);
        remain -= frame;
      }
      render();
    },
    get info() {
      return {
        goal: labels[part] + ' · ' + count + ' / 3 封',
        earned: count * 24 + perfect * 3 + bonus,
        hint: hint(),
        running,
        progress: cleared ? 1 : Math.min(0.99, distance / last),
      };
    },
  };
}

function cloudLayer(h) {
  const c = surface(480, h),
    rng = random(341);
  for (let i = 0; i < 23; i++) {
    const x = round(20 + rng() * 420),
      y = h * (0.295 + rng() * 0.236),
      r = round(4 + rng() * 8);
    c.globalAlpha = 0.34;
    for (let j = 0; j < 5; j++) {
      const px = x + j * r * 0.8,
        py = y + 3 * sin(j * 1.6);
      disk(c, px, py, r * (0.5 + rng() * 0.53), '#e790bc');
      box(c, px - r * 2, py, 4 * r, 3, '#dc87b7');
    }
    box(c, x - r * 3, y + r * 0.91, 9 * r, 1, '#ffbbac');
    box(c, x + 4 * r, y + r * 0.91 + 3, 2 * r, 1, '#fcb5a8');
  }
  return c.canvas;
}
function horizon(h, g) {
  const c = surface(540, h),
    r = random(90);
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < 540; x++) {
      const y = floor(
        h * (0.48 + i * 0.044) +
          sin((x * PI) / 90 + i * 3) * 11 +
          sin((x * PI) / 30) * 4 +
          sin((x * PI) / 270) * 19 +
          r() * 3,
      );
      box(c, x, y, 1, g - y, ['#854e87', '#644977', '#443e70'][i]);
      if (i === 0) box(c, x, y, 1, r() * 4, '#eca1ad');
      if (i === 1 && x % 5 === 0) fir(c, x, y, 9 + floor(r() * 8), '#644977', null);
    }
  }
  for (let i = 0; i < 65; i++) {
    const x = r() * 540,
      y = g - h * (0.168 + r() * 0.11),
      w = 5 + r() * 18;
    box(c, x, y, w, g - y, '#44356a');
    box(c, x - 2, y - 1, w + 4, 2, '#cd829c');
    if (r() > 0.42) box(c, x + w / 2, y - 8, 1, 8, '#734673');
    for (let j = 2; j < w - 2; j += 4)
      for (let k = 3; k < 58; k += 5)
        if (r() > 0.57) box(c, x + j, y + k, 2, 2, r() > 0.35 ? '#e59d94' : '#a67eb3');
  }
  return c.canvas;
}
function windows(c, x, y, w, h, bright = true) {
  const base = bright ? '#ff9765' : '#755b85',
    high = bright ? '#ffe79c' : '#b87d97';
  if (bright) glow(c, x + w / 2, y + h / 2, w * 1.45, '#ff7749', 0.28);
  box(c, x - 2, y - 2, w + 4, h + 5, '#191839');
  box(c, x - 1, y - 1, w + 2, h + 2, '#9f5963');
  box(c, x, y, w, h, base);
  box(c, x + 1, y, w - 2, h * 0.67, high);
  box(c, x, y + h * 0.7, w, 1, high);
  box(c, x + floor(w / 2), y, 1, h, mulberry);
  box(c, x, y + floor(h / 3), w, 1, mulberry);
  box(c, x - 2, y + h + 1, w + 4, 1, ice);
}
function clocktower(c, x, y) {
  // y is the clock centre, masonry below it extends to the platform.
  const dark = '#292043',
    edge = '#ce7a76',
    brick = '#883d61';
  box(c, x - 20, y - 23, 41, 198, dark);
  box(c, x - 18, y - 22, 37, 197, brick);
  box(c, x - 15, y - 22, 31, 194, '#5c3258');
  for (const s of [-1, 1]) {
    box(c, x + s * 17 - 1, y - 23, 3, 129, edge);
    for (let k = -18; k <= 97; k += 6) box(c, x + s * 17 - 2, y + k, 4, 1, '#ffb382');
  }
  for (let i = 0; i < 32; i++) {
    const w = round(2 + i * 0.56);
    box(c, x - w, y - 56 + i, w * 2 + 1, 1, '#332950');
    box(c, x - w, y - 56 + i, max(1, w * 0.65), 1, '#64416f');
    box(c, x - w, y - 56 + i, 2, 1, '#f8b69e');
    box(c, x + w - 2, y - 56 + i, 3, 1, ice);
    if (i % 7 === 6) box(c, x - w, y - 56 + i, w * 2, 1, '#8a5c7c');
  }
  box(c, x - 1, y - 70, 2, 15, dark);
  box(c, x, y - 69, 9, 4, '#ef435e');
  box(c, x + 5, y - 68, 6, 3, '#dc375f');
  disk(c, x, y - 56, 3, gold);
  cross(c, x, y - 56, 5, milk);
  glow(c, x, y - 56, 12, gold, 0.48);
  windows(c, x - 3, y - 39, 6, 9);
  for (const k of [-24, 18, 46]) {
    box(c, x - 23, y + k, 47, 6, dark);
    box(c, x - 23, y + k + 4, 47, 2, edge);
    box(c, x - 23, y + k - 2, 47, 3, ice);
    box(c, x - 21, y + k - 3, 42, 2, frost);
  }
  disk(c, x, y, 16, dark);
  disk(c, x, y, 14, '#e48552');
  disk(c, x, y, 13, '#783757');
  disk(c, x, y, 12, '#ffb84e');
  disk(c, x, y, 10, '#ffeab1');
  for (let a = 0; a < 12; a++) disk(c, x + cos((a * PI) / 6) * 10, y + sin((a * PI) / 6) * 10, 0, mulberry);
  line(c, x, y, x - 1, y - 8, mulberry);
  line(c, x, y, x, y + 6, mulberry, 2);
  disk(c, x, y, 1, '#54274a');
  glow(c, x, y, 23, '#ff9e54', 0.17);
  for (let k = -1; k < 2; k++) windows(c, x + 9 * k - 2, y + 27, 5, 12);
  for (let k = -2; k < 3; k++) {
    box(c, x + k * 6, y + 22, 1, 21, dark);
    bulb(c, x + k * 7, y - 19, gold, 4);
  }
}
function town(h, g) {
  const c = surface(620, h),
    rng = random(421);
  for (const x of [8, 73, 249, 391, 541, 611])
    fir(c, x, g - 29, round(67 + rng() * 60), '#303866', '#87769b');
  clocktower(c, 46, round(g - h * 0.377));
  clocktower(c, 426, round(g - h * 0.307));
  const colors = ['#763152', '#393464', '#423158', '#844460', '#375071', '#6a2e4f'];
  for (let i = 0; i < 10; i++) {
    const x = 31 + 62 * i,
      y = g - 74 - round(rng() * 34),
      col = colors[i % colors.length],
      roof = 22 + floor(rng() * 13);
    box(c, x - 31, y, 62, g - y, border);
    box(c, x - 30, y + 2, 60, g - y - 2, col);
    box(c, x + 20, y - roof + 2, 8, 28, '#522951');
    box(c, x + 19, y - roof + 2, 10, 3, ice);
    for (let k = -34; k <= 34; k++) {
      const top = round(y - roof + abs(k / 34) * roof);
      box(c, x + k, top, 1, max(2, y - top + 1), col);
      box(c, x + k, top - 4, 1, 8, night);
      box(c, x + k, top - 8, 1, 5, ice);
      box(c, x + k, top - 9, 1, 3, frost);
      if (k % 7 === 0) {
        box(c, x + k, top - 6, 1, round(6 * rng()), ice);
        bulb(c, x + k, top + 1, i % 2 ? '#fc9078' : gold, 4);
      }
    }
    windows(c, x - 4, y - roof + 9, 9, 10, true);
    for (let k = -1; k <= 1; k++) windows(c, x + k * 17 - 4, y + 8, 9, 15, rng() > 0.27);
    box(c, x - 31, y + 33, 62, 5, night);
    box(c, x - 31, y + 31, 62, 2, ice);
    const name = ['TARA', 'CAFE', 'POST', 'SNOW', 'GIFTS'][i % 5];
    box(c, x - 21, y + 26, 42, 13, night);
    box(c, x - 20, y + 27, 40, 11, i % 2 ? '#145361' : '#9e3049');
    sign(c, name, x - name.length * 2, y + 30, '#ffefae');
    for (let k = -1; k <= 1; k++) windows(c, x + k * 18 - 5, y + 43, 11, 22, true);
  }
  for (const x of [2, 127, 239, 327, 497, 559])
    fir(c, x, g - 13, round(62 + rng() * 33), '#174164', '#7392ce', true);
  const tint = c.createLinearGradient(0, g - 155, 0, g);
  tint.addColorStop(0, '#16163c00');
  tint.addColorStop(0.61, '#181a456c');
  tint.addColorStop(1, '#1a1a49eb');
  box(c, 0, g - 155, 620, 155, tint);
  return c.canvas;
}
function street(h, g) {
  const c = surface(384, h);
  for (let i = 0; i < 384; i += 16) {
    box(c, i, g - 22, 3, 22, '#101735');
    box(c, i + 1, g - 23, 1, 22, '#363860');
  }
  box(c, 0, g - 10, 384, 2, border);
  box(c, 0, g - 21, 384, 3, border);
  box(c, 0, g - 23, 384, 2, '#7177a1');
  for (let i = 0; i < 384; i += 96) {
    box(c, i - 1, g - 83, 4, 83, night);
    box(c, i, g - 82, 1, 76, '#53537c');
    box(c, i - 4, g - 8, 9, 9, night);
    box(c, i - 3, g - 12, 7, 5, night);
    box(c, i - 4, g - 75, 10, 3, night);
    box(c, i - 5, g - 90, 12, 15, night);
    box(c, i - 3, g - 88, 8, 11, '#f7965e');
    box(c, i - 2, g - 86, 6, 8, '#fff3b0');
    box(c, i - 7, g - 92, 16, 3, night);
    box(c, i - 6, g - 93, 14, 2, ice);
    box(c, i - 3, g - 95, 8, 2, frost);
    box(c, i - 1, g - 98, 4, 4, night);
    glow(c, i + 1, g - 81, 22, '#ff9862', 0.48);
    for (let k = 0; k < 96; k++) {
      const y = g - 76 + round(sin((PI * k) / 96) * 17);
      pixel(c, i + k, y, night);
      if (k % 8 === 4) bulb(c, i + k, y + 2, [gold, '#f4788a', '#7ee7d4', '#f5a26b'][floor(k / 8) % 4], 5);
    }
    if (i === 96 || i === 288) {
      box(c, i - 17, g - 54, 36, 15, night);
      box(c, i - 16, g - 53, 34, 13, '#ac635b');
      box(c, i - 15, g - 52, 32, 11, '#35244a');
      box(c, i - 17, g - 55, 36, 2, ice);
      box(c, i - 12, g - 56, 27, 1, frost);
      sign(c, i === 96 ? 'TARA' : 'POST', i - 11, g - 49, milk);
      line(c, i + 7, g - 47, i + 11, g - 47, gold);
      line(c, i + 10, g - 49, i + 12, g - 47, gold);
      line(c, i + 12, g - 47, i + 10, g - 45, gold);
    }
  }
  // Duplicate the edge post at the far end for a seamless loop.
  c.drawImage(c.canvas, 86, g - 101, 10, 45, 374, g - 101, 10, 45);
  return c.canvas;
}
function platform(h, g) {
  const c = surface(320, h - g),
    r = random(788);
  box(c, 0, 0, 320, h - g, '#181939');
  box(c, 0, 0, 320, 8, '#a2c9ff');
  box(c, 0, 0, 320, 4, '#f4fbff');
  for (let i = 0; i < 320; i += 4) {
    box(c, i, 3, 4, r() * 4, '#d2e8ff');
    if (r() > 0.52) box(c, i, 8, 2, 2 + r() * 3, '#7292cb');
  }
  for (let i = 0; i < 320; i += 20) {
    box(c, i, 10, 19, 10, '#4a537e');
    box(c, i, 11, 19, 1, '#7584ac');
    box(c, i + 1, 14, 16, 6, '#34365e');
    box(c, i, 23, 19, 2, '#51517c');
    box(c, i, 26, 19, 1, '#292b55');
    for (let j = 0; j < 3; j++) box(c, i + r() * 17, 14 + r() * 4, 3, 1, '#55557a');
    if (i % 80 === 0) {
      box(c, i + 4, 14, 10, 3, gold);
      glow(c, i + 9, 15, 10, peach, 0.46);
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = r() * 320,
      y = 28 + r() * (h - g - 28);
    box(c, x, y, 3 + r() * 19, 1, r() > 0.5 ? '#323055' : '#24224a');
    if (y < 75 && r() > 0.65) box(c, x, y, 2, 1, gold);
  }
  for (let i = 0; i < 320; i += 80) {
    for (let j = 0; j < 80; j++) {
      const u = (j - 40) / 40,
        top = round(79 - Math.sqrt(1 - u * u) * 42);
      box(c, i + j, 27, 1, top - 27, '#31365f');
      box(c, i + j, top - 8, 1, 7, '#56577e');
      pixel(c, i + j, top, '#9f829a');
      if (j % 6 === 3) bulb(c, i + j, top - 4, j % 12 === 3 ? peach : '#b07480', 5);
      if (j % 10 === 2) box(c, i + j, top - 8, 1, 7, '#31365f');
    }
    box(c, i - 4, 54, 8, h - g, '#31365f');
    box(c, i - 5, 62, 11, 5, '#616587');
    box(c, i - 1, 67, 3, h - g, '#56577e');
    for (let j = 0; j < 4; j++) {
      const x = i + 7 + r() * 61;
      disk(c, x, 108, 12 + r() * 18, '#29284a');
    }
    fir(c, i + 40, h - g, 36 + r() * 27, '#101636', '#454d76');
    fir(c, i + 29, h - g, 30, '#121636', '#454d76');
  }
  return c.canvas;
}
// The station gives way to an ice pass and a sky railway. All layers are cached.
function pass(h, g, part) {
  const c = surface(480, h),
    rng = random(38);
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < 480; x++) {
      const range =
        abs(sin((x * PI) / 120 + 1.4 * i)) * 48 +
        abs(sin((x * PI) / 40 + i * 3)) * 13 +
        sin((x * PI) / 240) * 16;
      const top = h * (0.411 + 0.057 * i) + range + rng() * 2;
      box(
        c,
        x,
        top,
        1,
        h - top,
        part === 1 ? ['#4e91bd', '#296692', '#123661'][i] : ['#d374aa', '#944f9c', '#493580'][i],
      );
      if (range < 35)
        box(
          c,
          x,
          top,
          1,
          (35 - range) * 0.76 + rng() * 7,
          part === 1 ? ['#c0faf8', '#8ed7e5', '#67acd2'][i] : ['#ffada0', '#de80ac', '#9c5ca2'][i],
        );
      if (i === 2 && x % 6 === 0)
        fir(c, x, top + 6, 9 + floor(rng() * 16), part === 1 ? '#1c406b' : '#4c367c', null);
    }
  const shade = c.createLinearGradient(0, g - 150, 0, g);
  shade.addColorStop(0, '#0b193700');
  shade.addColorStop(1, '#11143bca');
  box(c, 0, g - 150, 480, 150, shade);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 480,
      y = g - 13 - rng() * 58;
    box(c, x, y, 3 + rng() * 26, 1, i % 2 ? '#6eefff35' : '#d698ff38');
  }
  return c.canvas;
}
function pineLine(h, g) {
  const c = surface(496, h),
    r = random(993);
  for (let x = 15; x < 496; x += 25) {
    let ht = 30 + r() * 64;
    fir(c, x, g, ht, '#0b284d', '#225183');
    if (x % 5 === 0) fir(c, x + 24, g, 20 + r() * 23, '#071e45', '#1f395e');
  }
  for (let i = 0; i < 496; i += 124) {
    box(c, i + 2, g - 81, 5, 81, '#151b3c');
    box(c, i + 3, g - 80, 1, 76, '#234d6c');
    box(c, i - 7, g - 74, 22, 4, night);
    box(c, i - 6, g - 75, 20, 2, '#4879aa');
    for (let k = 0; k < 124; k++) {
      const y = g - 70 + round(sin((PI * k) / 124) * 17);
      pixel(c, i + k, y, night);
      if (k % 20 === 4) bulb(c, i + k, y + 2, k % 40 === 4 ? peach : '#41d9f0', 5);
    }
  }
  return c.canvas;
}
function castle(h, g) {
  const c = surface(530, h),
    r = random(401);
  for (let x = 0; x < 530; x += 26) {
    const n = 11 + round(r() * 88),
      y = g - n;
    box(c, x, y, 24, n, '#272058');
    box(c, x, y, 24, 2, '#a554a7');
    for (let y1 = y + 7; y1 < g; y1 += 8)
      for (let i = 3; i < 24; i += 6) if (r() > 0.3) box(c, x + i, y1, 2, 4, '#924c9b');
  }
  for (const x of [88, 239, 405]) {
    const y = g - 108 - round(r() * 40);
    for (let j = -2; j < 3; j++) {
      const a = x + j * 19,
        b = y + abs(j) * 24;
      box(c, a - 9, b, 19, g - b, '#351953');
      box(c, a - 6, b, 13, g - b, '#492473');
      box(c, a - 5, b, 2, g - b, '#90469d');
      for (let k = 0; k < 27; k++) {
        const u = round(k * 0.42);
        box(c, a - u, b + k - 25, u * 2 + 1, 1, '#351953');
        box(c, a - u, b + k - 25, u, 1, '#853373');
        pixel(c, a - u, b + k - 25, '#f999ad');
      }
      for (let k = 0; k < 5; k++) {
        box(c, a - 2, b + 7 + k * 13, 5, 9, '#311848');
        box(c, a - 1, b + 9 + k * 13, 3, 5, '#fb986b');
      }
      cross(c, a, b - 26, 3, gold);
      glow(c, a, b - 26, 11, peach, 0.45);
    }
  }
  return c.canvas;
}
function train(h, g) {
  const c = surface(288, h - g),
    r = random(832);
  for (let i = 0; i < 288; i += 144) {
    box(c, i, 13, 144, h - g, night);
    box(c, i + 2, 5, 140, h - g, '#780e43');
    box(c, i + 4, 8, 136, 75, '#c41d45');
    box(c, i + 6, 10, 132, 56, '#eb3956');
    for (const y of [17, 20, 52, 56]) box(c, i + 3, y, 138, 1, gold);
    box(c, i + 1, 3, 142, 12, '#361f45');
    box(c, i, 2, 144, 7, '#4a7092');
    box(c, i, 1, 144, 5, '#8fdffc');
    box(c, i, 0, 144, 3, milk);
    for (let j = 0; j < 6; j++) {
      const a = i + 10 + j * 22;
      windows(c, a, 26, 16, 20, true);
      box(c, a - 1, 28, 3, 18, '#b8334e');
      box(c, a + 14, 28, 3, 18, '#b8334e');
      if (j % 3 === 0) fir(c, a + 7, 46, 14, '#af4149', null);
      else if (r() > 0.4) {
        disk(c, a + 6, 40, 3, '#a34f55');
        box(c, a + 2, 43, 10, 3, '#a34f55');
      }
      bulb(c, a + 6, 12, j % 2 ? gold : peach, 5);
    }
    for (const x of [i + 19, i + 40, i + 103, i + 124]) {
      disk(c, x, 90, 15, night);
      disk(c, x, 90, 12, '#563349');
      disk(c, x, 90, 10, '#2b1938');
      disk(c, x, 90, 4, '#d67459');
      for (let k = 0; k < 8; k++)
        line(c, x, 90, x + 11 * cos((k * PI) / 4), 90 + 11 * sin((k * PI) / 4), '#92506a');
    }
    box(c, i + 4, 76, 136, 6, '#331837');
    box(c, i + 4, 77, 136, 2, '#e77044');
    box(c, i, 104, 144, 5, '#887289');
    for (let k = 0; k < 144; k += 12) box(c, i + k, 110, 8, 7, '#583458');
    for (let k = 0; k < 30; k++) box(c, i + r() * 144, 118 + r() * 40, 3 + r() * 20, 1, '#282046');
    box(c, i + 35, 60, 74, 15, '#561a40');
    box(c, i + 36, 61, 72, 13, gold);
    box(c, i + 37, 62, 70, 11, '#6b1f41');
    sign(c, 'TARA EXPRESS', i + 48, 65, milk);
  }
  return c.canvas;
}
function rail(h, g) {
  const c = surface(288, h - g);
  const rng = random(812),
    shade = c.createLinearGradient(0, 16, 0, h - g);
  shade.addColorStop(0, '#7f3e84');
  shade.addColorStop(0.43, '#402370');
  shade.addColorStop(1, '#141436');
  box(c, 0, 15, 288, h - g, shade);
  for (let i = 0; i < 145; i++) {
    const x = rng() * 288,
      y = 39 + rng() * (h - g - 39);
    if (i % 9 === 2) cross(c, x, y, 1, milk);
    else pixel(c, x, y, i % 2 ? '#ab7ade' : '#ffbc94');
  }
  for (let i = 0; i < 24; i++) {
    const a = rng() * 288,
      b = h - g - rng() * 40;
    disk(c, a, b, 6 + rng() * 21, '#3c2867');
    disk(c, a, b + 4, 6 + rng() * 19, '#21194d');
  }
  for (let j = 0; j < 288; j += 36) {
    for (let k = 0; k < 36; k++) {
      const top = round(56 - sin((PI * k) / 36) ** 0.43 * 28);
      box(c, j + k, 20, 1, top - 20, '#2d194d');
      box(c, j + k, top - 3, 1, 3, '#9b4284');
      pixel(c, j + k, top, '#fc817c');
    }
    box(c, j, 12, 35, 15, '#4d3794');
    box(c, j, 13, 35, 11, '#28195b');
    for (let i = -1; i <= 1; i++) {
      line(c, j + 16 + i * 9, 15, j + 19 + i * 9, 18, gold, 2);
      line(c, j + 19 + i * 9, 18, j + 16 + i * 9, 21, gold, 2);
    }
    bulb(c, j, 27, '#fc817c', 9);
    box(c, j - 1, 31, 3, 18, '#de6e91');
    cross(c, j, 50, 4, gold);
  }
  box(c, 0, 0, 288, 11, '#7e4aab');
  box(c, 0, 0, 288, 7, '#f987c3');
  box(c, 0, 0, 288, 3, milk);
  box(c, 0, 9, 288, 2, '#ffb667');
  return c.canvas;
}
function present(c, x, y) {
  box(c, x - 17, y - 30, 34, 30, border);
  box(c, x - 15, y - 29, 30, 28, '#cb1d51');
  box(c, x - 14, y - 28, 27, 25, '#ff4858');
  box(c, x - 18, y - 34, 36, 10, border);
  box(c, x - 17, y - 32, 34, 6, rose);
  box(c, x - 3, y - 32, 6, 31, '#ffb72f');
  box(c, x - 2, y - 32, 3, 31, '#ffea8d');
  for (let s of [-1, 1]) {
    disk(c, x + 6 * s, y - 37, 5, '#ffb326');
    disk(c, x + 6 * s, y - 37, 3, '#b7374d');
    line(c, x, y - 34, x + s * 7, y - 40, gold, 2);
  }
}
function diamond(c, x, y, col) {
  glow(c, x, y, 8, col, 0.46);
  for (let i = -4; i <= 4; i++) {
    const q = floor((4 - abs(i)) * 0.79);
    box(c, x - q, y + i, 2 * q + 1, 1, col);
    if (q) pixel(c, x - q + 1, y + i, milk);
  }
}
function festiveStar(c, x, y, r = 1) {
  glow(c, x, y, 12, '#ffc757', 0.8);
  const rows = [
    '    .    ',
    '   .+.   ',
    '   .+.   ',
    '...+++...',
    '.+*+++++.',
    ' .+++++. ',
    '  .+++.  ',
    ' .++.++. ',
    ' ..   .. ',
  ];
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch !== ' ')
        box(
          c,
          x + (i - 4) * r,
          y + (j - 4) * r,
          r,
          r,
          ch === '.' ? '#e88126' : ch === '*' ? milk : '#ffed63',
        );
    }
  });
}
function snowPad(c, left, y, len, part) {
  const dark = ['#6c294b', '#12437f', '#572479'][part],
    mid = ['#b6484e', '#1f90b6', '#b34398'][part];
  box(c, left - 1, y - 1, len + 2, 15, night);
  box(c, left, y, len, 13, dark);
  box(c, left, y + 2, len, 8, mid);
  for (let j = 3; j < len - 8; j += 12) {
    box(c, left + j, y + 5, 1, 6, dark);
    box(c, left + j + 1, y + 5, 2, 6, '#ffcf7b');
    if (j % 24 === 3) bulb(c, left + j + 7, y + 8, gold, 4);
  }
  box(c, left - 1, y - 1, len + 2, 5, ice);
  box(c, left, y - 2, len, 4, frost);
  for (let i = 2; i < len - 4; i += 9) box(c, left + i, y + 1, 3, 3 + (i % 4), ice);
  for (const dx of [2, len - 4]) {
    box(c, left + dx, y + 12, 3, 7, '#c13547');
    box(c, left + dx - 1, y + 16, 5, 3, gold);
  }
}
function snowPal(c, x, y, t) {
  x = round(x);
  y += round(sin(t * 9) * 1.6);
  for (let k of [-1, 1]) {
    disk(c, x + k * 7, y - 2 + k * round(sin(t * 12) * 2), 4, night);
    disk(c, x + k * 7, y - 2 + k * round(sin(t * 12) * 2), 3, '#566bcd');
  }
  disk(c, x, y - 13, 13, night);
  disk(c, x, y - 13, 12, ice);
  disk(c, x, y - 15, 10, frost);
  box(c, x - 12, y - 13, 25, 6, '#6c359b');
  for (let j = -9; j < 10; j += 7) box(c, x + j, y - 13, 4, 4, milk);
  for (let k of [-1, 1]) {
    box(c, x + k * 5 - 1, y - 18, 3, 6, night);
    line(c, x + k * 4, y - 19, x + k * 7, y - 21, night, 2);
  }
  box(c, x - 1, y - 14, 3, 2, peach);
  box(c, x - 12, y - 24, 25, 4, '#414ba8');
  box(c, x - 9, y - 28, 18, 5, '#7862e5');
  disk(c, x, y - 29, 3, '#71fff6');
}
function bonusGift(c, x, y, age) {
  y -= age < 0 ? 0 : round(sin(min(0.25, age) * 4 * PI) * 7);
  if (age < 0) {
    glow(c, x, y - 15, 25, gold, 0.34);
    box(c, x - 14, y - 26, 29, 27, border);
    box(c, x - 13, y - 25, 27, 25, '#aa3c32');
    box(c, x - 12, y - 25, 25, 22, '#ed6c37');
    box(c, x - 2, y - 25, 5, 24, '#ffde58');
    box(c, x - 15, y - 30, 31, 9, night);
    box(c, x - 14, y - 29, 29, 7, '#e59029');
    box(c, x - 14, y - 28, 29, 2, '#fff27d');
    for (const k of [-1, 1]) {
      disk(c, x + 5 * k, y - 33, 5, night);
      disk(c, x + 5 * k, y - 33, 4, '#ff355b');
      disk(c, x + 5 * k, y - 33, 2, '#963448');
    }
    disk(c, x, y - 12, 7, '#ad3536');
    festiveStar(c, x, y - 12);
  } else {
    box(c, x - 13, y - 20, 27, 21, night);
    box(c, x - 12, y - 19, 25, 19, '#66374b');
    box(c, x - 14, y - 21, 29, 4, '#cb8164');
    box(c, x - 10, y - 20, 21, 2, '#532038');
    if (age < 0.76) {
      const y1 = y - 32 - 42 * sin((age / 0.76) * PI * 0.78);
      festiveStar(c, x, y1, 2);
      sign(c, '3', x + 14, y1, gold);
      cross(c, x + 10, y1 + 2, 1, gold);
    }
  }
}

// Shared pixel art kit. Keep the palette, drawing grid and snow layers identical in all four chapters.
export {
  random,
  surface,
  box,
  pixel,
  disk,
  line,
  glow,
  cross,
  heart,
  bulb,
  fir,
  sign,
  sky,
  tara,
  spriteSheet,
  snowWand,
  tile,
  cloudLayer,
  horizon,
  town,
  street,
  platform,
  pass,
  pineLine,
  castle,
  present,
  festiveStar,
  snowPad,
  snowPal,
  bonusGift,
  train,
  rail,
  envelope,
  clocktower,
  diamond,
};
