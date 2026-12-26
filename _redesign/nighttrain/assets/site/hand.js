/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Handwriting: the paths a finger takes over the glass, and the ribbons they leave. Nothing here draws.
import { rng } from './kit/shape.js';
import { CAPITALS } from './capitals.js';
import { DIGITS } from './digits.js';

// Capitals and figures as a finger makes them: how wide each is, then its strokes, a few points each, one unit high.
const LETTERS = { ...CAPITALS, ...DIGITS };
/* a letter with an accent loses it; a sign nobody taught the finger is left out */
const known = (text) => [...text.normalize('NFD').toUpperCase()].filter((ch) => LETTERS[ch]);

const curve = (p, t) => {
  const last = p.length - 1;
  const i = Math.min(last - 1, Math.floor(t * last));
  const f = t * last - i;
  const at = (k) => p[Math.max(0, Math.min(last, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return [0, 1].map(
    (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
  );
};

/* The strokes of some lines of capitals. at: middle of the first line's left edge; high: the height of a capital; wide: how wide the letters run. In metres. */
export function lines(rows, { at, high, wide = 1, gap = 0.27, lead = 1.32, seed = 4 }) {
  const r = rng(seed);
  const wobble = (k) => (r() - 0.5) * k;
  const strokes = [];
  rows.forEach(({ text, x = 0 }, row) => {
    let pen = x;
    for (const ch of known(text)) {
      const [w, ...paths] = LETTERS[ch];
      const size = high * (1 + wobble(0.07));
      const [lean, dx, dy] = [wobble(0.07), wobble(0.05), wobble(0.07)];
      for (const path of paths) {
        const end = [wobble(0.05), wobble(0.05)];
        const pts = [];
        const n = path.length * 12;
        for (let i = 0; i <= n; i++) {
          const [px, py] = curve(path, i / n);
          const k = i / n;
          const X = px + end[0] * k + 0.006 * Math.sin(k * 9 + seed + pen * 7);
          const Y = py + end[1] * k;
          pts.push([
            at[0] + (pen + dx + (X + lean * Y) * wide) * high,
            at[1] - row * lead * high + (Y + dy) * size,
          ]);
        }
        strokes.push(pts);
      }
      pen += w * wide + gap * (0.6 + 0.4 * wide);
    }
  });
  return strokes;
}
export const width = (text, wide = 1, gap = 0.27) =>
  known(text).reduce((s, ch) => s + LETTERS[ch][0] * wide + gap * (0.6 + 0.4 * wide), 0) -
  gap * (0.6 + 0.4 * wide);

/* A stroke as a flat ribbon, wider than the finger so that the water it pushes aside has room.
   Each corner: x, y, along (metres), across (1 is the finger's edge), length of the stroke, seed. */
const REACH = 1.5;
export function ribbon(points, radius, seed) {
  const P = [points[0]];
  for (const p of points) if (Math.hypot(p[0] - P.at(-1)[0], p[1] - P.at(-1)[1]) > radius * 0.18) P.push(p);
  if (P.length < 2) P.push([P[0][0] + radius * 0.02, P[0][1]]);
  const over = radius * REACH;
  const dir = P.map((_, i) => {
    const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const long = [0];
  for (let i = 1; i < P.length; i++)
    long.push(long[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = long.at(-1);
  const spine = [
    [P[0][0] - dir[0][0] * over, P[0][1] - dir[0][1] * over, -over, dir[0]],
    ...P.map((p, i) => [...p, long[i], dir[i]]),
    [P.at(-1)[0] + dir.at(-1)[0] * over, P.at(-1)[1] + dir.at(-1)[1] * over, total + over, dir.at(-1)],
  ];
  const out = [];
  const corner = ([x, y, u, d], s) =>
    out.push(x - d[1] * over * s, y + d[0] * over * s, u, REACH * s, total, seed);
  for (let i = 1; i < spine.length; i++) {
    const [a, b] = [spine[i - 1], spine[i]];
    (corner(a, -1), corner(a, 1), corner(b, -1));
    (corner(b, -1), corner(a, 1), corner(b, 1));
  }
  return out;
}
