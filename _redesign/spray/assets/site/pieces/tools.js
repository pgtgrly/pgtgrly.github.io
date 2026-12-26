/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every piece is made with: rolling, fades, bubbles, drips.
import { mix, TAU, hex } from '../spray/gl.js';

// roll a whole area: bands up and down, one beside the other, never quite straight and never quite to the edge
export function roll(
  A,
  [a, b, c, d],
  colour,
  t0,
  t1,
  { w = 118, dry = 0.35, gap = 0.93, across = false, loose = 1 } = {},
) {
  const o = A.o,
    L = across ? d - b : c - a,
    n = Math.max(1, Math.round(L / (w * gap))),
    s = L / n,
    e = (t1 - t0) / n,
    k = hex(colour);
  for (let i = 0; i < n; i++) {
    const x = (across ? b : a) + s * (i + 0.5) + (o() - 0.5) * 7 * loose,
      y0 = (across ? a : b) + (o() - 0.3) * w * 0.2 * loose,
      y1 = (across ? c : d) - (o() - 0.3) * w * 0.26 * loose,
      up = i % 2,
      p = [
        [x + (o() - 0.5) * 9 * loose, up ? y1 : y0],
        [x + (o() - 0.5) * 9 * loose, up ? y0 : y1],
      ];
    if (across) p.forEach((q) => q.reverse());
    A.ways.push({
      kind: 0,
      pts: p,
      w: s * 1.14 + 4,
      t0: t0 + e * i,
      t1: t0 + e * (i + 1),
      soft: dry * o(),
      rgb: k,
    });
  }
}
// a calm patch under the words, a little bigger than they are
export const calm = (A, r, colour, t0, t1, B, pad = B.small ? 13 : 24) =>
  A.keep.push(r) &&
  roll(A, [r[0] - pad, r[1] - pad, r[2] + pad, r[3] + pad], colour, t0, t1, {
    w: B.small ? 60 : 92,
    across: true,
    dry: 0.12,
    loose: B.small ? 0.45 : 0.8,
  });
export const grad = (x, a, b, c, d, list) => {
  const g = x.createLinearGradient(a, b, c, d);
  list.forEach(([t, k]) => g.addColorStop(t, k));
  return g;
};
export const bubbles = (x, b, o, n, top = 0.42, k = 1) => {
  for (let i = 0; i < n; i++) {
    const r = (2.5 + o() ** 3 * 24) * k,
      u = b[0] + (b[2] - b[0]) * o(),
      v = b[1] + (b[3] - b[1]) * (top + o() * (1 - top));
    x.fillStyle = `rgba(255,255,255,${0.1 + o() * 0.22})`;
    x.beginPath();
    x.arc(u, v, r, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)';
    x.beginPath();
    x.arc(u - r * 0.32, v - r * 0.34, r * 0.2, 0, TAU);
    x.fill();
  }
};
// drips hang from the lowest edges
export const drips = (A, L, n, kind, w, colour, t, long) => {
  const o = A.o,
    low = [];
  for (const g of L) {
    if (g.lines) {
      for (const l of g.lines) {
        const q = l.reduce((a, b) => (b[1] > a[1] ? b : a));
        low.push([
          [q[0] - g.thick * 0.4, q[1] + g.thick * 0.4],
          [q[0] + g.thick * 0.4, q[1] + g.thick * 0.4],
        ]);
      }
      continue;
    }
    for (const p of g.bars)
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length],
          dx = r[0] - q[0],
          dy = r[1] - q[1];
        if (Math.abs(dx) > 14 && Math.abs(dy) < Math.abs(dx) * 0.8 && dx < 0) low.push([q, r]);
      });
  }
  for (let i = 0; i < n && low.length; i++) {
    const [a, b] = low[Math.floor(o() * low.length)],
      k = 0.15 + 0.7 * o();
    A.run(
      mix(a[0], b[0], k),
      mix(a[1], b[1], k) - 3,
      long * (0.3 + o() * o() * 1.6),
      w * (0.7 + o() * 0.7),
      kind,
      t + o() * 0.4,
      colour,
    );
  }
};
export const dots = (A, x0, y0, x1, y1, n, c, r) => {
  const f = A.f,
    o = A.o;
  f.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const k = r * (0.25 + o() ** 3 * 1.6);
    f.beginPath();
    f.arc(mix(x0, x1, o()), mix(y0, y1, o()), k, 0, TAU);
    f.fill();
  }
};
