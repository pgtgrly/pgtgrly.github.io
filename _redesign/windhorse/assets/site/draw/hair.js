/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Manes, tails, fur curls and silk: long tapering things that the wind bends.
import { lengths, lift, spline, swell } from '../paint/brush.js';
import { P, mix } from '../paint/pigments.js';

// a line that starts one way and winds itself up: turn is how far it bends in all (radians), tight how much of that comes at the end
export function wind(x, y, a, long, turn, { n = 16, tight = 1.6, wave = 0, phase = 0 } = {}) {
  const out = [[x, y]];
  let [u, v] = [x, y];
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const b = a + turn * k ** tight + wave * Math.sin(k * 5.2 + phase) * k;
    const d = long / n;
    u += Math.cos(b) * d;
    v += Math.sin(b) * d;
    out.push([u, v]);
  }
  return out;
}
export const sides = (line, width) => {
  const L = lengths(line);
  const all = L.at(-1) || 1;
  const a = [];
  const b = [];
  line.forEach((p, i) => {
    const q = line[Math.max(0, i - 1)];
    const r = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
    const [nx, ny] = [-(r[1] - q[1]) / l, (r[0] - q[0]) / l];
    const w = width(L[i] / all);
    a.push([p[0] + nx * w, p[1] + ny * w]);
    b.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return [a, b];
};
// one lock: full near the root, a point at the end, with hairs drawn along it
export function lock(
  B,
  line,
  fat,
  {
    root = P.cinnabar,
    tip = P.orpiment,
    edge = P.lac,
    hair = 'gold',
    line: w = 0.014,
    hairs = 3,
    open = true,
    key,
  } = {},
) {
  const width = (k) =>
    fat *
    (open
      ? 0.62 + 0.38 * Math.sin(Math.min(1, k * 2.6) * Math.PI * 0.5)
      : Math.sin(Math.min(1, k * 2.6 + 0.16) * Math.PI * 0.5)) *
    (1 - k ** 2.2) ** 0.8;
  const [a, b] = sides(line, width);
  const loop = [...a, ...b.slice(0, -1).reverse()];
  const from = line[0];
  const far = lengths(line).at(-1) || 1;
  B.flat(loop, (x, y) => mix(root, tip, Math.min(1, (Math.hypot(x - from[0], y - from[1]) / far) * 1.25)), {
    key,
  });
  B.dots(a, (k) => fat * 0.95 * (1 - k) ** 0.7, edge, 0.45, { side: -1 });
  for (let i = 1; i <= hairs; i++) {
    const f = (i / (hairs + 1)) * 2 - 1;
    const n = Math.floor(line.length * (0.94 - 0.16 * Math.abs(f) - 0.05 * (i % 2)));
    const h = line.slice(0, n).map((p, j) => [p[0] + (a[j][0] - p[0]) * f, p[1] + (a[j][1] - p[1]) * f]);
    if (h.length > 2) hair === 'gold' ? B.gold(h, swell(w * 0.6, 0.1)) : B.ink(h, swell(w * 0.6, 0.1), hair);
  }
  B.ink(a, swell(w, 0.35), edge);
  B.ink(b, swell(w, 0.35), edge);
}
// a silk scarf: a flat band that turns over as it flies, so that its lining shows
export function scarf(
  B,
  line,
  wide,
  { face = P.azurite, lining = P.straw, edge = P.indigo, line: w = 0.012, turns = 2.2, phase = 0 } = {},
) {
  const course = spline(line, { n: 6 });
  const half = (k) => wide * Math.cos(k * Math.PI * turns + phase) * (0.75 + 0.25 * (1 - k));
  const [a, b] = sides(course, half);
  // cut it where it turns over: one side of the silk, then the other
  let from = 0;
  const sign = (i) => Math.sign(half(i / (course.length - 1)));
  for (let i = 1; i < course.length; i++) {
    if (i < course.length - 1 && sign(i) === sign(from)) continue;
    const [p, q] = [a.slice(from, i + 1), b.slice(from, i + 1)];
    if (p.length > 1) {
      const front = sign(from) > 0;
      B.flat([...p, ...q.reverse()], front ? face : lining);
      q.reverse();
      B.dots(p, wide * 1.1, front ? P.indigo : P.minium, 0.5, { side: front ? -1 : 1 });
      const mid = p.map((u, j) => [u[0] * 0.82 + q[j][0] * 0.18, u[1] * 0.82 + q[j][1] * 0.18]);
      const mid2 = p.map((u, j) => [u[0] * 0.18 + q[j][0] * 0.82, u[1] * 0.18 + q[j][1] * 0.82]);
      B.gold(mid, w * 0.45);
      B.gold(mid2, w * 0.45);
      B.ink(p, w, edge);
      B.ink(q, w, edge);
    }
    from = i;
  }
}
export { lift, swell };
