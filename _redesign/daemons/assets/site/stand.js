/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Where the signs hang, and how large they are: as tall as their words. A sign is given as rows and columns of the picture you see
   when you stand at its stop; this file turns that into places in the level. */
import { at, TWO } from './ground.js';
import { wall, board, clock } from './signs.js';
const { max, min, abs, sin, cos, PI, ceil, floor } = Math,
  EYE = 50;
/* w: how wide in the level. fill: how much of the picture's width it takes. c0: where across the hall you stand. look: the row of the
   horizon. top: the row of its upper edge. Both are shares of the picture's height. In a tall window everything has other numbers */
const WIDE = {
  job: { c: -104, w: 176, c0: -4, fill: 0.6, look: 0.5, top: 0.055, tex: ['wood', 'moss'] },
  talks: { c: -100, w: 200, c0: 0, fill: 0.6, look: 0.8, top: 0.035, tex: ['gold', 'violet'] },
  writing: { c: -52, w: 104, c0: 0, fill: 0.29, look: 0.47, top: 0.1, tex: ['steel', 'toxic', 5] },
  studio: { c: -150, w: 160, c0: -4, fill: 0.52, look: 0.74, top: 0.035, tex: ['fire', 'cobalt'] },
};
const TALL = {
  job: { c: -60, w: 120, c0: 0, fill: 0.92, look: 0.5, top: 0.05, tex: WIDE.job.tex },
  talks: { c: -60, w: 120, c0: 0, fill: 0.94, look: 0.87, top: 0.03, tex: WIDE.talks.tex },
  writing: { c: -58, w: 116, c0: 0, fill: 0.95, look: 0.76, top: 0.02, tex: WIDE.writing.tex },
  studio: { c: -110, w: 120, c0: -50, fill: 0.95, look: 0.86, top: 0.385, tex: ['fire', 'cobalt', 5] },
};
export const hang = (signs, tall, low) => {
  for (const k in WIDE) Object.assign(signs[k], (tall ? TALL : WIDE)[k]);
  if (low && !tall) Object.assign(signs.studio, { fill: 0.6, c0: -24, tex: ['fire', 'cobalt', 4] });
};
/* after the walk is known: heights from the words. measure(name, width, most, cell) gives a height in rows, for a width in columns */
export function fit(signs, { W, VH, F, tall, low, cells, measure, keep }) {
  const out = [];
  const put = (sign, cell, x1, y1, x2, y2, z, h, w, tex) => {
    const b = { sign, cell, x1, y1, x2, y2, z, tall: h, img: board(ceil(w), ceil(h), ...tex) };
    out.push(b);
    return b;
  };
  for (const [k, g] of Object.entries(signs)) {
    if (!g.S || k === 'writing') continue;
    const q = F / g.d;
    g.hz = VH * g.look;
    // in a tall window the studio's sign stands on the bar, and what is above it gets the rest
    const up = tall && k === 'studio';
    g.h =
      measure(
        k,
        g.w * q,
        up ? VH * (low ? 0.76 : 0.66) : VH * (1 - g.top) - 6,
        null,
        ((g.tex[2] || 7) + 2) * q,
      ) / q;
    if (up) g.top = max(0.2, min(0.42, 1 - (g.h * q + 4) / VH));
    g.z = g.eye + (g.hz - VH * g.top) / q - g.h;
    g.foot = VH * g.top + g.h * q;
    g.F = F;
    put(k, null, ...g.S.P(g.a, g.c), ...g.S.P(g.a, g.c + g.w), g.z, g.h, g.w, g.tex);
  }
  // writing: a screen for every post, newest first, and one for all of them. As many as look right: no row is left with a gap
  const g = signs.writing,
    q = F / g.d,
    [ex, ey] = g.S.P(g.a - g.d, g.c0),
    gap = tall ? 2.5 : 7,
    // down to the floor and no further
    room = tall ? (VH * 0.95) / q : min((VH * 0.76) / q, (VH * (g.look - g.top)) / q + EYE / 1.15 - 4),
    ids = (n) => [...Array(n - 1).keys(), cells - 1];
  g.hz = VH * g.look;
  g.F = F;
  g.lift = [];
  let n = tall ? min(cells, 9) : cells < 6 ? cells : min(9, floor(cells / 3) * 3),
    rows;
  for (; ; n = tall ? n - 1 : n > 6 ? 6 : 3) {
    const cols = tall ? 1 : n < 3 ? n : n === 4 ? 2 : 3,
      all = ids(n);
    rows = [];
    for (let r = 0; r < n; r += cols) {
      const row = all
        .slice(r, r + cols)
        .map((i) => ({ i, h: measure('writing', g.w * q, VH, i, 7 * q) / q }));
      rows.push({ row, h: max(...row.map((c) => c.h)) });
    }
    if (n <= 2 || (!tall && n <= 3) || rows.reduce((s, r) => s + r.h + gap, 0) <= room) break;
  }
  keep(new Set(ids(n)));
  let z = g.eye + (g.hz - VH * g.top) / q;
  rows.forEach(({ row, h }, r) => {
    row.forEach(({ i }, j) => {
      const p = tall ? 0 : (j - (row.length - 1) / 2) * 0.48,
        far = g.d * (tall ? 1 : 1.1 + abs(p) * 0.15),
        face = g.S.a + PI / 2 + (tall ? (r % 2 ? 0.07 : -0.07) : p * 1.35),
        x = ex + cos(g.S.a + p) * far,
        y = ey + sin(g.S.a + p) * far,
        u = (cos(face) * g.w) / 2,
        v = (sin(face) * g.w) / 2;
      g.lift.push(put('writing', i, x - u, y - v, x + u, y + v, z - h, h, g.w, g.tex));
    });
    z -= h + gap;
  });
  for (const b of g.lift) b.z0 = b.z;
  g.h = 1;
  return out;
}
/* what else is only a picture on a wall: the clock, which is right, and the door out */
export function marks() {
  const G = at(0, 1),
    put = ([[x1, y1], [x2, y2]], z, img, tall, lit) => ({ x1, y1, x2, y2, z, img, tall, lit });
  return [
    put(
      G([
        [42, 1.2],
        [134, 1.2],
      ]),
      -14,
      clock(160),
      92 * TWO,
      true,
    ),
    put(
      G([
        [658.8, 46],
        [658.8, 130],
      ]),
      -96,
      wall('door'),
      128,
    ),
  ];
}
/* a place in front of you at a stop: t ahead, at this column and row of the picture */
export const spot = (g, W, t, col, row) => ({
  a: g.a - g.d + t,
  c: g.c0 + ((col - W / 2) * t) / g.F,
  z: g.eye + ((g.hz - row) * t) / g.F,
  one: t / g.F,
});
/* four corners on the glass → the CSS that lays a flat sheet over them */
export function sheet(w, h, [a, b, c, d]) {
  // a: top left, b: top right, c: bottom right, d: bottom left
  const dx1 = b[0] - c[0],
    dx2 = d[0] - c[0],
    dx3 = a[0] - b[0] + c[0] - d[0],
    dy1 = b[1] - c[1],
    dy2 = d[1] - c[1],
    dy3 = a[1] - b[1] + c[1] - d[1],
    q = dx1 * dy2 - dx2 * dy1,
    g = (dx3 * dy2 - dx2 * dy3) / q,
    H = (dx1 * dy3 - dx3 * dy1) / q,
    m = [
      (b[0] - a[0] + g * b[0]) / w,
      (b[1] - a[1] + g * b[1]) / w,
      0,
      g / w,
      (d[0] - a[0] + H * d[0]) / h,
      (d[1] - a[1] + H * d[1]) / h,
      0,
      H / h,
      0,
      0,
      1,
      0,
      a[0],
      a[1],
      0,
      1,
    ];
  return `matrix3d(${m.map((v) => +v.toFixed(7)).join(',')})`;
}
