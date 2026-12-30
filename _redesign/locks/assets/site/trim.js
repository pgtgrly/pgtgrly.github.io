/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What all the doors share: white enamel for the words, gold round it, and the light that comes through when one opens.
import { mat, rgb, CHINA } from './metal.js';
import { BRUSHED } from './finish.js';
import { PI, TAU, min } from './art.js';

export const GOLD = rgb('#ffc258'),
  PALE = rgb('#ffe3a0'),
  WHITE = rgb('#f8f4ee'),
  STEEL = rgb('#dbe7f2');
const LINES = rgb('#5a3a66');
const RUBY = rgb('#e8174c');

// a plate of white enamel in a gold rim. The words lie on it, so it keeps its light in any weather
export function china(
  b,
  x,
  y,
  w,
  h,
  { rim = 5, round = 12, shade = 8, z = 0, ink = WHITE, glow = 0.6 } = {},
) {
  b.plate(x, y, w + rim * 2, h + rim * 2, {
    z,
    round: round + rim,
    bevel: rim * 0.9,
    ink: GOLD,
    gloss: 0.94,
    shade,
    hollow: rim + 3,
  });
  b.plate(x, y, w, h, { z, round, bevel: 2.4, ink, gloss: CHINA(0.5), glow });
}
// words that are too far away to be read are lines
export function far(b, texts, past, W, H, alpha) {
  if (alpha < 0.02) return;
  for (const q of texts) {
    if (q.w < 8 || q.h < 8) continue;
    const n = Math.max(1, Math.round(q.h / q.line)),
      step = q.h / n;
    for (let i = 0; i < n; i++) {
      const w = q.w * (i === n - 1 && n > 1 ? 0.6 : 0.94);
      b.plate(q.x + w / 2 - W / 2, q.y + (i + 0.5) * step - H / 2 - past, w, step * 0.36, {
        round: step * 0.18,
        bevel: 0,
        ink: LINES,
        gloss: CHINA(0),
        alpha: alpha * 0.42,
      });
    }
  }
}
// a ruby in a gold cup, or a row of them
export function ruby(b, x, y, r, { ink = RUBY, z = 0 } = {}) {
  b.plate(x, y, r * 2, r * 2, { z, round: r, bevel: r * 0.3, ink: GOLD, gloss: 0.95, shade: r * 0.5 });
  b.plate(x, y, r * 1.3, r * 1.3, { z, round: r * 0.65, bevel: r * 0.5, ink, gloss: CHINA(1) });
  b.glow(x - r * 0.2, y - r * 0.25, r * 0.7, r * 0.7, { z, ink: [1, 0.9, 0.9], alpha: 0.7 });
}
// a round bar that lies across the window
export const bar = (b, x, y, w, h, o) =>
  b.plate(x, y, w, h, {
    bevel: [min(3, w / 2), h / 2],
    grain: BRUSHED,
    deep: 0.35,
    ink: GOLD,
    gloss: 0.92,
    ...o,
  });
export const post = (b, x, y, w, h, o) =>
  b.plate(x, y, w, h, { bevel: [w / 2, min(3, h / 2)], ink: GOLD, gloss: 0.92, ...o });

// the thickness of a door, seen from below or above (`k` 1: its lower edge), or from the side (`side`)
export function under(b, x, y, w, deep, k, o) {
  b.within(mat.mul(mat.move(x, y, -deep / 2), mat.roll(k * PI * -0.5)), () =>
    b.plate(0, 0, w, deep, { bevel: 4, ink: GOLD, grain: BRUSHED, deep: 0.5, gloss: 0.85, ...o }),
  );
}
export function side(b, x, y, h, deep, k, o) {
  b.within(mat.mul(mat.move(x, y, -deep / 2), mat.swing(k * PI * 0.5)), () =>
    b.plate(0, 0, deep, h, { bevel: 4, ink: GOLD, grain: BRUSHED, deep: 0.5, gloss: 0.85, ...o }),
  );
}
// shafts of light round a point
export function rays(b, x, y, far, { n = 11, turn = 0, ink = [1, 0.9, 0.7], alpha = 0.3, wide = 0.24 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + turn * (i % 2 ? 1 : -0.7) + i * i * 0.31,
      l = far * (0.7 + 0.3 * ((i * 7) % 5) * 0.25);
    b.glow(x + (Math.cos(a) * l) / 2, y + (Math.sin(a) * l) / 2, l, l * wide * (0.6 + ((i * 3) % 4) * 0.25), {
      turn: a,
      thread: 2,
      ink,
      alpha,
    });
  }
}
