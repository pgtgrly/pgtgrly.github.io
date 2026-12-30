/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The boxes that hold the sand: a steel beam above and below, with rivets, the chains they hang on, the cup that the iron
// falls into, and the trough on which it leaves.
import { clay } from './clay.js';
import { chain, DARK, STEEL } from './hall.js';

const CLAY = ['#a8968a', { rough: 0.95, dirt: 0.9 }],
  HOOK = ['#d8902a', { rough: 0.5, metal: 0.1, dirt: 0.75 }];

function beam(c, x0, x1, y, h, z, e, nails = 34) {
  const w = x1 - x0,
    x = (x0 + x1) / 2;
  if (w < 4) return;
  c.paint(...STEEL);
  c.at([x, y + h / 2, z - 80 * e], () => c.box(w, 7 * e, 190 * e, 1.5 * e));
  c.at([x, y - h / 2, z - 2 * e], () => c.box(w, 7 * e, 30 * e, 1.5 * e));
  c.paint(...DARK);
  c.at([x, y, z - 6 * e], () => c.box(w, h, 9 * e));
  c.paint(...STEEL);
  const n = Math.max(1, Math.round(w / (nails * e)));
  for (let i = 0; i < n; i++) c.at([x0 + ((i + 0.5) * w) / n, y, z - 1 * e], () => c.ball(3.4 * e, 3.4 * e, 2.6 * e, 7));
}

// b: the box on the page, with what lies above the sand. cup, out: where the iron comes and goes, or null
export function box(k, solid, b, { cup, out, up = 260 }) {
  const { e, wide } = k,
    c = clay(),
    h = 30 * e,
    top = -b.y - h / 2,
    low = -(b.y + b.h) + h / 2,
    [x0, x1] = [b.x - (wide ? 14 * e : 40 * e), b.x + b.w + (wide ? 14 * e : 40 * e)];
  const gap = (x, half, y) => {
    if (x == null) return beam(c, x0, x1, y, h, 12 * e, e);
    beam(c, x0, x - half, y, h, 12 * e, e);
    beam(c, x + half, x1, y, h, 12 * e, e);
  };
  gap(cup, 38 * e, top);
  gap(out, 17 * e, low);
  c.paint(...CLAY);
  if (cup != null)
    for (const s of [-1, 1])
      c.at([cup + s * 38 * e, top + 9 * e, 0], { turn: [0, 0, -s * 0.22] }, () => c.box(12 * e, h + 26 * e, 74 * e, 4 * e)); // prettier-ignore
  if (out != null)
    for (const s of [-1, 1]) c.at([out + s * 14 * e, low, 6 * e], () => c.box(8 * e, h + 4 * e, 40 * e, 3 * e));
  if (wide) {
    c.paint(...STEEL);
    for (const x of [x0 + 4 * e, x1 - 4 * e])
      c.at([x, -(b.y + b.h / 2), -40 * e], () => c.box(12 * e, b.h - h, 130 * e, 2 * e));
  }
  // what it hangs on
  for (const x of wide ? [x0 + 60 * e, x1 - 60 * e] : [13 * e, k.W - 13 * e]) {
    c.paint(...HOOK);
    c.at([x, top + h * 0.5 + 9 * e, -24 * e], () => c.box(22 * e, 22 * e, 14 * e, 4 * e));
    c.paint(...DARK);
    chain(c, x, top + h * 0.5 + up * e, top + h * 0.5 + 12 * e, -24 * e, 7.5 * e, 2.4 * e, e);
  }
  return solid.lump(c, { from: b.y - (up + 40) * e, to: b.y + b.h + 60 * e });
}

// a trough of fire clay in a steel shell, along a path
export function trough(k, c, places) {
  const { e } = k;
  for (let i = 0; i + 1 < places.length; i++) {
    const [a, b] = [places[i], places[i + 1]],
      d = [0, 1, 2].map((j) => b[j] - a[j]),
      long = Math.hypot(...d),
      yaw = Math.atan2(d[0], d[2]),
      lift = -Math.asin(d[1] / long);
    c.at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { turn: [lift, yaw, 0] }, () => {
      c.paint(...DARK);
      c.at([0, -15 * e, 0], () => c.box(52 * e, 7 * e, long + 6 * e, 2 * e));
      for (const s of [-1, 1]) c.at([s * 25 * e, -3 * e, 0], () => c.box(6 * e, 28 * e, long + 6 * e, 2 * e));
      c.paint(...CLAY);
      for (const s of [-1, 1]) c.at([s * 18 * e, -4 * e, 0], { turn: [0, 0, s * 0.35] }, () => c.box(9 * e, 22 * e, long + 2 * e, 3 * e)); // prettier-ignore
    });
  }
}
