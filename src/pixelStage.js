import { OrthographicCamera, Vector3 } from 'three';
import {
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
  sky,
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
  envelope,
} from './pixel.js';
import { room, roomFX, drawHero } from './room.js';
import { buildAtlas } from './pixelDream.js';
import { clamp, height as H, point, hasSnow, snowball } from './physics.js';
const { round: R, sin: S, cos: C, PI, max } = Math;
const cream = '#fff9da',
  gold = '#ffcc5c',
  berry = '#f23b57',
  ink = '#181733',
  ice = '#b1ceff';
function arc(c, x, y, r, t, color, n = 34, solid = false) {
  for (let i = 0; i < n; i++) {
    const a = (i * PI * 2) / n + t,
      xx = x + r * C(a),
      yy = y + r * S(a);
    if (solid) line(c, xx, yy, x + r * C(a + (PI * 2) / n), y + r * S(a + (PI * 2) / n), color, 1);
    else if (i % 8 === 0) cross(c, xx, yy, 2, cream);
    else box(c, xx, yy, 1 + (i % 2), 1 + (i % 2), color);
  }
}
function makeBell() {
  const b = surface(40, 44);
  disk(b, 20, 36, 5, ink);
  disk(b, 20, 36, 4, '#e47433');
  disk(b, 19, 36, 2, gold);
  for (let j = 0; j < 25; j++) {
    const r = R(11 * Math.sqrt(1 - (max(0, 11 - j) / 11) ** 2) + 4 * (j / 25) ** 3);
    const y = j + 10;
    box(b, 19 - r, y, r * 2 + 3, 1, ink);
    if (j) {
      box(b, 20 - r, y, r * 2 + 1, 1, '#c65523');
      box(b, 20 - r, y, r * 1.56, 1, '#ffae26');
      box(b, 22 - r, y, r * 0.72, 1, '#ffe269');
      if (j > 5 && j < 18) box(b, 24 - r, y, 3, 1, cream);
    }
  }
  for (const [i, col] of [ink, '#f18d21', '#fff9a5', '#ffc644', '#c75628', ink].entries())
    box(b, 3, 31 + i, 34, 1, col);
  for (let s of [-1, 1]) {
    disk(b, 20 + 7 * s, 7, 6, ink);
    disk(b, 20 + 7 * s, 7, 5, berry);
    disk(b, 20 + 7 * s, 8, 3, '#a01a49');
    line(b, 20, 9, 20 + 6 * s, 14, ink, 4);
    line(b, 20, 9, 20 + 6 * s, 14, berry, 2);
  }
  disk(b, 20, 8, 4, ink);
  disk(b, 20, 8, 3, berry);
  pixel(b, 19, 7, cream);
  return b.canvas;
}
function sled(c, x, y, t, power) {
  c.save();
  c.translate(R(x), R(y));
  for (let s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const off = (t * 51 + j * 3.2) % 25;
      const xx = s * (33 + 3 * S(j * 7 + off * 0.21)),
        yy = 13 + off * (0.48 + power * 0.42);
      if (j % 3 === 0) cross(c, xx, yy, 1, '#8cffff');
      else pixel(c, xx, yy, cream);
    }
    glow(c, 33 * s, 18, 13 + power * 7, '#76eaff', 0.68);
    box(c, 32 * s - 2, 8, 5, 13, ink);
    box(c, 32 * s - 1, 10, 3, 10, gold);
    for (let j = 0; j < 7; j++) {
      box(c, s * (38 + j) - 2, 19 - R(j * j * 0.16), 4, 4, ink);
      box(c, s * (38 + j) - 1, 20 - R(j * j * 0.16), 2, 2, gold);
    }
  }
  box(c, -40, 19, 81, 5, ink);
  box(c, -39, 20, 79, 2, gold);
  box(c, -39, 20, 78, 1, cream);
  for (let j = -10; j <= 14; j++) {
    const n = R(43 - 10 * (max(0, j) / 15) ** 2);
    box(c, -n, j, n * 2 + 1, 1, ink);
    if (j < 13) box(c, 2 - n, j, n * 2 - 3, 1, j < 3 ? '#b41c47' : '#ec364a');
  }
  for (const s of [-1, 1]) {
    line(c, s * 37, 7, s * 43, -13, ink, 6);
    line(c, s * 38, 6, s * 44, -13, gold, 3);
    disk(c, s * 44, -13, 5, ink);
    bulb(c, s * 44, -13, gold, 14);
    disk(c, s * 44, -13, 3, gold);
    pixel(c, s * 44 - 1, -14, cream);
  }
  box(c, -40, -10, 81, 4, ink);
  box(c, -39, -10, 79, 3, cream);
  box(c, -39, -8, 79, 1, ice);
  box(c, -37, 1, 75, 2, gold);
  box(c, -34, 10, 69, 2, '#81214b');
  for (let i = -3; i <= 3; i++) {
    if (i) bulb(c, i * 10, 6, i % 2 ? '#ffe675' : '#71f8e4', 5);
  }
  disk(c, 0, 6, 8, ink);
  disk(c, 0, 6, 7, '#bb2042');
  festiveStar(c, 0, 6);
  c.restore();
}
function landscape(h, part) {
  const g = R(h * 0.861),
    base = surface(240, h),
    layers = [
      sky(240, h, part),
      part === 0 ? horizon(h, g) : pass(h, g, part),
      [town, pineLine, castle][part](h, g),
    ];
  base.drawImage(layers[0], 0, 0);
  tile(base, layers[1], 64);
  tile(base, layers[2], part ? 33 : 24);
  if (part === 0) {
    base.save();
    base.globalAlpha = 0.76;
    tile(base, street(h, g), 79);
    base.restore();
  }
  base.drawImage(platform(h, g), 0, g);
  for (const s of [-1, 1]) {
    const dx = 120 + s * 116;
    fir(base, dx, g, part === 1 ? R(h * 0.355) : R(h * 0.216), '#113459', '#c4dcff', true);
    for (let i = 0; i < 3; i++)
      fir(base, dx - s * (13 + i * 9), g, 52 - i * 10, '#153055', '#98afe5', i === 1);
  }
  return base.canvas;
}
function stars(c, t, count = 80) {
  const h = c.canvas.height;
  for (let i = 0; i < count; i++) {
    const x = R((i * 79.45 + 13 * S(i + t * 0.56) + 280) % 250),
      y = R((t * (5 + (i % 5) * 4) + i * 86.318) % h);
    if (i % 17 === 1) cross(c, x, y, 1, '#fff8db');
    else pixel(c, x, y, i % 4 ? '#ffffffac' : '#e4ceff77');
  }
}
function fireworks(c, x, y, p, color) {
  for (let i = 0; i < 28; i++) {
    const a = i * 2.4,
      r = (18 + (i % 6) * 5) * Math.sqrt(p),
      xx = x + S(a) * r,
      yy = y + C(a) * r + p * p * 9;
    c.globalAlpha = 1 - p * p;
    line(c, xx, yy, xx - S(a) * 4 * (1 - p), yy - C(a) * 4 * (1 - p), color);
    if (i % 6 === 0) cross(c, xx, yy, 1, cream);
    else pixel(c, xx, yy, cream);
  }
  c.globalAlpha = 1;
}
export function createStage(canvas) {
  const c = canvas.getContext('2d', { alpha: false }),
    view = new OrthographicCamera(-3, 3, H, 0, 0.1, 50),
    v = new Vector3();
  const w = 240,
    bell = makeBell(),
    atlas = buildAtlas();
  let h, roomLayer, cloud, outdoor, W, Y;
  function resize() {
    W = canvas.clientWidth;
    Y = canvas.clientHeight;
    h = R((w * Y) / W);
    canvas.width = w;
    canvas.height = h;
    c.imageSmoothingEnabled = false;
    view.position.z = 12;
    view.left = (-H * W) / Y / 2;
    view.right = -view.left;
    view.updateProjectionMatrix();
    view.updateMatrixWorld();
    roomLayer = room(w, h);
    cloud = cloudLayer(h);
    outdoor = [];
  }
  resize();
  const xy = (x, y) => {
    v.set(x, y, 0).project(view);
    return [R((v.x + 1) * 0.5 * w), R((1 - v.y) * 0.5 * h)];
  };
  const project = (x, y) => {
    const [u, z] = xy(x, y);
    return { x: (u * W) / w, y: (z * Y) / h };
  };
  function inside(m) {
    const { mode, age, t, round, dress, skill, rotation } = m;
    c.drawImage(roomLayer, 0, 0);
    roomFX(c, t);
    const win = mode === 'reward',
      duo = mode === 'post' || (mode === 'chat' && !!skill);
    const outfit = mode === 'post' ? 2 : win ? round + 1 : ['cover', 'wardrobe'].includes(mode) ? dress : 0;
    const scale = duo ? 1.69 : outfit ? 2.37 : 2.68;
    const jump = R((m.pet > 0 ? S(m.pet * PI) : win && age < 0.63 ? S((age * PI) / 0.63) : 0) * 15);
    const y = R(h * 0.648);
    if (win || mode === 'wardrobe') {
      glow(c, 120, y - 56, 89, gold, 0.31);
      for (let i = 0; i < 11; i++) {
        const a = (i * 2 * PI) / 11 + t * 0.56;
        cross(c, 120 + S(a) * 78, y - 57 + C(a) * 59, i % 3 === 1 ? 2 : 1, i % 2 ? cream : gold);
      }
    }
    const poser =
      jump || win ? 'win' : mode === 'story' && m.storyIndex === 1 && age < 0.69 ? 'hurt' : 'idle';
    drawHero(c, duo ? 77 : 120, y - jump, t, {
      outfit,
      pose: poser,
      scale,
      flip: !duo && S(rotation) < -0.1,
    });
    if (duo) drawHero(c, 163, y, t, { skill, scale: 1.65, flip: true, pose: jump ? 'win' : 'idle' });
    if (mode === 'story' && m.storyIndex === 1) envelope(c, 182, y - 118, t, false);
    if (mode === 'cover')
      for (const i of [-1, 1]) cross(c, 120 + i * (68 + R(S(t * 2) * 3)), R(h * 0.212), 2, gold);
  }
  function play(m) {
    const { step, phase, t, shot, age, targets, hit } = m;
    const part = step < 3 ? 0 : step < 6 ? 1 : 2;
    const wait = phase === 'aim' || phase === 'ready' || phase === 'arrive',
      relay = phase === 'relay',
      hitBell = phase === 'rebound',
      boost = phase === 'boost';
    const fall = phase === 'miss';
    outdoor[part] ??= landscape(h, part);
    c.drawImage(outdoor[part], 0, 0);
    c.globalAlpha = 0.35;
    tile(c, cloud, t * 2);
    c.globalAlpha = 1;
    stars(c, t, 42);
    const q = relay || hitBell ? { ...m.targetRelay, type: 'friend' } : targets[0];
    const [tx, ty] = xy(q.x, q.y);
    const locked = (phase === 'aim' && hit?.target) || (relay && m.beatReady);
    const [sx, sy] = xy(wait ? shot.x : 0, wait ? shot.y : 2.96);
    const offset = phase === 'arrive' ? R(100 * (1 - clamp(age / 0.47)) ** 2) : 0;
    if (!boost) {
      if (!relay && !hitBell) {
        sled(c, sx, sy + 36 + offset, t, shot.pull);
        for (let i = 0; i < m.trail.length; i++) {
          const k = m.trail[i];
          if (k.taken) continue;
          const [x, y] = xy(k.x, k.y);
          festiveStar(c, x, y);
          if ((t * 3 + i) % 2 < 1) cross(c, x + 5, y - 5, 1, cream);
        }
        if (hasSnow(step) && !m.shield) {
          const b = snowball(m.clock, step),
            [x, y] = xy(b.x, b.y);
          snowPal(c, x, y + 14, t);
        }
      }
      if (phase === 'aim' && m.dotsOn) {
        const len = hit?.target ? hit.tick : hit?.blocked ? hit.nearTime : shot.vy / 24;
        for (let i = 0; i < 24; i++) {
          const p = point(shot, (len * (i + ((t * 5) % 1))) / 24),
            [x, y] = xy(p.x, p.y);
          if (y < 0.127 * h || y > sy - 26) continue;
          let col = locked ? cream : hit?.blocked ? '#ff7586' : '#93f9ff';
          box(c, x - 1, y - 1, 2, 2, col);
          if (i % 5 === 2) cross(c, x, y, 2, col);
        }
      }
      glow(c, tx, ty, locked ? 53 : 37, locked ? gold : '#ffc775', locked ? 0.69 : 0.31);
      if (q.type === 'friend') {
        snowPad(c, tx - 27, ty + 22, 55, part);
        drawHero(c, tx, ty + 19, t, {
          skill: m.skill,
          flip: true,
          pose: locked ? 'win' : 'idle',
          scale: 1.01,
        });
        if (locked) heart(c, tx + 21, ty - 21, '#ff526d');
      } else if (q.type === 'star') {
        festiveStar(c, tx - 1, ty - 1, 4);
      } else c.drawImage(bell, tx - 20, ty - 22);
      if (relay) {
        const r = 29 + R(m.ring * 18);
        arc(c, tx, ty, 30, 0, gold, 72, true);
        arc(c, tx, ty, r, t, locked ? '#66fff3' : cream, 58, true);
      } else if (locked) arc(c, tx, ty, 34, t * 0.66, cream, 32);
      else if (q.type !== 'friend')
        for (let i = 0; i < 4; i++)
          cross(c, tx + R(23 * S(i * 1.57 + t)), ty + R(23 * C(i * 1.57 + t)), 1 + (i % 2), gold);
    }
    let [px, py] = wait ? [sx, sy + offset] : xy(m.p.x, m.p.y),
      size = wait ? 1.33 : 1.08;
    if (fall) {
      const a = clamp(age / 0.71);
      px += R((sx - px) * a);
      py += R((sy - py) * a * a);
    }
    if (relay) py += R(S(t * 4) * 3);
    if (boost) {
      const p = clamp(age / 1.56),
        d = S(PI * p);
      px = R(120 + (px - 120) * (1 - p) + S(2 * PI * p) * 27);
      py = R(py * (1 - p) + h * 0.53 * p + d * 24 - 320 * p ** 6);
      size = 1.12 + d * 0.63;
      for (let s of [-1, 1]) {
        const sizeTree = R(h * 0.88),
          yt = R((-1.1 + p * 2.51) * h);
        c.drawImage(
          atlas.tree,
          s < 0 ? -R(sizeTree * 0.38) : w - R(sizeTree * 0.12),
          yt,
          R(sizeTree * 0.5),
          sizeTree,
        );
      }
      for (let i = 0; i < 22; i++) {
        const x = (i * 71 + 8) % 238,
          y = (i * 69 + p * 1.5 * h) % h;
        line(c, x, y, x, y + 4 + R(20 * d), i % 2 ? '#fff293ad' : '#b2ffffcf');
      }
      drawHero(c, R(px + (m.strike.x > 0 ? -1 : 1) * 51), py + 21, t, {
        skill: m.skill,
        pose: 'win',
        scale: 1.07,
      });
    }
    if (phase === 'fly' || boost || hitBell) {
      for (let j = 1; j <= 11; j++) {
        const x = px + R(6 * S(j + t * 13)),
          y = py + 20 + j * 4;
        glow(c, x, y, 10, gold, 0.21);
        if (j % 2) cross(c, x, y, 2, cream);
        else pixel(c, x, y, '#fff6a2');
      }
    }
    drawHero(c, px, py + R(21 * size), t, {
      outfit: 0,
      pose: wait ? 'idle' : boost ? 'win' : fall ? 'hurt' : 'jump',
      scale: size,
      flip: shot.vx < -0.35,
    });
  }
  function summit(m) {
    const { mode, t, age, rotation } = m,
      finale = mode === 'finale',
      a = finale ? 1 : clamp(age / 1.17);
    outdoor[1] ??= landscape(h, 1);
    c.drawImage(outdoor[1], 0, 0);
    stars(c, t);
    for (let i = 0; i < 4; i++)
      fireworks(
        c,
        [49, 190, 67, 168][i],
        h * (0.308 + 0.107 * (i % 3)),
        (t * 0.69 + i * 0.25) % 1,
        [gold, '#99ffff', '#f28fff', cream][i],
      );
    const base = R(h * 0.823),
      tx = 120 + R(11 * S(rotation)),
      height = R(h * (finale ? 0.32 : 0.427));
    const top = base - height;
    c.drawImage(atlas.tree, tx - R(height * 0.25), top, R(height * 0.5), height);
    for (let s of [-1, 1]) {
      const x = tx + s * 64;
      fir(c, x, base, 86, '#16495a', ice, true);
      present(c, x + s * 13, base);
    }
    glow(c, tx, top + 5, 55, gold, 0.63);
    drawHero(c, tx + R(46 * S(a * PI * 2)), top + 6 + R((1 - a) * 150), t, {
      outfit: a < 0.73 ? 3 : 4,
      scale: finale ? 1.97 : 1.63,
      pose: 'win',
      flip: S(rotation) < -0.1,
    });
    drawHero(c, tx + 58, top + 20, t, { skill: m.skill, scale: 1.01, flip: true, pose: 'jump' });
    if (finale) {
      const y = R(h * (1 - 2.74 / H));
      const k = m.opening ? clamp(m.age / 0.81) : 0;
      const r = 1.56 + 0.08 * S(6 * t) + k * 0.8;
      glow(c, 120, y, 40 + 26 * k, gold, 0.72);
      c.save();
      c.translate(120, y);
      c.scale(r, r);
      present(c, 0, 19);
      c.restore();
      for (let i = 0; i < 8; i++) {
        const theta = i * 0.785 + t;
        cross(c, 120 + S(theta) * 39, y + C(theta) * 33, 1 + (i % 2), gold);
      }
    }
  }
  function render(m) {
    if (m.mode === 'play') play(m);
    else if (['summit', 'finale'].includes(m.mode)) summit(m);
    else if (m.mode !== 'card') inside(m);
  }
  return { render, project, resize };
}
