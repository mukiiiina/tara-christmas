// Pixel cabin. Draw architecture and textiles once. Only lights, flames, snow and sprites change each frame.
import {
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
  tara,
  town,
  horizon,
  festiveStar,
} from './pixel.js';
const { round, sin, cos, floor, abs, PI, max, min, sqrt } = Math;
const ink = '#18142e',
  deep = '#361c38',
  oak = '#804043',
  gold = '#ffcb73',
  ivory = '#fff1c4',
  light = '#ffd38a',
  cream = '#fffaf0',
  wine = '#941f44',
  ruby = '#e5374f';

function oval(c, x, y, w, h, col) {
  for (let i = -h; i <= h; i++) {
    const half = round(w * sqrt(1 - (i / (h + 0.2)) ** 2));
    box(c, x - half, y + i, half * 2 + 1, 1, col);
  }
}
function gradient(c, y0, y1, colors) {
  const f = c.createLinearGradient(0, y0, 0, y1);
  colors.forEach((color, i) => f.addColorStop(i / (colors.length - 1), color));
  return f;
}
function bow(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  for (let s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let j = 0; j < 20; j++) {
      const left = round(j * 0.55 + 1),
        w = j < 16 ? 8 : 7 - (j - 16);
      box(c, left, j, w + 2, 1, deep);
      box(c, left + 1, j, w, 1, j < 8 ? wine : '#be203d');
      if (j > 8) pixel(c, left + 1, j, '#fe6a53');
    }
    for (let i = 0; i < 21; i++) {
      const h = round(3 + min(i, 15) * 0.44 - max(0, i - 16) ** 1.53),
        off = -round(i * 0.11);
      box(c, i, off - h, 1, h * 2 + 1, deep);
      if (i > 0 && i < 20) {
        box(c, i, off - h + 1, 1, h * 2 - 1, '#b22146');
        box(c, i, off - h + 1, 1, h + 1, '#ed3546');
        box(c, i, off - h + 1, 1, 2, i > 10 ? '#ff9874' : '#ff684f');
        if (i > 6 && i < 18) box(c, i, off + round(0.11 * i) - 1, 1, round(0.258 * i), '#741f40');
      }
    }
    c.restore();
  }
  box(c, -5, -5, 11, 12, deep);
  box(c, -4, -4, 9, 10, '#ce2142');
  box(c, -4, -4, 8, 7, ruby);
  box(c, -2, -4, 4, 2, '#ff8461');
  c.restore();
}
function parcel(c, x, y, w, h, col, top, ribbon) {
  const left = round(x - w * 0.5),
    base = y - h;
  box(c, left - 1, base - 1, w + 3, h + 2, ink);
  box(c, left, base, w + 1, h - 1, col);
  box(c, left, base + 2, w * 0.69, h - 5, top);
  box(c, left + 1, base + 3, 1, h - 6, '#fff0cd4a');
  for (let j = base + 8; j < y - 3; j += 6)
    for (let i = left + 3; i < left + w - 1; i += 7) cross(c, i, j, 1, '#ffe4934f');
  box(c, left - 2, base - 1, w + 5, 7, deep);
  box(c, left - 1, base, w + 3, 4, top);
  box(c, left - 1, base, w + 3, 1, light);
  box(c, x - 3, base, 7, h - 1, '#771e39');
  box(c, x - 2, base, 5, h - 1, ribbon);
  box(c, x - 2, base, 1, h - 1, cream);
  for (const s of [-1, 1]) {
    oval(c, x + s * 4, base - 3, 5, 4, deep);
    oval(c, x + s * 4, base - 3, 4, 3, ribbon);
    oval(c, x + s * 4, base - 3, 2, 1, col);
  }
  box(c, x - 1, base - 4, 3, 5, ivory);
}
function candle(c, x, y, h) {
  oval(c, x, y, 9, 3, deep);
  oval(c, x, y - 1, 8, 2, gold);
  oval(c, x, y - 1, 6, 1, '#963739');
  box(c, x - 4, y - h, 9, h, '#d87540');
  box(c, x - 3, y - h, 6, h - 1, '#ffc778');
  box(c, x - 2, y - h, 2, h - 2, ivory);
  oval(c, x, y - h, 4, 1, cream);
  line(c, x, y - h, x, y - h - 5, deep);
  glow(c, x, y - h - 5, 20, '#ff742a', 0.7);
  oval(c, x, y - h - 5, 2, 4, '#ff9b36');
  oval(c, x, y - h - 5, 1, 3, '#fff7af');
  pixel(c, x + 1, y - h - 9, light);
}
function bough(c, x, y, rng) {
  for (let i = 0; i < 9; i++) {
    const r = i % 3 ? 4 : 6,
      xx = x + round(rng() * 10 - 5),
      yy = y + round(rng() * 7 - 3);
    disk(c, xx, yy, r + 1, '#17223b');
    disk(c, xx, yy - 1, r, '#114145');
    disk(c, xx - 1, yy - 2, r - 1, i % 2 ? '#116356' : '#207053');
    line(c, xx + 2, yy - 1, xx - 2, yy - 5, i % 2 ? '#2e8970' : '#48a274');
  }
}
function berries(c, x, y) {
  for (let [dx, dy] of [
    [0, 1],
    [-3, -2],
    [2, -3],
  ]) {
    disk(c, x + dx, y + dy, 3, deep);
    disk(c, x + dx, y + dy, 2, ruby);
    pixel(c, x + dx - 1, y + dy - 1, '#ffaa70');
  }
}
function windowScene(c, w, h, base, rng) {
  const cx = w / 2;
  // Painted moonlight sits behind the title. Reuse the exact town the player visits.
  const back = surface(w, base);
  box(back, 0, 0, w, base, gradient(back, 0, base, ['#0a132f', '#151b44', '#22265d', '#604983', '#e88098']));
  for (let j = 0; j < 240; j++) pixel(back, rng() * w, rng() * base, rng() > 0.8 ? '#e4eeff' : '#ffdfde66');
  for (let j = 0; j < 12; j++)
    cross(back, 23 + rng() * (w - 46), 25 + rng() * (base - 28), 1, j % 3 ? gold : cream);
  const townGround = base + 39;
  back.drawImage(horizon(238, 215), 0, townGround - 100, 270, 119);
  back.drawImage(town(285, 244), -117, townGround - 122, 310, 143);
  for (let i = 0; i < 6; i++)
    fir(
      back,
      i < 3 ? 15 + i * 13 : w - 21 - (i - 3) * 10,
      base + 9,
      29 + round(30 * rng()),
      '#0d2542',
      '#6a8dc9',
      true,
    );
  const veil = gradient(back, base - 79, base, ['#16184300', '#17225118', '#2a275558']);
  box(back, 0, base - 79, w, 79, veil);
  // Every window border is stepped by hand on the same grid as the pixel buildings.
  for (let j = 0; j < base; j++) {
    const span = round(100 * sqrt(1 - clamp((76 - j) / 63) ** 2));
    for (const [n, col] of [
      [11, ink],
      [9, '#b46348'],
      [7, '#623143'],
      [4, '#ae543c'],
      [3, '#eda366'],
      [2, '#54273b'],
    ])
      box(c, cx - span - n, j, 2 * (span + n) + 1, 1, col);
    c.drawImage(back.canvas, cx - span, j, span * 2 + 1, 1, cx - span, j, span * 2 + 1, 1);
  }
  for (let x of [cx - 68, cx + 68]) {
    box(c, x - 2, 37, 5, base - 37, '#271932');
    box(c, x - 1, 37, 2, base - 37, '#683647');
    box(c, x, 37, 1, base - 37, '#ba6251');
  }
  const mid = round(base * 0.68);
  for (const j of [mid, base]) {
    box(c, 18, j, w - 36, 5, deep);
    box(c, 18, j + 1, w - 36, 1, '#ce7660');
    box(c, 18, j + 2, w - 36, 1, oak);
  }
  for (let j = 0; j < 2; j++) {
    c.save();
    if (j) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    for (let y = 10; y < base; y++) {
      const f = y / base,
        edge = round(18 + 24 * max(0, 1 - 1.5 * f) ** 1.75 + max(0, f - 0.68) * 39);
      box(c, 0, y, edge + 2, 1, ink);
      box(c, 0, y, edge, 1, wine);
      box(c, 0, y, edge - 2, 1, '#c42b48');
      for (let k = 0; k < 4; k++) {
        const x = round((edge * k) / 4);
        box(c, x, y, 3, 1, '#731b43');
        pixel(c, x + 3, y, '#fb6250');
      }
      if (y % 16 < 2) box(c, 0, y, edge, 1, '#f2ae6436');
      if (abs(f - 0.68) < 0.021) box(c, 0, y, edge + 2, 1, abs(f - 0.68) < 0.01 ? ivory : '#ca7839');
    }
    c.restore();
  }
}
function clamp(x) {
  return max(0, min(1, x));
}
function pine(c, x, bottom, h, rng) {
  const top = bottom - h;
  box(c, x - 6, bottom - 28, 12, 24, deep);
  box(c, x - 4, bottom - 23, 5, 19, oak);
  for (let j = 0; j < 5; j++) {
    const r = round(17 + j * 7.4),
      start = top + round(h * (0.018 + j * 0.145)),
      high = round(h * 0.26);
    for (let dx = -r; dx <= r; dx++) {
      const u = abs(dx) / r;
      const y = start + round((high - 4) * u ** 0.71),
        end = start + high + round(3 * sin(dx * 0.51) + 4 * cos(dx * 0.22) + 3 * (1 - u));
      box(c, x + dx, y, 1, end - y + 5, '#13203b');
      box(c, x + dx, y + 1, 1, end - y + 2, '#0c4548');
      if (end - y > 2) {
        box(c, x + dx, y + 1, 1, end - y - 1, dx > 0 ? '#196757' : '#135455');
        box(c, x + dx, y + 3, 1, round((end - y) * 0.46), dx > 0 ? '#22866b' : '#1a705d');
      }
      if (dx % 3 === 0) box(c, x + dx, end - 1, 1, 2 + round(rng() * 2), '#2e8968');
      if (rng() > 0.785) box(c, x + dx, y + 2, 1, 2, '#52b88e');
    }
    const cord = (i) => start + high - 6 - round(6 * (i / r) ** 2) + round(sin((i / r) * 3 + j) * 1.8);
    for (let i = -r + 2; i < r - 1; i++) {
      pixel(c, x + i, cord(i) + 1, deep);
      pixel(c, x + i, cord(i), '#e48e48');
    }
    for (let i = -r + 5; i < r - 2; i += 8)
      bulb(c, x + i, cord(i), [gold, '#ff6b54', '#7afafa', '#fff6c8'][floor(rng() * 4)], 9);
    for (let i = -r + 9; i < r - 3; i += 19) {
      const px = x + i,
        py = cord(i) - 8;
      box(c, px - 1, py - 6, 3, 4, gold);
      disk(c, px, py, 5, deep);
      disk(c, px, py, 4, i % 3 ? '#a12249' : '#cc7628');
      disk(c, px - 1, py - 1, 3, i % 3 ? '#ff4b55' : '#ffbf43');
      box(c, px - 2, py - 3, 2, 2, ivory);
    }
    if (j === 1 || j === 3) bow(c, x + (j === 1 ? 8 : 16), start + high - 13, 0.55);
  }
  glow(c, x, top, 30, '#ff962d', 0.69);
  festiveStar(c, x - 1, top - 1, 2);
  cross(c, x - 1, top - 2, 2, ivory);
}
function hearth(c, w, bottom) {
  const x = w - 59,
    level = bottom - 87;
  box(c, x - 2, level, 65, 89, ink);
  box(c, x, level + 2, 61, 83, '#4e2035');
  for (let row = 0; row < 10; row++)
    for (let col = 0; col < 5; col++) {
      const lx = x + col * 14 + (row % 2 ? -7 : 0),
        ly = level + 3 + row * 8;
      const left = max(x, lx);
      box(c, left, ly, lx + 13 - left, 7, (row + col) % 2 ? '#90373c' : '#b64639');
      box(c, left, ly + 1, lx + 12 - left, 1, '#dd764f');
    }
  const flame = w - 24;
  for (let j = 0; j < 49; j++) {
    const b = round(21 * sqrt(1 - clamp((18 - j) / 18) ** 2));
    for (const [d, col] of [
      [6, deep],
      [5, '#fead61'],
      [3, '#d2693e'],
      [1, '#6e3041'],
      [0, ink],
    ])
      box(c, flame - b - d, bottom - 51 + j, b * 2 + d * 2 + 1, 1, col);
  }
  glow(c, flame, bottom - 16, 57, '#f55c13', 0.82);
  for (let j = 0; j < 2; j++) {
    const py = level + 3 + j * 7;
    box(c, x - 5 + j * 3, py, 69, 8, deep);
    box(c, x - 4 + j * 3, py + 1, 68, 4, j ? '#c45442' : '#df7745');
    box(c, x - 4 + j * 3, py + 1, 68, 1, '#ffbe69');
  }
  for (let j = 0; j < 8; j++) bulb(c, x + j * 8, level + 9, j % 2 ? gold : '#ff7760', 7);
  for (let n = 0; n < 2; n++) {
    const px = x + 11 + n * 23,
      py = level + 9;
    box(c, px - 1, py, 2, 6, gold);
    box(c, px - 5, py + 4, 12, 15, deep);
    box(c, px - 4, py + 4, 10, 14, ruby);
    oval(c, px - 3, py + 18, 8, 5, deep);
    oval(c, px - 3, py + 18, 7, 4, ruby);
    disk(c, px - 7, py + 18, 3, ivory);
    box(c, px - 6, py + 4, 14, 5, ivory);
    cross(c, px, py + 13, 2, ivory);
  }
  candle(c, x + 6, level + 2, 10);
  candle(c, x + 18, level + 2, 17);
  // Small brass lantern and snow globe tucked into the corner.
  disk(c, w - 16, level - 13, 12, deep);
  disk(c, w - 16, level - 13, 11, '#afd0f8');
  disk(c, w - 16, level - 13, 10, '#29568b');
  fir(c, w - 16, level - 4, 16, '#116356', '#eafffb', true);
  box(c, w - 23, level - 19, 2, 6, cream);
  box(c, w - 25, level - 4, 19, 7, wine);
  box(c, w - 25, level - 3, 19, 2, light);
  box(c, x - 6, bottom - 6, 66, 13, ink);
  box(c, x - 5, bottom - 5, 65, 8, '#913e3e');
  box(c, x - 4, bottom - 5, 64, 3, '#ffa958');
}
function snowflake(c, x, y, r, col) {
  for (let s of [-1, 1]) {
    line(c, x, y, x + s * r, y, col);
    line(c, x, y, x, y + s * r, col);
    line(c, x, y, x + s * (r - 1), y + (r - 1), col);
    line(c, x, y, x + s * (r - 1), y - (r - 1), col);
    for (let k of [-1, 1]) {
      pixel(c, x + s * (r - 2), y + k, col);
      pixel(c, x + k, y + s * (r - 2), col);
    }
  }
}
function rug(c, x, y, w, h) {
  for (const [size, col] of [
    [1, '#341934'],
    [0.98, '#912741'],
    [0.94, '#fca348'],
    [0.91, '#a12d4b'],
    [0.88, '#711c3e'],
    [0.83, '#c52646'],
    [0.67, '#822344'],
    [0.63, '#eb783e'],
    [0.61, '#77233e'],
    [0.57, '#a42943'],
  ])
    oval(c, x, y, round(w * size), round(h * size), col);
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12,
      xx = x + 0.75 * w * cos(a),
      yy = y + 0.75 * h * sin(a);
    if (j % 2 === 0) snowflake(c, round(xx), round(yy), 5, '#ffa957');
    else {
      heart(c, round(xx), round(yy), gold);
      pixel(c, xx + 5, yy, light);
      pixel(c, xx - 5, yy, light);
    }
  }
  for (let i = 0; i < 88; i++) {
    const a = (i * PI) / 44;
    box(c, x + w * 0.975 * cos(a), y + h * 0.974 * sin(a), 2, 1, '#ffad54');
  }
  oval(c, x, y - 2, 74, 19, deep);
  oval(c, x, y - 5, 72, 19, '#85233f');
  oval(c, x, y - 8, 72, 17, '#eb8141');
  oval(c, x, y - 10, 72, 17, ruby);
  oval(c, x, y - 12, 69, 15, '#be2040');
  oval(c, x, y - 12, 53, 10, '#932042');
}
export function room(w, h) {
  const c = surface(w, h),
    rng = random(12024),
    base = round(h * 0.474),
    floorY = round(h * 0.594),
    center = w / 2;
  box(c, 0, 0, w, h, deep);
  for (let i = 0; i < w; i += 16) {
    box(c, i, 0, 14, floorY, i % 32 ? '#73333e' : '#60303e');
    box(c, i, 0, 2, floorY, '#ae5544');
    for (let j = 0; j < 19; j++)
      box(c, i + 3 + rng() * 10, base + round(rng() * (floorY - base)), 1, round(rng() * 13), '#ffba731c');
  }
  windowScene(c, w, h, base, rng);
  for (const [j, y] of [base + 3, floorY - 9].entries()) {
    box(c, 0, y, w, 10, deep);
    box(c, 0, y + 1, w, 5, j ? '#9f4441' : '#be5443');
    box(c, 0, y + 1, w, 2, j ? '#db7952' : '#ffc170');
  }
  box(
    c,
    0,
    floorY,
    w,
    h - floorY,
    gradient(c, floorY, h, ['#65283b', '#bc5944', '#cd643f', '#923037', '#522239']),
  );
  for (let py = floorY, j = 0; py < h; py += 8 + 2 * j, j++) {
    box(c, 0, py, w, 2, '#401932');
    box(c, 0, py + 2, w, 1, '#ef965255');
    for (let x = j % 2 ? 28 : 66; x < w; x += 82) {
      box(c, x, py, 2, 9 + 2 * j, '#6c2c3b');
      pixel(c, x + 4, py + 5, deep);
      pixel(c, x - 3, py + 5, deep);
    }
    for (let n = 0; n < 19; n++)
      box(c, rng() * w, py + 3 + rng() * (4 + 2 * j), rng() * 25, 1, n % 2 ? '#f4ab5e27' : '#6f263329');
  }
  pine(c, 17, floorY + 7, round(0.296 * h), rng);
  hearth(c, w, floorY + 3);
  glow(c, w - 28, floorY - 13, 76, '#ff7b32', 0.32);
  glow(c, center, floorY + 26, 96, '#ff993f', 0.26);
  rug(c, center, round(h * 0.65) + 13, round(w * 0.585), round(h * 0.106));
  parcel(c, 10, floorY + 20, 30, 27, '#8b1242', '#ef3651', gold);
  parcel(c, 32, floorY + 24, 18, 14, '#155454', '#1c9283', gold);
  parcel(c, w - 9, floorY + 27, 28, 20, '#952245', '#ff6043', gold);
  for (let x = -6; x <= w + 6; x += 7) bough(c, x, round(7 + 5 * sin((x * PI) / 88)), rng);
  for (let j = 0; j <= w; j++) {
    const y = round(15 + 9 * abs(sin((j * 2 * PI) / w)));
    pixel(c, j, y, deep);
    if (j % 10 === 0) bulb(c, j, y + 1, j % 30 ? gold : '#ee6a77', 10);
    if (j % 32 === 12) berries(c, j, y - 8);
  }
  bow(c, center, 16, 1.25);
  festiveStar(c, center, 32, 1);
  for (let s of [-1, 1]) {
    const pos = (x) => (s < 0 ? x : w - x);
    parcel(c, pos(9), h - 23, 31, 38, '#134653', '#187965', '#ffb658');
    parcel(c, pos(25), h - 7, 34, 29, '#a92645', '#ef3753', gold);
    candle(c, pos(47), h - 6, s < 0 ? 19 : 14);
    for (let i = 0; i < 12; i++) {
      const x = pos(i * 6 - 6),
        y = round(h - 23 + sqrt(i) * 9);
      bough(c, x, y, rng);
      if (i % 3 === 0) bulb(c, x, y - 4, gold, 10);
      if (i % 4 === 3) berries(c, x, y - 7);
    }
  }
  return c.canvas;
}
export function roomFX(c, t) {
  const w = c.canvas.width,
    h = c.canvas.height,
    base = round(h * 0.474),
    floorY = round(h * 0.594),
    gx = w - 24,
    gy = floorY - 5;
  for (let i = 0; i < 38; i++) {
    const x = round(35 + ((i * 43.9) % (w - 70)) + sin(t + i) * 2),
      y = round(33 + ((i * 22.7 + t * (3 + (i % 7))) % (base - 37)));
    pixel(c, x, y, i % 3 ? '#ddfcff88' : '#fff8dd');
  }
  for (let i = 0; i < 5; i++) {
    const x = gx + i * 7 - 14,
      ht = round(13 + (i === 2 ? 18 : i % 2 === 1 ? 10 : 1) + 4 * sin(t * (5 + i) + i));
    for (let j = 0; j < ht; j++) {
      const d = round(sin(t * 6 + i + j * 0.22) * j * 0.18),
        s = max(1, round(5 * (1 - j / ht)));
      box(c, x + d - s, gy - j, s * 2, 1, '#ff5118');
      if (s > 1) box(c, x + d - s + 1, gy - j, s * 2 - 2, 1, '#ffab17');
      if (s > 3) box(c, x + d - s + 2, gy - j, s * 2 - 4, 1, '#fff19b');
    }
  }
  for (let i = 0; i < 8; i++) pixel(c, gx - 14 + ((i * 17) % 31), gy - 6 - ((i * 14 + t * 17) % 29), ivory);
  glow(c, gx, gy - 10, 46, '#ff9f28', 0.39 + sin(t * 4) * 0.12);
  for (let x = 0; x <= w; x += 20) {
    const y = round(16 + 9 * abs(sin((x * 2 * PI) / w)));
    glow(c, x, y, 14, gold, 0.27 + 0.24 * sin(t * 2.3 + x));
  }
  const sy = floorY + 7 - round(0.296 * h);
  glow(c, 17, sy, 22, '#fff3aa', 0.28 + 0.18 * sin(t * 3.4));
}

const spriteCache = new Map();
function costume(c, outfit, skill, pose, frame, blink, bounce) {
  c.save();
  c.translate(35, 57);
  if (!skill && outfit >= 3) {
    // Cut velvet sack, cinched above the left mitten.
    oval(c, -13, -9, 12, 10, ink);
    oval(c, -13, -10, 11, 9, '#8e173e');
    oval(c, -15, -11, 8, 6, ruby);
    oval(c, -17, -12, 4, 3, '#fd5a4e');
    box(c, -19, -23, 9, 7, ink);
    box(c, -18, -22, 7, 5, wine);
    box(c, -20, -18, 10, 2, gold);
    heart(c, -16, -9, ivory);
  }
  if (!skill && outfit >= 4) {
    for (let j = 0; j < 16; j++) {
      const w = 8 + floor(j * 0.49);
      box(c, -w, -17 + j, w * 2 + 1, 1, ink);
      if (j < 15) box(c, -w + 1, -17 + j, w * 2 - 1, 1, j >= 12 ? ivory : wine);
    }
  }
  if (!skill && outfit >= 2) {
    for (let j = 0; j < 23; j++) {
      const dx = round(j * 0.31);
      box(c, 9 + dx, -j - 1, 5, 2, ink);
      box(c, 10 + dx, -j - 1, 3, 2, j % 6 < 3 ? ruby : cream);
    }
    festiveStar(c, 18, -26 + bounce, 1);
    cross(c, 17, -27 + bounce, 1, ivory);
    pixel(c, 20, -25 + bounce, '#ffaf2c');
  }
  tara(c, 0, 0, 0.04 + frame / 11, pose, skill || (outfit ? '' : 'bare'), frame, blink);
  if (!skill && outfit < 3) {
    if (!outfit) {
      // The bare head has the same twin rounded points as the Tara IP.
      c.clearRect(-10, -40, 21, 8);
      const rows = [
        '    ###       ###    ',
        '   #...##  ###...#   ',
        '  #......##.......#  ',
        '  #...............#  ',
        ' #s................# ',
        ' #s................# ',
        '#s..................#',
        '#s..................#',
      ];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch !== ' ') pixel(c, i - 10, j - 40, ch === '#' ? ink : ch === 's' ? '#d5e5fc' : cream);
        }
      });
      box(c, -2, -14, 5, 2, ink);
      box(c, -1, -12, 3, 5, ink);
      box(c, -2, -8, 5, 2, ink);
      box(c, -1, -6, 3, 1, ink);
    }
    const bx = -12,
      by = pose === 'win' ? -11 : pose === 'jump' ? -6 : -5;
    box(c, bx - 3, by - 5, 7, 4, ink);
    box(c, bx - 2, by - 4, 5, 2, ivory);
    box(c, bx - 6, by - 2, 14, 9, ink);
    box(c, bx - 5, by - 1, 12, 7, '#6e343d');
    box(c, bx - 5, by - 1, 12, 3, '#ad593d');
    box(c, bx - 5, by + 2, 12, 1, deep);
    box(c, bx, by + 1, 2, 3, gold);
  }
  if (!skill && outfit >= 4) {
    for (let j = 0; j < 11; j++)
      for (let k of [-1, 1]) {
        const dx = k * round(2 + j * 0.59);
        box(c, dx - 2, -13 + j, 5, 1, '#b02344');
        box(c, dx - 1, -13 + j, 3, 1, ruby);
        pixel(c, dx - k, -13 + j, ivory);
      }
    box(c, -6, -14, 13, 2, ivory);
    disk(c, 0, -13, 2, '#c86d2a');
    disk(c, 0, -13, 1, gold);
    pixel(c, 0, -14, cream);
  }
  c.restore();
}
export function drawHero(
  c,
  x,
  y,
  t,
  { outfit = 0, skill = '', pose = 'idle', scale = 1, flip = false } = {},
) {
  pose = { celebrate: 'win', fly: 'jump', oops: 'hurt', sit: 'idle', aim: 'idle' }[pose] || pose;
  const frame = pose === 'run' ? floor(t * 11) % 4 : 0,
    blink = (t + (skill ? 0.83 : 0)) % 3.82 > 3.66 && pose !== 'win',
    bounce = round(sin(t * 5));
  const key = [pose, skill ? '' : outfit, skill, frame, blink, outfit >= 2 && !skill ? bounce : 0].join('/');
  let sheet = spriteCache.get(key);
  if (!sheet) {
    const p = surface(72, 64);
    costume(p, outfit, skill, pose, frame, blink, bounce);
    sheet = p.canvas;
    spriteCache.set(key, sheet);
  }
  const k = 1.13 * scale;
  const bob = pose === 'win' ? abs(sin(t * 6)) * 3 : pose === 'idle' ? round(0.5 + 0.5 * sin(t * 3)) : 0;
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(round(x), round(y - k * bob));
  if (flip) c.scale(-1, 1);
  c.drawImage(sheet, -round(35 * k), -round(58 * k), round(72 * k), round(64 * k));
  c.restore();
}
