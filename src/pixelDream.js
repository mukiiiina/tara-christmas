// Three running lanes painted one pixel row at a time, using the same world as Heart-Mail Express.
import {
  random,
  surface,
  box,
  pixel,
  disk,
  line,
  glow,
  cross,
  bulb,
  fir,
  sky,
  spriteSheet,
  tile,
  cloudLayer,
  horizon,
  town,
  pass,
  pineLine,
  castle,
  festiveStar,
  present,
} from './pixel.js';
const { PI, sin, cos, min, max, abs } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(v, a));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const section = 54,
  legs = 5,
  finish = section * legs;
const skies = ['月光海', '流星港', '冰晶峡谷', '双子星桥', '银河冲刺'];
const speeds = [5.72, 6.12, 6.56, 7, 7.64];
const roadX = (s) => 1.17 * sin(s * 0.078) + 0.39 * sin(s * 0.155 + 0.83);
// Each crossing has an independently restartable approach. The second coordinate
// names the lane with a friend waiting there. Null means a whole-width gap.
const route = [
  [14, 1],
  [28, 0],
  [42, null],
  [67, -1],
  [80, null],
  [94, 0],
  [119, -1],
  [132, 1],
  [144, null],
  [156, 0],
  [173, null],
  [184, null],
  [196, -1],
  [208, 1],
  [227, 0],
  [238, -1],
  [249, null],
  [259, 1],
];
const gap = 3.95;
function pathLane(i) {
  for (let k = i; k >= 0; k--) if (route[k][1] !== null) return route[k][1];
  return 0;
}
function safeRoute(s) {
  let prev = 0;
  for (const [at, l] of route) {
    if (l === null) continue;
    if (s < at) return prev + (l - prev) * ease((s - at + 10) / 5);
    prev = l;
  }
  return prev * (1 - ease((s - finish + 9) / 7));
}
function progressAt(i) {
  return i ? route[i - 1][0] + 3.5 : 0;
}

const { round, floor } = Math;
const ice = '#b7d7ff',
  white = '#fff8e9',
  navy = '#171632',
  gold = '#ffcf65';
const themes = [
  ['#473770', '#4e417f', '#8d70c2', '#ebb0f7', '#6f4887', '#211b4c', '#ffb581'],
  ['#63356c', '#733973', '#e8669c', '#fab6db', '#983c83', '#2f1653', '#ff9774'],
  ['#154b78', '#245380', '#5fc5d8', '#c4fffc', '#216288', '#112356', '#68ffe8'],
  ['#303574', '#343c82', '#837bdf', '#ade4ff', '#60388a', '#141943', '#c4a1ff'],
  ['#512b67', '#682e64', '#ed836b', '#ffdc8b', '#335f94', '#23183d', '#ffe565'],
];
export function buildAtlas() {
  const p = surface(91, 181),
    rng = random(549);
  // Triangular tiers edged in snow and golden strings of lamps.
  box(p, 38, 146, 15, 29, navy);
  box(p, 40, 146, 6, 27, '#955151');
  for (let i = 6; i >= 0; i--) {
    const y = 47 + i * 18,
      w = 14 + i * 5;
    for (let dx = -w; dx <= w; dx++) {
      const fraction = abs(dx) / w,
        top = y - round((1 - fraction ** 0.87) * 36) - 5,
        bottom = y - round(fraction * 2) + round(sin(dx * 0.73) * 2);
      box(p, 45 + dx, top, 1, bottom - top + 3, navy);
      box(p, 45 + dx, top + 1, 1, bottom - top, '#0c3746');
      box(p, 45 + dx, top + 1, 1, bottom - top - 3, dx > 0 ? '#236064' : '#1e8879');
      const cap = 5 + round(rng() * 2 + 1.5 * sin(dx * 0.7));
      box(p, 45 + dx, top - 1, 1, cap + 4, '#274274');
      box(p, 45 + dx, top - 1, 1, cap + 2, ice);
      box(p, 45 + dx, top - 1, 1, cap - 1, white);
      const strand = y - 4 - round(13 * fraction) + round(2 * sin(dx * 0.2 + i * 0.2));
      if (abs(dx) < w - 8) pixel(p, 45 + dx, strand, '#f68d4c');
      if (dx % 7 === i % 5 && abs(dx) < w - 6)
        bulb(p, 45 + dx, strand + 1, [gold, '#fd6485', '#57f5f5'][floor(rng() * 3)], 6);
    }
    for (const side of [-1, 1]) {
      const xx = 45 + side * round(0.59 * w),
        yy = y - 3 + side;
      disk(p, xx, yy, 3, navy);
      disk(p, xx, yy, 2, side === 1 ? '#de204c' : '#ed8b2b');
      pixel(p, xx - 1, yy - 1, white);
    }
  }
  glow(p, 45, 14, 17, '#fff556', 0.89);
  festiveStar(p, 44, 13, 2);
  const gift = surface(40, 49);
  present(gift, 20, 48);
  const wall = surface(54, 62);
  // Frosted ice blockers with bright crossed candy stripes and inset side facets.
  for (let x = 1; x < 49; x++) {
    const peak = abs(((x + 1) % 16) - 8),
      yy = round(4 + peak * 1.4);
    box(wall, x, yy, 1, 59 - yy, navy);
    box(wall, x, yy + 2, 1, 52 - yy, x % 16 > 7 ? '#e94372' : '#bd365d');
    box(wall, x, yy + 2, 1, 4, white);
  }
  box(wall, 0, 15, 52, 45, navy);
  box(wall, 2, 17, 48, 41, '#8d2454');
  box(wall, 2, 17, 45, 36, '#ff813d');
  box(wall, 2, 18, 44, 34, '#ff5462');
  box(wall, 4, 20, 40, 30, '#bd1a51');
  box(wall, 5, 22, 38, 28, '#ec3554');
  for (const y of [21, 49]) for (const x of [5, 42]) box(wall, x, y, 2, 2, '#ffa16a');
  for (let k = 0; k < 2; k++) {
    line(wall, 14, 27 + k * 16, 30, 43 - k * 16, '#a52557', 6);
    line(wall, 14, 25 + k * 16, 30, 41 - k * 16, white, 5);
  }
  box(wall, 0, 15, 51, 4, '#c2deff');
  box(wall, 1, 14, 48, 3, white);
  box(wall, 9, 18, 4, 3, white);
  box(wall, 39, 18, 4, 4, white);
  const star = surface(21, 21);
  festiveStar(star, 10, 10, 1);
  const pine = surface(58, 104);
  fir(pine, 29, 101, 92, '#194967', ice, true);
  const gem = surface(58, 104);
  for (const s of [-1, 1, 0])
    for (let i = -9; i <= 9; i++) {
      const top = (s ? 35 : 8) + abs(i) * 2,
        x = 29 + s * 16 + i;
      box(gem, x, top, 1, 98 - top, navy);
      box(gem, x, top + 2, 1, 93 - top, i > 0 ? '#3487cc' : '#8ee4f8');
      if (i < 0) box(gem, x, top + 1, 1, 18 - abs(i), '#edffff');
      if (i === 0) box(gem, x, top + 1, 1, 80, '#a6fff4');
    }
  return {
    tree: p.canvas,
    gift: gift.canvas,
    wall: wall.canvas,
    star: star.canvas,
    pine: pine.canvas,
    gem: gem.canvas,
  };
}
export function createDream(canvas, { skill, sound, onWin, onHit }) {
  const c = canvas.getContext('2d', { alpha: false }),
    doll = spriteSheet(skill),
    rng = random(742),
    atlas = buildAtlas();
  let w = 254,
    h = 515,
    horizonY,
    playerY,
    clouds,
    panorama = [],
    layers = [];
  const glitter = Array.from({ length: 132 }, () => [rng(), rng(), rng()]);
  const waves = Array.from({ length: 172 }, () => [rng(), rng(), rng()]);
  let time = 0,
    dist = 0,
    x = 0,
    aim = 0,
    jump = -1,
    step = 0,
    mode = 'ready',
    age = 0,
    touch = null,
    perfect = 0,
    stageFail = false,
    done = 0,
    failedAt = -1;
  let hintTime = 0,
    hint = '';
  const name = skill === 'coffee' ? '栗子' : '阿拍';
  const play = (id) => sound?.play(id);

  function resize() {
    const ratio = (canvas.clientWidth || 360) / (canvas.clientHeight || 720);
    w = clamp(round(355 * ratio), 254, 430);
    h = max(288, round(w / ratio));
    canvas.width = w;
    canvas.height = h;
    canvas.style.imageRendering = 'pixelated';
    c.imageSmoothingEnabled = false;
    horizonY = round(h * 0.433);
    playerY = round(h * 0.795);
    clouds = cloudLayer(h);
    const backdropH = round(h * 0.86);
    panorama = [0, 1, 2].map((i) => sky(w, backdropH, i));
    const distant = round(h * 0.686);
    layers = [
      [horizon(h, distant), town(h, distant)],
      [pass(h, distant, 1), pineLine(h, distant)],
      [pass(h, distant, 2), castle(h, distant)],
    ];
  }
  resize();
  const state = (v) => {
    mode = v;
    age = 0;
  };
  function fail() {
    failedAt = step;
    stageFail = true;
    state('rescue');
    touch = null;
    play('miss');
    onHit?.();
  }
  function start() {
    if (mode !== 'ready') return;
    state('run');
    play('launch');
  }
  function hop() {
    if (jump >= 0 && jump < 0.85) return;
    jump = 0;
    play('launch');
  }
  function press(u, v) {
    if (mode === 'ready' || mode === 'run') touch = { u, v, acted: false };
  }
  function move(u, v) {
    if (!touch) return;
    const dx = u - touch.u,
      dy = touch.v - v;
    if (abs(dx) > (touch.acted ? 0.37 : 0.077) && abs(dx) > abs(dy) * 1.12) {
      start();
      aim = clamp(aim + Math.sign(dx), -1, 1);
      play('select');
      touch.acted = true;
      touch.u = u;
      touch.v = v;
    } else if (dy > 0.048 && !touch.acted) {
      start();
      hop();
      touch.acted = true;
      touch.v = v;
    }
  }
  function release(u, v) {
    if (!touch) return;
    move(u, v);
    if (!touch.acted) {
      if (mode === 'ready') start();
      else if (mode === 'run') hop();
    }
    touch = null;
  }
  function getInfo() {
    const [next, safe] = route[step] || [finish, 0],
      left = next - dist;
    let text = '跟着' + name + '，沿星光跑';
    if (mode === 'ready')
      text =
        failedAt < 0
          ? '轻点起跑，左右滑动换道'
          : '轻点重试，' + (safe === null ? '到黄线前跳跃' : '跟着星星换道');
    else if (mode === 'rescue') text = name + '接住了你！';
    else if (stageFail && mode === 'run' && age < 0.7 && left > 11) text = '加油，这次一定行！';
    else if (step >= route.length || mode === 'end' || mode === 'fly') text = '一起点亮圣诞树！';
    else if (safe === null && left < 10.5)
      text =
        jump >= 0
          ? '飞过断层！'
          : left < 4.36
            ? '现在轻点跳跃！'
            : route[step - 1]?.[1] === null
              ? '还有一道，准备再跳'
              : '准备跳跃，等金色箭头';
    else if (safe !== null && left < 13)
      text =
        aim === safe
          ? time < hintTime
            ? hint
            : '沿星光穿过冰墙'
          : (safe > aim ? '向右' : '向左') + (abs(aim - safe) === 2 ? '连滑两次！' : '滑，跟上' + name);
    else if (time < hintTime) text = hint;
    return {
      goal: done + ' / ' + legs + '　' + skies[min(done, legs - 1)],
      earned: done * 15 + perfect * 5,
      hint: text,
      running: mode === 'run',
      progress: clamp(dist / finish),
    };
  }
  function simulate(dt) {
    time += dt;
    age += dt;
    if (mode === 'rescue') {
      if (age > 0.93) {
        dist = max(done * section, progressAt(step));
        x = aim = pathLane(step - 1);
        jump = -1;
        state('ready');
      }
      return;
    }
    if (mode === 'fly' && age >= 1.84) {
      state('end');
      onWin?.({ score: 75 + perfect * 5, perfect });
    }
    if (mode !== 'run') return;
    dist += dt * speeds[done];
    if (step === route.length && dist > finish - 5) aim = 0;
    x += (aim - x) * (1 - Math.exp(-dt * 14));
    if (jump >= 0) {
      jump += dt;
      if (jump > 1.2) jump = -1;
    }
    if (step < route.length) {
      const [s, safe] = route[step];
      if (safe === null) {
        if (dist >= s - gap / 2 + 0.46 && jump < 0) {
          fail();
          return;
        }
        if (dist >= s + gap / 2 - 0.23) {
          step++;
          play('pop');
        }
      } else if (dist >= s - 0.2) {
        if (abs(x - safe) > 0.53) {
          fail();
          return;
        }
        step++;
        play('pop');
      }
    }
    if (dist >= (done + 1) * section) {
      if (!stageFail) perfect++;
      stageFail = false;
      done++;
      play('perfect');
      hint = [
        '',
        '穿过星门，追上流星！',
        '看好星星，准备连续换道',
        '前方两道断桥，记得跳两次',
        '加速！冲上树顶',
        '一起点亮圣诞树！',
      ][done];
      hintTime = time + 1.6;
    }
    if (dist >= finish) {
      dist = finish;
      state('fly');
      touch = null;
      jump = -1;
      x = aim = 0;
      play('launch');
    }
  }
  function update(dt) {
    if (mode === 'disposed') return;
    let todo = min(0.25, max(0, dt));
    while (todo > 1e-8) {
      const tick = min(0.016, todo);
      simulate(tick);
      todo -= tick;
      if (mode === 'disposed') return;
    }

    render();
  }
  function scenery(index, fade, shift) {
    const [mountains, houses] = layers[index];
    c.save();
    c.globalAlpha = fade;
    c.drawImage(panorama[index], 0, 0);
    c.globalAlpha *= 0.48;
    tile(c, clouds, dist * 0.56 + time);
    c.globalAlpha = fade;
    c.scale(1, 0.641);
    tile(c, mountains, shift * 0.37 + 25);
    c.restore();
    c.save();
    c.globalAlpha = fade;
    c.scale(0.61, 0.64);
    tile(c, houses, shift + dist * 0.14 + 12);
    c.restore();
  }
  function blit(img, x, y, scale) {
    const width = round(img.width * scale),
      height = round(img.height * scale);
    if (width > 0 && height > 0) c.drawImage(img, round(x - width / 2), round(y - height), width, height);
  }
  function render() {
    const zone = min(4, done),
      colors = themes[zone],
      fly = mode === 'fly' || mode === 'end',
      lift = mode === 'end' ? 1 : fly ? ease(age / 1.78) : 0,
      crash = mode === 'rescue',
      jumpY = jump >= 0 ? sin((PI * jump) / 1.2) : 0,
      base = playerY + round(lift * h * 0.29),
      horizonLine = horizonY + round(lift * h * 0.1),
      zoneTiles = [0, 2, 1, 0, 1],
      turn = roadX(dist),
      half = w * 0.445,
      mid = w / 2 - x * 6;
    const project = (d, lane = 0) => {
      const z = 1 / (1 + d / 9.6),
        shift = round((roadX(dist + d) - turn) * 39 * z);
      return {
        x: round(mid + shift + lane * half * 0.65 * z),
        y: round(horizonLine + (base - horizonLine) * z),
        z,
      };
    };
    const shift = (d) => turn * 20 + d;
    const fade = ease((dist - zone * section) / 5);
    if (zone && fade < 1) scenery(zoneTiles[zone - 1], 1, shift(0));
    scenery(zoneTiles[zone], zone ? fade : 1, shift(0));
    if (zone === 3) {
      box(c, 0, 0, w, horizonLine, '#15023947');
      for (let j = 0; j < 2; j++) {
        const x = 62 + j * 20,
          y = round(h * 0.24) - j * 19;
        glow(c, x, y, 31, '#99e9ff', 0.6);
        cross(c, x, y, 10, '#b5efff');
        cross(c, x, y, 6, white);
      }
    }
    // Golden meteor trails above the skyline.
    for (let i = 0; i < (zone === 4 ? 9 : 4); i++) {
      const tt = (time * (zone === 4 ? 0.43 : 0.21) + 0.267 * i) % 1;
      if (tt > 0.69) continue;
      const px = round(w * (1.15 - 1.85 * tt)),
        py = round(h * (0.105 + (i % 3) * 0.06 + tt * 0.13));
      line(c, px, py, px + 34, py - 10, '#ffcefc6e');
      line(c, px, py, px + 11, py - 3, ice);
      cross(c, px, py, 2, white);
      glow(c, px, py, 10, colors[6], 0.61);
    }
    // Separate thin animated reflections in the water and the running ribbon.
    const water = c.createLinearGradient(0, horizonY, 0, h);
    water.addColorStop(0, colors[4]);
    water.addColorStop(0.27, colors[5]);
    water.addColorStop(1, '#0a1132');
    box(c, 0, horizonY, w, h - horizonY, water);
    box(c, 0, horizonY, w, 1, colors[3]);
    for (const [u, v, k] of waves) {
      const xx = w * u + sin(time * 1.26 + v * 40) * 9,
        yy = horizonY + (h - horizonY) * v * v;
      const lum = abs(u - 0.63 - 0.06 * sin(v * 72)) < 0.091;
      box(c, xx, yy, 4 + k * 11, 1, (lum ? gold : colors[3]) + (lum ? 'b6' : '40'));
    }
    // Far tree stays visible for the whole ascent and expands into the final landing.
    const remain = finish - dist,
      near = ease((29 - remain) / 29),
      treeHeight = round(h * (0.235 + 0.265 * near + 0.071 * lift)),
      tx = round(w * 0.5 + cos(dist * 0.12) * 12 * (1 - near)),
      ty = round(horizonY + h * (0.04 + 0.238 * near + 0.165 * lift));
    // A snowy toy island docks directly with the end of the track.
    const island = round(treeHeight * 0.36),
      ledge = round(ty - 0.046 * treeHeight);
    for (let dy = -9; dy <= 17; dy++) {
      const half = round(island * Math.sqrt(1 - Math.min(1, (dy > 0 ? dy / 18 : dy / 10) ** 2)));
      box(
        c,
        tx - half,
        ledge + dy,
        2 * half + 1,
        1,
        dy > 10 ? navy : dy > 6 ? colors[2] : dy > 3 ? ice : white,
      );
    }
    for (const side of [-1, 1]) {
      blit(atlas.gift, tx + round(island * 0.7) * side, ledge - 2, 0.26 + near * 0.55);
      blit(atlas.gift, tx + round(island * 0.48) * side, ledge + 2, 0.19 + near * 0.47);
    }
    glow(c, tx, ty - treeHeight * 0.89, 42 + near * 32, gold, 0.48 + 0.13 * sin(time * 4));
    blit(atlas.tree, tx, ty, treeHeight / atlas.tree.height);
    for (let i = 0; i < 5; i++) {
      const a = 1.26 * i + time * 0.63;
      cross(c, tx + 18 * cos(a), ty - treeHeight * 0.92 + 17 * sin(a), 1 + (i % 2), white);
    }
    for (let y = horizonLine + 2; y < h; y++) {
      const z = (y - horizonLine) / (base - horizonLine),
        d = 9.6 * (1 / z - 1),
        s = dist + d;
      const dockZ = clamp((ledge - horizonLine + 8) / (base - horizonLine), 0.06, 1);
      if (d > 9.6 * (1 / dockZ - 1)) continue;
      const center = project(d).x,
        r = round(z * half),
        left = center - r,
        right = center + r;
      let gapDistance = 99;
      for (const [at, safe] of route)
        if (safe === null && abs(s - at) < abs(gapDistance)) gapDistance = at - s;
      if (abs(gapDistance) < gap * 0.5) {
        if (gapDistance < 0 && gapDistance < -0.82) {
          box(c, left, y, 2 * r + 1, 1, colors[5]);
          if (gapDistance < -1.63) box(c, left, y, 2 * r + 1, 1, colors[4]);
          for (let k = 0; k < 6; k++) box(c, center + (k - 2.5) * r * 0.316, y, 1, 1, colors[2]);
        }
        continue;
      }
      const band = floor(s / 2.25),
        span = 2 * r;
      box(c, left, y, span + 1, 1, colors[band & 1]);
      if (s % 2.25 < 0.19) box(c, left, y, span + 1, 1, colors[2] + '66');
      if (s % 2.25 < 0.09) box(c, left, y, span + 1, 1, colors[5]);
      if (abs(gapDistance) < gap * 0.5 + 0.22) box(c, left, y, span, 1, gold);
      for (const k of [-1, 1]) {
        const side = center + r * k;
        box(c, side - 3 * z, y, 6 * z, 1, colors[5]);
        box(c, side - 2 * z, y, 4 * z, 1, floor(s / 1.18) % 2 ? colors[2] : white);
        box(c, side - 1 * z, y, 1.6 * z, 1, colors[3]);
        box(c, center + (r * k) / 3, y, max(1, 2 * z), 1, colors[5]);
        box(c, center + (r * k) / 3, y, max(1, z), 1, s % 1.8 < 1.05 ? colors[2] : colors[4]);
        box(c, center + 0.91 * r * k, y, max(1, z), 1, colors[2] + '88');
        if (s % 2.25 < 0.31) box(c, center + 0.863 * r * k, y, max(1, z * 2.8), 1, colors[3] + '80');
        if (gapDistance > 2.21 && gapDistance < 5.95 && (s * 1.19) % 1 < 0.36)
          box(c, center + k * r * 0.67 - z * 7, y, 14 * z, 1, gold);
      }
    }
    // Paint by depth. The same projection is used for stars, obstacles, platforms and partner.
    const objects = [];
    for (let i = floor(dist / 3.25); i <= floor((dist + 39) / 3.25); i++) {
      const s = i * 3.25,
        d = s - dist;
      if (s > finish || d < -2.2) continue;
      if (!route.some(([at, l]) => l === null && abs(at - s) < 2)) objects.push([d, 'post', i]);
    }
    for (let i = floor(dist / 2.68) + 1; i <= floor((dist + 27) / 2.68); i++) {
      const s = i * 2.68,
        d = s - dist;
      if (d < 1 || s > finish || route.some(([at, l]) => l !== null && abs(at - s) < 1.24)) continue;
      objects.push([d, 'star', safeRoute(s)]);
    }
    for (const [at, l] of route) {
      const d = at - dist;
      if (d < -1.7 || d > 29) continue;
      if (l === null) {
        if (d > 0) objects.push([d - 3.43, 'arrow', 0]);
      } else objects.push([d, 'wall', l]);
    }
    for (let i = 1; i < 5; i++)
      if (abs(dist - i * section) < 25 && dist < i * section + 1)
        objects.push([section * i - dist, 'gate', i]);
    objects.sort((a, b) => b[0] - a[0]);
    for (const [d, kind, arg] of objects) {
      const q = project(d),
        r = round(q.z * half),
        size = clamp(q.z, 0, 2);
      if (q.y > h + 50) continue;
      if (kind === 'post') {
        for (const k of [-1, 1]) {
          const px = q.x + round(k * r * 1.02),
            py = q.y,
            ph = round(16 * size);
          if ((arg + (k === -1 ? 0 : 1)) % 3 === 0) {
            const left = round(px + k * r * 0.42);
            const img = zone === 2 ? atlas.gem : atlas.pine;
            for (let i = 0; i < 7; i++) {
              const span = round((0.35 - i * 0.043) * r);
              box(
                c,
                left - span,
                py + i * size * 3,
                span * 2,
                3.4 * size,
                i === 0 ? white : i === 1 ? ice : i === 2 ? colors[2] : colors[4],
              );
            }
            blit(img, left, py, size * 1.15);
            if (zone !== 2) blit(atlas.gift, left - k * r * 0.12, py, 0.57 * size);
          }
          box(c, px - 2 * size, py - ph, 4 * size, ph, navy);
          box(c, px - size, py - ph, 2 * size, ph, colors[2]);
          glow(c, px, py - ph, size * 14, gold, 0.55);
          disk(c, px, py - ph, round(size * 3), gold);
          pixel(c, px, py - ph, white);
        }
      } else if (kind === 'wall') {
        for (const lane of [-1, 0, 1])
          if (lane !== arg) {
            const { x, y } = project(d, lane);
            blit(atlas.wall, x, y, size * 1.27);
          }
      } else if (kind === 'star') {
        const p = project(d, arg);
        let rise = 0;
        for (const [at, l] of route)
          if (l === null && abs(dist + d - at) < 5) rise = 42 * cos(((dist + d - at) * PI) / 10);
        blit(atlas.star, p.x, p.y - size * (rise + 3 + sin(time * 4 + d)), 0.27 + size * 1.22);
      } else if (kind === 'arrow') {
        for (let j = 0; j < 2; j++)
          for (const k of [-1, 1]) {
            const p = project(d + j * 0.8);
            for (const lane of [-1, 0, 1]) {
              const dx = project(d + j * 0.8, lane).x;
              line(c, dx, p.y, dx + k * 12 * size, p.y + 7 * size, gold, max(1, round(4 * size)));
              line(c, dx, p.y, dx + k * 12 * size, p.y + 7 * size, white, max(1, round(size)));
            }
          }
      } else if (kind === 'gate') {
        for (let i = 0; i <= 44; i++) {
          const a = (i / 44) * PI,
            px = q.x + round(cos(a) * r * 1.13),
            py = q.y - round(sin(a) * r * 1.56);
          glow(c, px, py, 11 * size, colors[6], 0.57);
          disk(c, px, py, max(1, round(2 * size)), white);
          if (i % 4 === 2) blit(atlas.star, px, py + 7 * size, 1.6 * size);
        }
      }
    }
    if (fly) {
      for (let i = 0; i < 5; i++) {
        const progress = (age - i * 0.22) / 0.86;
        if (progress < 0 || progress >= 1) continue;
        const cx = w * [0.23, 0.76, 0.36, 0.86, 0.17][i],
          cy = h * [0.32, 0.23, 0.18, 0.39, 0.29][i];
        const tint = [gold, '#bcfaff', '#ff97c8', '#ffea83', '#6effe7'][i];
        const radius = (32 + (i % 3) * 9) * (1 - (1 - progress) ** 3);
        c.globalAlpha = 1 - progress ** 2;
        for (let n = 0; n < 22; n++) {
          const a = (n * PI) / 11,
            r = n % 2 ? radius : radius * 0.65;
          const x = cx + r * cos(a),
            y = cy + r * sin(a) + progress * progress * 18;
          line(c, x, y, x - 3 * cos(a), y - 3 * sin(a), tint);
          cross(c, x, y, 1, white);
          glow(c, x, y, 6, tint, 0.9);
        }
        c.globalAlpha = 1;
      }
    }
    const pilot = project(5.8, safeRoute(dist + 6)),
      px = round(pilot.x * (1 - lift) + (tx - 49) * lift),
      py = round(
        (pilot.y - 15 - 4 * sin(time * 3) - 24 * jumpY) * (1 - lift) + (ty - treeHeight + 28) * lift,
      );
    glow(c, px, py - 15, 24, '#7debff', 0.62);
    doll(c, px, py, time, 'jump', true);
    const pos = project(0, x),
      a = round(pos.x * (1 - lift) + lift * tx + sin(lift * PI * 2) * 44),
      b = round(
        playerY +
          sin(age * 3) * 1.6 -
          jumpY * 59 +
          lift * (ty - treeHeight + 0.061 * treeHeight - playerY) -
          sin(lift * PI) * 30 +
          (crash ? 15 * sin(age * 3.2) : 0),
      );
    if (!lift) {
      for (let j = -5; j <= 5; j++) {
        const rad = round((23 - 9 * jumpY) * Math.sqrt(1 - (j * j) / 30));
        box(c, a - rad, playerY + j + 2, rad * 2, 1, '#110e365e');
      }
    }
    if (mode === 'run' || fly) {
      for (let i = 0; i < 29; i++) {
        const t = (dist * 1.1 + i * 0.139 + time * 0.6) % 1,
          xx = a + round((i % 2 ? 1 : -1) * (9 + 18 * t)) + round(sin(time * 4 + i) * 4),
          yy = b + round(t * (44 + lift * 64));
        c.globalAlpha = 1 - t;
        cross(c, xx, yy, i % 3 ? 1 : 2, i % 2 ? gold : '#96fbff');
      }
      c.globalAlpha = 1;
    }
    // Tara carries the sack won in the previous stage into the final race.
    disk(c, a + 14, b - 14, 12, navy);
    disk(c, a + 14, b - 14, 11, '#bf1841');
    disk(c, a + 16, b - 17, 7, '#fc3546');
    box(c, a + 16, b - 26, 5, 3, gold);
    doll(c, a, b, time, crash ? 'hurt' : jumpY || fly ? 'jump' : mode === 'run' ? 'run' : 'win');
    if (!crash) {
      for (let i = 0; i < 20; i++) box(c, a - 11 - i * 0.65, b - 10 - i, 3, 2, i % 6 < 3 ? white : '#f3355c');
      blit(atlas.star, a - 23, b - 20, 1.45);
    }
    for (const [sx, sy, k] of glitter) {
      const u = (sx + time * 0.004 + 0.013 * sin(time + sy * 78)) % 1,
        v = (sy + time * (0.014 + k * 0.022) + 0.02 * dist + 0.83 * lift) % 1;
      c.globalAlpha = 0.28 + k * 0.68;
      if (k > 0.95 && v < 0.36) cross(c, u * w, v * h, 1, white);
      else pixel(c, u * w, v * h, white);
    }
    c.globalAlpha = 1;
  }
  return {
    update,
    resize,
    press,
    move,
    release,
    get info() {
      return getInfo();
    },
    dispose() {
      state('disposed');
      touch = null;
      panorama.length = 0;
      layers.length = 0;
      clouds = null;
    },
  };
}
