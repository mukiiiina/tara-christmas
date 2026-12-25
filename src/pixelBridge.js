import {
  random,
  surface,
  box,
  pixel,
  line,
  glow,
  cross,
  heart,
  bulb,
  fir,
  sky,
  spriteSheet,
  snowWand,
  tile,
  cloudLayer,
  horizon,
  town,
  pass,
  pineLine,
  castle,
  present,
  festiveStar,
} from './pixel.js';
const { sin, cos, abs, PI, round, floor, max, min } = Math;
const clamp = (n) => max(0, min(1, n));
const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const w = 254,
  steps = 12,
  xs = [79, 175];
const regions = ['铃鼓码头', '摇摆浮冰', '弹簧工坊'];
const district = (i) => min(2, max(0, floor(i / 4)));
const ink = '#141335',
  snow = '#edf8ff',
  ice = '#a8c5f3',
  honey = '#ffcf69',
  milk = '#fff3cb',
  berry = '#ef405b',
  mint = '#54ffae';
const ribbon = [
  ['#7e2851', '#b52b52', '#f94662', '#ff8969'],
  ['#133559', '#115570', '#1499a4', '#5ef9db'],
];
function ellipse(c, x, y, rx, ry, color) {
  for (let j = -ry; j <= ry; j++) {
    const a = floor(rx * Math.sqrt(1 - (j / (ry + 0.32)) ** 2));
    box(c, x - a, y + j, 2 * a + 1, 1, color);
  }
}
function bank(c, horizon, h, part) {
  const rng = random(234);
  for (let sign of [-1, 1]) {
    for (let j = horizon; j < h; j++) {
      const d = (j - horizon) / (h - horizon);
      const a = round(51 - 31 * d + 4 * cos(14 * d) + 3 * sin(26 * d) + rng() * 2);
      for (const [k, col] of [
        [0, ink],
        [3, '#45335a'],
        [6, '#5a5488'],
        [8, '#7493d9'],
        [11, ice],
        [16, snow],
      ]) {
        const len = a - k;
        box(c, sign === 1 ? w - len : 0, j, len, 1, col);
      }
      if (rng() < 0.28) box(c, sign === 1 ? w - a + 10 : a - 13, j, 5, 3, ice);
    }
  }
}
// Pixel tiles are drawn once. The old town is reflected in the water one scanline at a time.
function scene(h, land, z) {
  const bg = surface(w, h),
    skyH = round(h * 0.73),
    rng = random(2409 + z);
  bg.drawImage(sky(w, skyH, z), 0, round(-h * (z === 0 ? 0.039 : 0.044)));
  const mid = z === 0 ? horizon(skyH, land) : pass(skyH, land, z);
  const buildings = z === 1 ? pineLine(skyH, land) : z === 2 ? castle(skyH, land) : town(skyH, land);
  bg.globalAlpha = 0.62;
  tile(bg, cloudLayer(skyH), z * 80);
  bg.globalAlpha = 1;
  tile(bg, mid, 39 + z * 22);
  // A low row of cottages leaves enough breathing room between the moon and characters.
  const scale = z === 0 ? 0.673 : z === 1 ? 0.75 : 0.62;
  bg.drawImage(
    buildings,
    z === 2 ? -30 : -1,
    round(land * (1 - scale)),
    round(buildings.width * scale),
    round(skyH * scale),
  );
  for (let i = 0; i < 20; i++) {
    const x = round(i * 14 + rng() * 8);
    fir(bg, x, land, round(10 + rng() * 26), '#121943', z === 1 ? '#7abeff' : '#c696ca');
  }
  for (let x = 0; x < w; x += 10) bulb(bg, x, land - 6, x % 20 === 0 ? '#ffd278' : '#f7848c', 7);
  box(bg, 0, land - 3, w, 2, ice);
  box(bg, 0, land - 1, w, 2, ink);
  const tint = bg.createLinearGradient(0, land, 0, h);
  tint.addColorStop(0, ['#985581', '#489ed4', '#8d4491'][z]);
  tint.addColorStop(0.17, ['#45386b', '#1b5b8f', '#5a3882'][z]);
  tint.addColorStop(0.66, ['#182853', '#123460', '#301e53'][z]);
  tint.addColorStop(1, ink);
  box(bg, 0, land + 1, w, h - land, tint);
  const crop = surface(w, land);
  crop.drawImage(bg.canvas, 0, 0);
  for (let j = 1; j < h * 0.28; j++) {
    bg.globalAlpha = (1 - j / (h * 0.28)) * 0.43;
    bg.drawImage(
      crop.canvas,
      0,
      land - 1 - round(j * 0.76),
      w,
      1,
      round(3 * sin(j * 0.2) + 4 * rng() - 2),
      land + j,
      w,
      1,
    );
  }
  bg.globalAlpha = 1;
  for (let x of [43, 78, 124, 177, 224]) {
    glow(bg, x, land + 3, 26, z === 1 ? '#30ffff' : '#ff8a63', 0.34);
    for (let j = 0; j < 36; j++) {
      const len = 1 + floor(rng() * 11);
      bg.globalAlpha = 0.5 * (1 - j / 36);
      box(bg, x + 8 * rng() - len / 2, land + 2 + j * 1.5, len, 1, z === 1 ? '#7afff8' : '#ffb982');
    }
  }
  bg.globalAlpha = 1;
  bank(bg, land, h, z);
  for (const s of [0, 1]) {
    const x = s ? w - 18 : 18;
    for (let j = 0; j < 3; j++) {
      const y = round(land + 19 + j * (h - land) * 0.31),
        ht = [58, 82, 99][j];
      fir(bg, x + (s ? 1 : -1) * j * 3, y, ht, '#0b2642', '#7195d2', true);
      fir(bg, x + (s ? 1 : -1) * (17 - j * 2), y + 18, round(ht * 0.74), '#13445e', ice, true);
    }
  }
  return bg.canvas;
}
function lantern(c, x, y, t) {
  box(c, x - 3, y - 37, 7, 37, ink);
  box(c, x - 2, y - 35, 5, 34, '#754059');
  box(c, x - 2, y - 34, 2, 34, '#dc7650');
  for (const a of [y - 8, y - 25]) {
    box(c, x - 4, a, 9, 4, ink);
    box(c, x - 4, a, 9, 2, honey);
  }
  box(c, x - 7, y - 47, 15, 20, ink);
  box(c, x - 5, y - 45, 11, 15, '#ce4d35');
  box(c, x - 4, y - 44, 9, 12, honey);
  box(c, x - 2, y - 43, 5, 9, milk);
  box(c, x - 9, y - 47, 19, 4, ink);
  box(c, x - 9, y - 49, 19, 3, ice);
  box(c, x - 6, y - 51, 13, 3, snow);
  box(c, x - 3, y - 53, 7, 3, snow);
  glow(c, x, y - 38, 24 + 2 * sin(t * 5 + x), '#ff985c', 0.64);
  ellipse(c, x, y, 6, 2, '#7682bb');
}
function dock(c, x, y, z, side, active, bounce = 0) {
  const [low, deep, mid, hi] = ribbon[side];
  x = round(x);
  y = round(y);
  const r = 35;
  ellipse(c, x, y + 29, r + 4, 12, '#1012329c');
  ellipse(c, x, y + 26, r + 2, 11, '#131636');
  ellipse(c, x, y + 24, r + 2, 11, z === 1 ? '#3a7bd3' : '#813854');
  ellipse(c, x, y + 22, r + 2, 11, z === 1 ? '#75dbff' : '#ffaf51');
  if (z === 2) {
    for (let off of [-19, 0, 19]) {
      box(c, x + off - 5, y + 2, 11, 25, ink);
      box(c, x + off - 3, y + 5, 7, 22, '#8255a6');
      for (let j = 0; j < 3; j++) {
        const top = y + 9 + j * 5;
        line(c, x + off - 8, top, x + off + 7, top + 2, '#db599b', 4);
        line(c, x + off - 8, top, x + off + 7, top + 2, '#ffcd85', 2);
      }
    }
  }
  const height = z === 2 ? max(3, 6 + round(bounce)) : 19;
  const top = z === 2 ? y + round(bounce) : y;
  if (z !== 2) {
    box(c, x - r, top, r * 2 + 1, height + 3, ink);
    ellipse(c, x, top + height + 2, r, 11, ink);
    box(c, x - r + 2, top, r * 2 - 3, height + 1, z === 1 ? '#6aaef6' : low);
    ellipse(c, x, top + height, r - 2, 11, z === 1 ? '#6aaef6' : low);
    for (let i = -r + 3; i <= r - 3; i++) {
      const depth = round(10 * Math.sqrt(1 - (i / r) ** 2));
      const color =
        z === 1
          ? ['#59b6ff', '#c6f5ff', '#5994cf', '#8eebff'][floor((i + r) / 7) % 4]
          : abs(i) > 24
            ? deep
            : mid;
      box(c, x + i, top + depth, 1, 16, color);
      box(c, x + i, top + depth + 14, 1, 2, z === 1 ? '#3981e9' : honey);
      if (z === 0) {
        const k = abs(((i + r) % 16) - 8);
        box(c, x + i, top + depth + 3 + k, 1, 3, low);
        box(c, x + i, top + depth + 3 + k, 1, 1, honey);
      } else if (i % 7 === 0) box(c, x + i, top + depth + 2, 1, 10, snow);
    }
  }
  ellipse(c, x, top + 2, r + 2, 13, ink);
  ellipse(c, x, top + 1, r + 1, 12, z === 1 ? '#b6d6ff' : '#c7734b');
  ellipse(c, x, top, r + 1, 12, z === 1 ? '#ddffff' : honey);
  ellipse(c, x, top - 2, r, 12, snow);
  ellipse(c, x, top - 2, r - 4, 10, low);
  ellipse(c, x, top - 3, r - 4, 9, mid);
  ellipse(c, x, top - 3, r - 8, 8, hi);
  ellipse(c, x, top - 3, r - 10, 7, mid);
  for (let a = 0; a < 14; a++)
    pixel(c, round(x + 33 * cos((a * PI) / 7)), round(top - 1 + 11 * sin((a * PI) / 7)), honey);
  for (let f of [-23, 0, 23]) bulb(c, x + f, top + (f ? 8 : 11), active ? mint : honey, active ? 8 : 4);
}
function bridge(c, x, source, dist, lift) {
  if (!lift) return;
  const steps = 7;
  for (const side of [-1, 1]) line(c, x + 17 * side, source, x + 17 * side, source - dist * lift, ink, 3);
  for (let i = steps - 1; i >= 0; i--) {
    const k = smooth(lift * 2 - i / steps);
    if (!k) continue;
    const y = source - ((i + 1) * dist) / (steps + 1) + round(18 * (1 - k) - 9 * sin(k * PI));
    const h = round((dist / (steps + 1) - 0.6) * k);
    if (h < 1) continue;
    box(c, x - 21, y, 43, h, ink);
    box(c, x - 20, y + 1, 41, h - 2, i % 2 ? '#cb6744' : '#d48051');
    box(c, x - 20, y + 1, 41, 2, '#ffb971');
    box(c, x - 18, y + 3, 3, 2, '#783450');
    box(c, x + 16, y + 3, 3, 2, '#783450');
  }
}

export function createBridge(canvas, { skill = 'dj', sound, onWin, onHit }) {
  const c = canvas.getContext('2d', { alpha: false }),
    name = skill === 'coffee' ? '栗子' : '阿拍';
  let h = 512,
    land,
    bottom,
    dist,
    areas = [];
  const rng = random(2773),
    particles = Array.from({ length: 90 }, () => ({
      x: rng() * w,
      y: rng(),
      speed: 7 + 13 * rng(),
      r: rng(),
    }));
  const drops = Array.from({ length: 124 }, () => ({
    x: rng() * w,
    y: rng(),
    len: 2 + floor(14 * rng()),
    speed: rng(),
    u: rng() * PI * 2,
  }));
  const character = spriteSheet(skill);
  function resize() {
    h = round((w * (canvas.clientHeight || 720)) / (canvas.clientWidth || 360));
    land = round(h * 0.384);
    bottom = round(h * 0.686);
    dist = round(h * 0.183);
    canvas.width = w;
    canvas.height = h;
    canvas.style.imageRendering = 'pixelated';
    c.imageSmoothingEnabled = false;
    areas = [0, 1, 2].map((z) => scene(h, land, z));
  }
  let t = 0,
    age = 0,
    idx = 0,
    phase = 'choose',
    perfect = 0,
    errors = 0,
    clean = true,
    lead = 0,
    wow = false;
  const order = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1].map((s) => (skill === 'dj' ? s : 1 - s));
  const set = (p) => {
    phase = p;
    age = 0;
  };
  function beat() {
    const zone = district(idx),
      period = [2.04, 2.44, 1.63][zone] + Math.min(0.53, 0.13 * errors);
    const u = (age / period) % 1;
    if (zone === 1) return abs(cos(u * PI));
    if (zone === 2) {
      const pulse = u < 0.64 ? u / 0.64 : (u - 0.64) / 0.36;
      return 1 - sin(pulse * PI) ** 2;
    }
    return abs(u * 2 - 1);
  }
  function open() {
    return beat() <= [0.302, 0.354, 0.342][district(idx)] + Math.min(0.32, 0.063 * errors);
  }
  function miss() {
    errors++;
    clean = false;
    onHit();
    sound.play('miss');
    set('miss');
  }
  function press(x) {
    const side = x < 0.5 ? 0 : 1;
    if (phase === 'choose') {
      lead = side;
      if (side !== order[idx]) {
        miss();
        return;
      }
      set('hop');
      sound.play('launch');
    } else if (phase === 'time' && side !== lead) {
      if (!open()) {
        miss();
        return;
      }
      wow = beat() < 0.15 && clean;
      if (wow) perfect++;
      set('cross');
      sound.play('perfect');
    }
  }
  function update(dt) {
    age += dt;
    t += dt;

    if (phase === 'hop' && age > 0.46) {
      set('time');
      sound.play('select');
    }
    if (phase === 'miss' && age > 0.74) set('choose');
    if (phase === 'cross' && age > 0.95) {
      idx++;
      clean = true;
      errors = 0;
      sound.play('pop');
      set(idx === steps ? 'end' : 'choose');
    }
    if (phase === 'end' && age > 0.8) {
      set('done');
      onWin({ score: 76 + perfect * 2, perfect });
      return;
    }

    render();
  }
  function render() {
    const choosing = phase === 'choose',
      timing = phase === 'time',
      crossing = phase === 'cross',
      wrong = phase === 'miss',
      end = idx >= steps;
    const zone = district(idx),
      active = timing ? 1 - lead : order[idx],
      tween = crossing ? smooth((age - 0.23) / 0.72) : 0;
    const going = timing && open(),
      ring = beat();
    const change = crossing && district(idx + 1) !== zone;
    c.globalAlpha = 1;
    c.drawImage(areas[zone], 0, 0);
    if (change) {
      c.globalAlpha = tween;
      c.drawImage(areas[zone + 1], 0, 0);
      c.globalAlpha = 1;
    }
    for (const drop of drops) {
      const y =
        land + 5 + round((drop.y * (h - land - 5) + t * (1.5 + 3 * drop.speed) + tween * 8) % (h - land - 5));
      const x = drop.x + 6 * sin(t * drop.speed + drop.u),
        edge = 51 - (24 * (y - land)) / (h - land);
      if (x < edge || x + drop.len > w - edge) continue;
      box(c, x, y, drop.len, 1, drop.speed > 0.56 ? '#8cdff23a' : '#f7bda94b');
      if (sin(t * 2 + drop.u) > 0.96) cross(c, x, y, 2, '#9ce5ff');
    }
    // Frost lamps bracket the two colour-coded lanes. They move down the bank as boards arrive.
    for (const s of [0, 1]) {
      const x = s ? w - 21 : 21;
      for (let n = -1; n <= 2; n++) {
        const y = round((n + tween) * dist + bottom + 26);
        if (y < land || y > h + 40) continue;
        lantern(c, x, y, t);
        for (let j = 0; j < 12; j++)
          box(
            c,
            x + (s ? -11 : 11) + 2 * cos(j + t * 2),
            y + 1 + 2 * j,
            5 + 3 * sin(j * 3 + t),
            1,
            j % 2 ? '#ffa76b66' : '#ffc07844',
          );
      }
    }
    const y0 = round(bottom + dist * tween),
      y1 = y0 - dist;
    for (const s of [0, 1]) {
      if (idx > 0) {
        bridge(c, xs[s], y0 + dist, dist, 1);
        dock(c, xs[s], y0 + dist, district(idx - 2), s, false, 0);
      } else {
        const offset = xs[s];
        for (let j = 0; j < 13; j++) {
          const y = y0 + 45 + j * 3;
          const r = 24 - j * 0.8;
          const shade = j % 2 ? ribbon[s][1] : ribbon[s][2];
          box(c, offset - r + 6 * cos(t * 2 + j), y, r * 2, 1, shade + '49');
        }
      }
      const lift = crossing
        ? 1
        : timing
          ? s === lead
            ? 1
            : smooth(age / 0.32)
          : phase === 'hop' && s === lead
            ? smooth(age / 0.38)
            : 0;
      if (!end) bridge(c, xs[s], y0, dist, lift);
    }
    let targetX = 0,
      targetY = 0;
    if (!end) {
      for (const s of [0, 1]) {
        const moving = timing && active === s;
        const x = round(xs[s] + (moving && zone === 1 ? (s ? 1 : -1) * ring * 12 : 0));
        const y = round(y1 + sin(t * 2 + s + idx) * 1.2);
        const bounce = moving && zone === 2 ? ring * 11 : 0;
        dock(c, x, y, zone, s, moving && going, bounce);
        if (s === active) {
          targetX = x;
          targetY = y - 3 + bounce;
        }
      }
    }
    for (const s of [0, 1]) dock(c, xs[s], y0, district(idx - 1), s, false, 0);
    if (choosing) {
      const x = targetX,
        y = round(targetY - 20 + sin(t * 4) * 3);
      glow(c, x, y, 30, '#ffa532', 0.86);
      festiveStar(c, x, y, 3);
      for (let i = 0; i < 7; i++) {
        const a = t * 1.2 + (i * 2 * PI) / 7;
        cross(c, x + 22 * cos(a), y + 16 * sin(a), (i % 2) + 1, i % 2 ? milk : honey);
      }
    }
    if (timing) {
      const x = targetX,
        y = round(targetY - 17),
        color = going ? mint : honey,
        r = round(19 + ring * 19);
      glow(c, x, y, 40, going ? '#18ff92' : '#ff9932', going ? 0.73 : 0.5);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 100; i++) {
          const a = (PI * 2 * i) / 100;
          const dr = r + [1, 0, -1, -2][j];
          box(c, x + dr * cos(a), y + dr * sin(a), 2, 2, ['#281933', color, color, milk][j]);
        }
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8 + t;
        box(c, x + 18 * cos(a), y + 18 * sin(a), 2, 2, color);
      }
      for (let offset = 0; offset < 2; offset++) {
        const yy = y + offset * 7 - 3;
        line(c, x - 7, yy + 3, x, yy - 4, ink, 4);
        line(c, x, yy - 4, x + 7, yy + 3, ink, 4);
        line(c, x - 6, yy + 3, x + 1, yy - 4, color, 2);
        line(c, x + 1, yy - 4, x + 8, yy + 3, color, 2);
      }
    }
    if (end) {
      glow(c, w / 2, y1 - 20, 50, honey, 0.6);
      present(c, w / 2, y1 + 3);
      festiveStar(c, w / 2, y1 - 56, 2);
    }
    const players = xs.map((x, s) => {
      const step = crossing
        ? s === lead
          ? 1
          : smooth(age / 0.52)
        : s !== lead
          ? 0
          : phase === 'hop'
            ? smooth(age / 0.46)
            : timing
              ? 1
              : 0;
      const arc = sin(PI * step),
        slip = wrong && lead === s ? sin(PI * clamp(age / 0.74)) : 0;
      const y = y0 - round(step * dist) - 6;
      ellipse(c, x, y + 3, round(17 - 9 * arc), 4, '#1d10467a');
      return {
        x: x + round(arc * (s ? -13 : 13) + slip * 4 * sin(37 * t)),
        y: y - round(arc * 35 + slip * 5 + sin(4 * t + s) * 1.2),
        jump: arc > 0.05,
        slip,
      };
    });
    const [a, b] = players;
    if (!end) {
      for (let j = 0; j < 20; j++) {
        const p = j / 19,
          x = a.x + 19 + p * (b.x - a.x - 36),
          y = a.y - 18 + (b.y - a.y) * p + 7 * sin(PI * p) + 1.4 * sin(t * 6 + j * 0.3);
        const color = going || crossing ? mint : honey;
        box(c, x, y, 2, 2, color);
        if (j === floor((t * 24) % 20)) bulb(c, x, y, color, 11);
      }
    }
    players.forEach(({ x, y, jump, slip }, s) => {
      c.save();
      c.translate(x, y);
      if (s) c.scale(-1.4, 1.4);
      character(c, 0, 0, t + s * 0.58, slip ? 'hurt' : jump ? 'jump' : crossing || end ? 'win' : 'idle', !!s);
      c.restore();
      if (!s) {
        snowWand(c, x + 9, y - 12);
        festiveStar(c, x + 20, y - 45, 1);
      }
      if (crossing || end) {
        const a = (age + (s ? 0.14 : 0)) % 0.95;
        for (let i = 0; i < 9; i++) {
          const angle = (i * PI * 2) / 9;
          cross(
            c,
            x + (21 + a * 16) * cos(angle),
            y - 22 + (22 + a * 18) * sin(angle),
            (i % 2) + 1,
            i % 2 ? honey : milk,
          );
        }
      }
      if (slip) cross(c, x - 13, y - 56, 4, honey);
    });
    if (crossing && wow) heart(c, w / 2, y0 - dist - 38 - sin(t * 8) * 3, berry);
    for (const f of particles) {
      const x = f.x + 5 * sin(t + 0.1 * f.x),
        y = (t * f.speed + f.y * h) % h;
      pixel(c, x, y, f.r > 0.5 ? '#d6f5ffb1' : '#d1ddff8d');
      if (f.r > 0.91) cross(c, x, y, 1, '#f4fffb');
    }
  }
  resize();
  function info() {
    const first = order[idx] ? '右边的' + name : '左边的 Tara ',
      zone = district(idx);
    let hint = first + '先跳，踩下星星机关';
    if (phase === 'time')
      hint = open()
        ? '现在！点' + (lead ? '左' : '右') + '边过桥'
        : ['等金圈变绿，点', '浮台摆正变绿，点', '弹簧跳起变绿，点'][zone] + (lead ? '左' : '右') + '边';
    if (phase === 'miss') hint = '桥掉下去了，再配合一次';
    if (phase === 'hop') hint = '踩住啦！等搭子过桥';
    if (phase === 'cross') hint = wow ? '默契满分！' : '接住你了！';
    if (idx === steps) hint = '我们一起到啦！';
    return {
      goal: regions[zone] + '  ' + idx + ' / ' + steps,
      earned: 6 * idx + perfect * 2,
      hint,
      progress: idx / steps,
      running: true,
      side: phase === 'time' ? 1 - lead : (order[idx] ?? 0),
      action: phase === 'time' && open() ? 'go' : phase,
    };
  }
  return {
    update,
    resize,
    press,
    release() {},
    move() {},
    get info() {
      return info();
    },

    dispose() {
      areas = [];
    },
  };
}
