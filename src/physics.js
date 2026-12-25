export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const height = 32 / 3;
export const G = 24;
// Physical units along the aiming plane. The preview and collisions use one clock.
export const rounds = [
  {
    name: '星铃弹射',
    item: '圣诞帽',
    next: '去雪镇送信',
    how: '下拉蓄力，反向调整角度，松手弹射。\n沿星光击中目标，避开横穿的雪球。\n撞响金铃后，等光圈收拢再点一下接力。',
  },
  {
    name: '心愿速递',
    item: '星星雪杖',
    next: '去开双人雪桥',
    how: '点一下起跑，再点跳跃，空中再点二段跳。\n踩雪球、顶礼盒、跳上雪台收星星。\n接住三封信，漏掉的信会再来。',
  },
  {
    name: '默契雪桥',
    item: '魔法礼物袋',
    next: '一起登顶',
    how: '先让有星星的一边跳上开关。\n另一边等金圈变绿，再跳过桥。\n电脑也可按 A、D 控制左右两人。',
  },
  {
    name: '极光天梯',
    item: '圣诞斗篷',
    how: '左右滑动换道，跟着搭子绕开冰墙。\n在橙色箭头处轻点或上滑，跳过断层。\n电脑可用方向键和空格。',
  },
];
// x, height, lateral sweep, target, angular speed, initial phase, collision radius, snowball
export const spots = [
  [0, 7.25, 0.57, 'friend', 1.08, 0.68, 0.76],
  [-0.95, 7.05, 0.5, 'star', 1.51, 3.7, 0.64],
  [0.1, 7.61, 1.34, 'star', 1.46, 0.68, 0.6, true],
  [0.34, 6.68, 0.7, 'bell', 1.52, 1.55, 0.67],
  [-0.54, 7.76, 0.98, 'star', 1.88, 3.4, 0.58, true],
  [0.09, 7.36, 1.26, 'bell', 1.63, 2.76, 0.61, true],
  [0.12, 7.95, 1.52, 'friend', 1.86, 0.3, 0.62, true],
  [-0.13, 6.92, 1.17, 'bell', 2.08, 4.15, 0.57, true],
  [0.04, 7.64, 1.51, 'bell', 2.23, 0.92, 0.59, true],
];
export const hasSnow = (i) => !!spots[i][7];
export function targetsFor(r, i, t) {
  const [x, y, a, type, speed, phase, radius] = spots[i];
  return [{ x: x + a * Math.sin(t * speed + phase), y: y + 0.165 * Math.sin(t * 2.2), type, k: 0, radius }];
}
export function snowball(t, i = 2) {
  return {
    x: Math.sin(t * (2.04 + i * 0.125) + 0.42 + i * 0.8) * 1.94,
    y: 5.02 + 0.21 * Math.cos(3 * t),
    radius: 0.535,
  };
}
// The first half of the arc is deliberately shallow. Hitting all three stars requires aiming ahead.
export function trail(step, at) {
  const q = targetsFor(0, step, at + 0.365)[0];
  return [0.37, 0.54, 0.707].map((f, i) => ({
    x: q.x * (f * 0.99 - 0.158) + Math.sin(Math.PI * f) * 0.15 * Math.sin(step * 1.6),
    y: 2.42 + f * (q.y - 2.42),
    radius: 0.375,
  }));
}
export function cast(dx, dy) {
  const pull = clamp(dy / 1.18),
    lean = clamp(dx, -1.16, 1.16);
  return { x: lean * 0.55, y: 2.96 - 0.55 * pull, vx: -lean * 6.1, vy: 6.2 + 12.85 * pull, pull, lean };
}
export function point(s, t) {
  return { x: s.x + s.vx * t, y: s.y + s.vy * t - 0.5 * G * t * t };
}
export function trace(s, r, step, at, extra = 0, rate = 1) {
  let closest = 99,
    tick = 0,
    target,
    nearTime,
    minGap = 99;
  const end = s.vy / G + 0.16;
  for (let i = 0; i <= Math.ceil(end * 100); i++) {
    const t = i * 0.01,
      p = point(s, t);
    if (Math.abs(p.x) > 2.58 || (target && t > tick + 0.06)) break;
    for (const q of targetsFor(r, step, t * rate + at)) {
      if (hasSnow(step) && extra < 0.25) {
        const blocker = snowball(t * rate + at, step);
        if (Math.hypot(blocker.x - p.x, blocker.y - p.y) < blocker.radius)
          return { target: null, tick: t, closest, nearTime: t, minGap, blocked: true };
      }
      const dist = Math.hypot(q.x - p.x, q.y - p.y);
      minGap = Math.min(minGap, dist);
      if (dist < closest && dist < q.radius + extra) {
        target = q;
        tick = t;
        closest = dist;
      }
    }
    nearTime = t;
  }
  return { target, tick, closest, nearTime, minGap };
}
export function assisted(r, step, t, side = 0, rate = 1) {
  const s = cast(0, 1.17);
  let tick = 0.5,
    q;
  for (let k = 0; k < 9; k++) {
    q = targetsFor(r, step, t + tick * rate)[side];
    tick = (s.vy - Math.sqrt(Math.max(0, s.vy ** 2 - 2 * G * (q.y - s.y)))) / G;
  }
  return cast(clamp(q.x / (0.55 - 6.1 * tick), -1.16, 1.16), 1.17);
}
