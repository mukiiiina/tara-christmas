import assert from 'node:assert/strict';
import test from 'node:test';
import { cast, trace, assisted, targetsFor, point, spots, hasSnow } from '../src/physics.js';
test('A short pull misses, and the first target is reachable on a full pull', () => {
  assert.equal(trace(cast(0, 0.19), 0, 0, 0.4).target, undefined);
  assert.equal(trace(cast(0, 1.4), 0, 0, 0.4).target.type, 'friend');
  assert.ok(point(cast(-0.8, 1.18), 0.55).x > 0);
});
test('A moving target is reachable and the snowball can block a valid shot', () => {
  for (let step = 0; step < spots.length; step++) {
    let blocks = 0,
      successful = 0;
    for (let i = 0; i < 240; i++) {
      const t = i * 0.128,
        shot = assisted(0, step, t),
        hit = trace(shot, 0, step, t);
      if (hit.blocked) {
        blocks++;
        assert.ok(trace(shot, 0, step, t, 0.32).target);
        continue;
      }
      assert.ok(hit.target);
      const q = targetsFor(0, step, t + hit.tick)[0],
        p = point(shot, hit.tick);
      assert.ok(Math.hypot(q.x - p.x, q.y - p.y) < q.radius);
      successful++;
    }
    if (hasSnow(step)) assert.ok(blocks > 10 && successful > 110, step + '=' + blocks + '/' + successful);
    else assert.equal(blocks, 0);
  }
});
test('Every moving target is reachable with assistance, without skipping the shot', () => {
  for (let i = 0; i < 360; i++)
    for (let n = 0; n < spots.length; n++) {
      const t = i * 0.137;
      assert.ok(trace(assisted(0, n, t), 0, n, t, 0.32).target);
      assert.ok(!trace(cast(0, 0.22), 0, n, t, 0.32).target);
    }
});
