/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every slide has a small stage in it, drawn afresh all the time: a plug and a lamp, a question being typed, a chart that grows.
import { TAU, clamp } from './kit/shape.js';
import { GREY, RED, GOLD } from './pen.js';
import { smooth } from './page.js';
const { sin, cos, min } = Math;

// a socket, a plug that goes in, a lamp that comes on
const plug = (m, { X, fy, q, on }, t) => {
  const k = smooth(on),
    x = X + 0.55 * q,
    y = fy + 1.15 * q,
    px = x - 0.72 * q + k * 0.56 * q,
    pins = (a, l, o) => {
      for (const s of [-1, 1]) m.rule(a, y + s * 0.22 * q, a + l, y + s * 0.22 * q, { w: 0.08, ...o });
    },
    frame = (a, b, h, o) =>
      m.poly(
        [
          [a, y - h * q],
          [b, y - h * q],
          [b, y + h * q],
          [a, y + h * q],
        ],
        { w: 0.06, ...o },
      );
  frame(x, x + 1.05 * q, 0.55, { seed: 2 });
  pins(x + 0.06, 0.24 * q, { seed: 3 });
  frame(px - 0.62 * q, px, 0.36, { ink: RED, seed: 4 });
  pins(px, 0.2 * q, { seed: 5 });
  m.line(
    [
      [px - 0.62 * q, y],
      [px - 0.95 * q, y - 0.1],
      [px - 1.15 * q, y - 0.55 * q],
      [px - 1.5 * q, y - 0.7 * q],
    ],
    { w: 0.07, ink: RED, seed: 6 },
  );
  if (k < 0.9) return;
  // it has current: an arrow goes round, and it shines
  const a = t * 2,
    e = a + 4.9,
    at = (c, r) => [x + 0.52 * q + cos(c) * r * q, y + sin(c) * r * q],
    tip = at(e, 0.3),
    barb = (d) => [tip[0] + 0.16 * cos(e + d), tip[1] + 0.16 * sin(e + d)];
  m.line(
    Array.from({ length: 16 }, (_, i) => at(a + (i / 15) * 4.9, 0.3)),
    { w: 0.06, ink: GOLD, seed: 7 },
  );
  m.line([barb(0.6), tip, barb(2.6)], { w: 0.06, ink: GOLD, seed: 7 });
  for (let i = 0; i < 8; i++) {
    const c = (i / 8) * TAU + 0.3;
    m.rule(...at(c, 0.78), ...at(c, 1), { w: 0.05, ink: GOLD, seed: 8 + i });
  }
};
const ASKED = [
  ['{', 0, GOLD],
  ['"get": search', 0.32, GREY],
  ['"index": name', 0.32, GREY],
  ['"size": 10', 0.32, GREY],
  ['}', 0, GOLD],
];
const query = (m, { X, fy, q, on, ww }) =>
  ASKED.forEach(([s, dx, ink], i) => {
    const n = Math.ceil(clamp(on * 5.2 - i) * s.length);
    if (n > 0)
      m.text(s.slice(0, n), X - ww * 0.24 + dx * q, fy + (2.45 - i * 0.46) * q, 0.28 * q, {
        w: 0.042,
        ink,
        press: 1.2,
      });
  });
const chart = (m, { fy, bars }) =>
  bars.forEach((b, i) => {
    const y1 = fy + b.h * b.k,
      [x0, x1] = [b.x - b.w / 2, b.x + b.w / 2],
      last = i === bars.length - 1;
    if (b.k < 0.02) return;
    m.poly(
      [
        [x0, fy],
        [x1, fy],
        [x1, y1],
        [x0, y1],
      ],
      { w: 0.06, ink: last ? GOLD : GREY, seed: 20 + i },
    );
    for (let v = fy + 0.1; v < y1 - 0.04; v += 0.13)
      m.rule(x0 + 0.05, v, x1 - 0.05, min(y1 - 0.02, v + 0.1), {
        w: 0.045,
        ink: last ? GOLD : RED,
        seed: 30 + i,
      });
  });
const SCENES = [
  { draw: plug, secs: 0.6 },
  { draw: query, secs: 1.8 },
  { draw: chart, secs: 0.7 },
];

export function stages({ D, ledge, topOf, z, zs, stage }) {
  for (const s of stage) {
    s.scene = SCENES[s.i % SCENES.length];
    s.q = s.w / 6;
    if (s.scene.draw !== chart) continue;
    const each = (s.ww * 0.8) / 5;
    s.bars = [0.55, 0.95, 0.75, 1.35, 1.75].map((h, i) => {
      const b = { x: s.X - s.ww * 0.4 + (i + 0.5) * each, w: each * 0.72, h: h * s.q * 0.95, k: 0 };
      b.ledge = ledge(z, topOf(b.x - b.w / 2, b.x + b.w / 2, s.fy), { z: zs, dip: () => b.h * b.k });
      return b;
    });
  }
  z.marks2 = (m) => {
    m.z = zs + 0.006;
    for (const s of stage) s.scene.draw(m, s, D.t);
  };
  // on: how far each has got. It starts when somebody stands in front of it
  return {
    settle() {
      for (const s of stage) {
        s.on = 1;
        for (const b of s.bars ?? []) b.k = 1;
      }
    },
    tick(dt, near) {
      for (const s of stage) {
        const here = near(s);
        if (here) s.seen = 1;
        s.on = clamp(s.on + (s.seen ? dt / s.scene.secs : 0));
        s.lu.value += ((here ? 1 : s.on * 0.45) - s.lu.value) * (1 - Math.exp(-dt * 6));
        s.bars?.forEach((b, i) => (b.k += (smooth(s.on * 2.2 - i * 0.28) - b.k) * (1 - Math.exp(-dt * 9))));
      }
    },
  };
}
