/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other apps: each one's own picture cut out of card, standing where the ice was.
import { join } from './kit/geo.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { PI, put, sp, spring } from './pop.js';
import { card, circle } from './paper.js';
import { picture } from './cut.js';

// the card behind it, the disc, the picture, and the pleats at its foot: one set after another, for as many apps as there are
const SETS = [
  ['#1f7a63', '#f4f0e6', '#d9402f', '#2f9c7c'],
  ['#d9402f', '#ffcb3d', '#14234a', '#ef6a4f'],
  ['#2f7fe0', '#fff8ea', '#ff5a1f', '#6aa9d6'],
  ['#ffcb3d', '#14234a', '#fff8ea', '#ffe08a'],
  ['#8a3f8f', '#ffd465', '#1f4d42', '#b56bb8'],
];
const scallop = (x, y, r, n, deep) =>
  Array.from({ length: n * 8 }, (_, i) => {
    const a = (i / (n * 8)) * TAU,
      q = r + deep * Math.abs(Math.sin((a * n) / 2));
    return [x + q * Math.cos(a), y + q * Math.sin(a)];
  });

export function standing(p, { x, z, high, lean }) {
  const made = new Map(),
    R = high / 2;
  const make = (app, i) => {
    const [back, disc, mark, foot] = SETS[(i + SETS.length - 1) % SETS.length],
      y = R * 1.06,
      sheet = join([
        card(scallop(0, y, R * 0.93, 14, R * 0.13), back, { z: -0.12, t: 0.08 }),
        card(circle(0, y, R * 0.86, 64), disc, { z: 0.02, t: 0.07 }),
        picture(app, R * 1.22, '#120d0a', { x: 0.07, y: y - 0.08, z: 0.1, t: 0.05, edge: '#120d0a' }),
        picture(app, R * 1.22, mark, { y, z: 0.2, t: 0.2 }),
        Array.from({ length: 9 }, (_, k) =>
          card(circle((k - 4) * R * 0.29, 0, R * (0.3 - Math.abs(k - 4) * 0.026), 18), k % 2 ? foot : back, {
            z: 0.3 + (k % 2) * 0.09,
            t: 0.06,
          }),
        ),
      ]),
      m = p.mesh(sheet),
      o = { m, down: sp(1), goal: 1, wait: 0 };
    p.each((f, dt) => {
      if (o.wait > 0) o.wait -= dt;
      else spring(o.down, o.goal, dt, o.goal ? 120 : 62, o.goal ? 21 : 8.5);
      if (o.down.x > 1) o.down.x = 1;
      m.visible = o.down.x < 0.99;
      // up through its slit, leaning back a little; flat on the page while the book shuts
      const lie = mix(PI / 2 - 0.02, lean, p.flat),
        low = o.down.x * high * 1.2;
      m.matrix
        .copy(p.ground(x, z + (1 - p.flat) * 1.5))
        .multiply(
          put(0, 0.02 - low, 0, -lie, 0, clamp(o.down.v * -0.012, -0.12, 0.12) + 0.012 * Math.sin(p.t * 1.2)),
        );
    });
    p.handle(m, { kind: 'press', tile: 'mark' });
    return o;
  };
  return {
    // null puts them all away
    show(app, i) {
      if (app && !made.has(app)) made.set(app, make(app, i));
      for (const [key, o] of made) {
        const on = key === app;
        o.goal = on ? 0 : 1;
        o.wait = on ? 0.4 : 0;
      }
    },
    nudge() {
      for (const o of made.values()) if (!o.goal) o.down.v = 1.6;
    },
  };
}
