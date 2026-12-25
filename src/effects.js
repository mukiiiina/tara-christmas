// Animate sparks on the same 240-pixel grid as the sprites.
import { random, cross, box } from './pixel.js';
export function createEffects(canvas) {
  const c = canvas.getContext('2d'),
    reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rng = random(241224),
    particles = [];
  let scale, lastMode;
  function resize() {
    scale = 240 / canvas.clientWidth;
    canvas.width = 240;
    canvas.height = Math.round(canvas.clientHeight * scale);
    particles.length = 0;
    c.imageSmoothingEnabled = false;
  }
  resize();
  function burst(x, y, n = 28, colors = ['#ffe395', '#fff6e1', '#6dfff7', '#ff9b72']) {
    for (let i = 0; i < (reduced ? Math.ceil(n * 0.17) : n); i++) {
      const a = rng() * Math.PI * 2,
        s = 26 + 139 * rng();
      particles.push({
        x: x * scale,
        y: y * scale,
        vx: s * Math.cos(a),
        vy: s * Math.sin(a) - 16,
        t: 0,
        life: 0.42 + 0.48 * rng(),
        col: colors[i % colors.length],
        size: i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
      });
    }
  }
  function draw(m, dt) {
    c.clearRect(0, 0, 240, canvas.height);
    if (lastMode !== m.mode && m.mode !== 'reward') particles.length = 0;
    lastMode = m.mode;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += dt;
      if (p.t >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-2.15 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= drag;
      p.vy = p.vy * drag + 137 * dt;
      if (p.t < 0.13 || (p.t > 0.69 * p.life && Math.floor(p.t * 22) % 2)) continue;
      if (p.size) cross(c, p.x, p.y, p.size, p.col);
      else box(c, p.x, p.y, 1, 1, p.col);
    }
  }
  return { resize, burst, draw };
}
