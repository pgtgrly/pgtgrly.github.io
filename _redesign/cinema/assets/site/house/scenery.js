/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the film was made with. The rails get smaller and climb, so that a stage of fourteen metres looks like a mile. The city
// is painted on boards with laths behind them, the moon hangs on a string, and at the end of it all is a painted sky.
//
// Seen from the seat at the back of the hall it is one picture. That is why `near(d)` is asked: where does something stand, and
// how big is it, that should look as if it was d metres behind the cloth?
import { BOARDING, DULL, STEEL } from './stuff.js';
import { CITY, MOON, NEAR, SKY } from './layers.js';
import { chain, luck, mix, move, scale } from './sums.js';

export const DEEP = 15;
export function lens(r, eye) {
  const far = 46;
  return (d) => {
    const z = d <= 0 ? -d : (-DEEP * d) / (d + far * 0.42),
      k = d <= 0 ? 1 : (eye[2] - z) / (eye[2] + d);
    return { z, k, y: (h = 0) => eye[1] + (r.low + h - eye[1]) * k, x: (x) => x * k };
  };
}
const paint = (tile, c = [1, 1, 1]) => ({ c, tile, cut: 1, gloss: 0.12, soft: 0.2 }),
  LATH = { c: [0.84, 0.62, 0.38], gloss: 0.2 };

// a painted board, with its thickness and what holds it up. [s0, t0, s1, t1]: which part of the picture
function flat(b, x, y, z, w, h, tile, part, { back = true, c } = {}) {
  const p = (dz) => [[x - w / 2, y, z + dz], [x + w / 2, y, z + dz], [x + w / 2, y + h, z + dz], [x - w / 2, y + h, z + dz]]; // prettier-ignore
  b.card(p(0), paint(tile, c), part);
  if (!back) return;
  // the same shape behind it, in the colour of the wood
  b.card(p(-0.06), { ...paint(tile, [0.5, 0.36, 0.24]) }, part);
  for (const s of [-0.32, 0.32]) {
    b.box(x + s * w, y + h * 0.36, z - 0.12, 0.09, h * 0.72, 0.06, LATH, 0.01);
    b.rod([x + s * w, y + h * 0.55, z - 0.14], [x + s * w, y + 0.02, z - 0.95], 0.035, LATH, { seg: 5 });
    b.ball(
      x + s * w,
      y + 0.1,
      z - 0.9,
      0.17,
      { c: [0.52, 0.42, 0.3], soft: 0.5 },
      { ry: 0.11, seg: 8, rows: 5 },
    );
  }
}

export function scenery(b, r, near, upright) {
  const w = r.a * 2 + (upright ? 7 : 5);
  // the sky goes up on a roller, and is much wider than it has to be
  b.card([[-w, -1, -DEEP - 1.5], [w, -1, -DEEP - 1.5], [w, 17.5, -DEEP - 1.5], [-w, 17.5, -DEEP - 1.5]], { c: [1, 1, 1], tile: SKY, soft: 0.2, gloss: 0.1 }, upright ? [0, 0.02, 1, 0.99] : [0, 0.02, 1.4, 0.99]); // prettier-ignore
  b.skin(8, 4, (s, t) => [(s - 0.5) * 2 * w, r.low - 0.02 + (mix(0, near(500).y(0) - r.low, t * t) ), -t * (DEEP + 1.4)], { ...BOARDING, c: [0.52, 0.36, 0.28] }, { us: 5, vs: 4 }); // prettier-ignore
  // far houses, then near ones, and the way between them left open for the rails
  const base = near(300).y(0);
  for (let i = -2; i <= 2; i++)
    flat(b, i * 7.6 + 1.2, base - 0.7, -DEEP + 0.4 - 0.1 * Math.abs(i), 7.7, 5.6, CITY, [0, 0, 1, 1], {
      back: false,
    });
  for (const s of [-1, 1]) {
    flat(
      b,
      s * (r.a * 0.5 + 3.6),
      near(60).y(0) - 0.75,
      -DEEP * 0.68,
      5.6,
      6.4,
      NEAR,
      s > 0 ? [0, 0, 0.92, 1] : [1.95, 0, 1.03, 1],
    );
    flat(
      b,
      s * (r.a * 0.5 + 6.2),
      near(24).y(0) - 0.7,
      -DEEP * 0.42,
      5.8,
      7.0,
      NEAR,
      s > 0 ? [0.4, 0, 1.3, 1] : [0.9, 0, 0, 1],
    );
  }
  // sleepers and rails
  for (let d = 0.4; d < 330; d += 0.72 + d * 0.012) {
    const q = near(d);
    b.box(
      0.04 * (luck(d) - 0.5),
      q.y(0.06),
      q.z,
      3.1 * q.k,
      0.12 * q.k,
      0.26 * q.k,
      { ...BOARDING, c: [0.42, 0.26, 0.2], tile: 0 },
      0.02 * q.k,
    );
  }
  for (const s of [-1, 1]) {
    const points = [];
    for (let d = 0; d < 700; d = d * 1.22 + 0.7) points.push(near(d));
    b.skin(2, points.length - 1, (u, t) => { const q = points[Math.round(t * (points.length - 1))]; return [q.x(s * 0.95 * 1.36 + (u - 0.5) * 0.13), q.y(0.24 + 0.0 * u), q.z]; }, { ...STEEL, gloss: 0.9 }, { flip: true }); // prettier-ignore
    // poles with wires, smaller and smaller
    let last = null;
    for (const d of [7, 17, 32, 56, 95, 160]) {
      const q = near(d),
        x = q.x(s * 5.2),
        top = [x, q.y(7.4), q.z];
      b.rod(
        [x, q.y(0), q.z],
        top,
        0.1 * q.k,
        { ...BOARDING, tile: 0, c: [0.34, 0.2, 0.2] },
        { seg: 6, r2: 0.07 * q.k },
      );
      b.box(x, q.y(7.0), q.z, 1.5 * q.k, 0.11 * q.k, 0.1 * q.k, {
        ...BOARDING,
        tile: 0,
        c: [0.34, 0.2, 0.2],
      });
      for (const e of [-0.6, 0.6])
        b.ball(
          x + e * q.k,
          q.y(7.16),
          q.z,
          0.09 * q.k,
          { c: [0.7, 0.9, 0.86], gloss: 0.8 },
          { seg: 6, rows: 4 },
        );
      if (last)
        for (const e of [-0.6, 0.6])
          b.tube(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [mix(last.x + e * last.k, x + e * q.k, t), mix(last.y, q.y(7.16), t) - 0.7 * q.k * 4 * t * (1 - t), mix(last.z, q.z, t)]; }), 0.02 * q.k, DULL, { seg: 3 }); // prettier-ignore
      last = { x, y: q.y(7.16), z: q.z, k: q.k };
    }
  }
}
// the moon and the clouds are moved, so they are pieces of their own: 1 metre, hanging from their upper edge
export function hanging(b, which) {
  const part = [[0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1], [0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5]][which]; // prettier-ignore
  const p = (z) => [
    [-0.5, -1, z],
    [0.5, -1, z],
    [0.5, 0, z],
    [-0.5, 0, z],
  ];
  b.card(p(0), paint(MOON), part);
  b.card(p(-0.03), paint(MOON, [0.5, 0.36, 0.24]), part);
  for (const x of [-0.18, 0.18])
    b.rod([x, -0.08, -0.015], [x * 0.7, 9, -0.015], 0.004, DULL, { seg: 3, caps: false });
}
export const placed = (q, x, y, size) => chain(move(x, y, q), scale(size));
