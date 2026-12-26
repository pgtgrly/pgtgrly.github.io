/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How four legs go: where each joint is at any moment of one stride. Angles are in degrees from straight down, forward is positive.
const wrap = (x) => x - Math.floor(x);
// a value that goes through all its keys once a stride, smoothly
const cycle = (keys) => (t) => {
  t = wrap(t);
  const n = keys.length;
  let i = 0;
  while (i < n - 1 && keys[i + 1][0] <= t) i++;
  const at = (k) => [keys[((k % n) + n) % n][0] + Math.floor(k / n), keys[((k % n) + n) % n][1]];
  const [[ax, a], [bx, b], [cx, c], [dx, d]] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const h = cx - bx;
  const f = (t < bx ? t + 1 - bx : t - bx) / h;
  const [m, o] = [((c - a) / (cx - ax)) * h, ((d - b) / (dx - bx)) * h];
  return b + f * (m + f * (3 * (c - b) - 2 * m - o + f * (2 * (b - c) + m + o)));
};
// In both, 0 is the moment the foot comes down.
export const GALLOP = {
  fore: {
    upper: cycle([
      [0, 34],
      [0.12, 4],
      [0.25, -36],
      [0.36, -34],
      [0.5, 4],
      [0.66, 44],
      [0.82, 58],
      [0.92, 46],
    ]),
    knee: cycle([
      [0, 0],
      [0.12, 0],
      [0.24, 8],
      [0.36, 72],
      [0.5, 112],
      [0.66, 98],
      [0.82, 34],
      [0.93, 2],
    ]),
    foot: cycle([
      [0, -22],
      [0.12, -40],
      [0.23, -12],
      [0.34, 58],
      [0.5, 66],
      [0.68, 40],
      [0.84, 0],
      [0.95, -16],
    ]),
  },
  hind: {
    upper: cycle([
      [0, 50],
      [0.12, 24],
      [0.25, -14],
      [0.36, -10],
      [0.52, 30],
      [0.7, 62],
      [0.86, 66],
    ]),
    knee: cycle([
      [0, 52],
      [0.12, 54],
      [0.25, 34],
      [0.36, 78],
      [0.52, 118],
      [0.7, 98],
      [0.86, 60],
    ]),
    hock: cycle([
      [0, 38],
      [0.12, 42],
      [0.25, 14],
      [0.36, 58],
      [0.52, 98],
      [0.7, 92],
      [0.86, 52],
    ]),
    foot: cycle([
      [0, -20],
      [0.12, -36],
      [0.24, 2],
      [0.36, 58],
      [0.52, 52],
      [0.72, 20],
      [0.9, -12],
    ]),
  },
  when: [0.36, 0.5, 0, 0.13], // near front, far front, near hind, far hind
};
export const PROWL = {
  fore: {
    upper: cycle([
      [0, 26],
      [0.3, 2],
      [0.6, -28],
      [0.72, -18],
      [0.86, 20],
      [0.95, 29],
    ]),
    knee: cycle([
      [0, 6],
      [0.3, 2],
      [0.6, 10],
      [0.74, 62],
      [0.86, 40],
      [0.95, 8],
    ]),
    foot: cycle([
      [0, -46],
      [0.3, -58],
      [0.58, -20],
      [0.74, 34],
      [0.88, -14],
    ]),
  },
  hind: {
    upper: cycle([
      [0, 44],
      [0.3, 24],
      [0.6, 0],
      [0.74, 18],
      [0.88, 48],
    ]),
    knee: cycle([
      [0, 60],
      [0.3, 60],
      [0.6, 50],
      [0.74, 88],
      [0.88, 76],
    ]),
    hock: cycle([
      [0, 52],
      [0.3, 56],
      [0.6, 36],
      [0.74, 74],
      [0.88, 70],
    ]),
    foot: cycle([
      [0, -50],
      [0.3, -62],
      [0.58, -14],
      [0.74, 28],
      [0.9, -30],
    ]),
  },
  when: [0.25, 0.75, 0, 0.5],
};
const D = Math.PI / 180;
const step = ([x, y], a, l) => [x + Math.sin(a * D) * l, y - Math.cos(a * D) * l];
// the joints from the elbow or the hip down. much: how far it swings, 1 is all the way
export function joints(gait, t, from, bones, much = 1) {
  const g = (k, mid = 0) => mid + (gait[k](t) - mid) * much;
  const angles = [g('upper', gait.hock ? 28 : 6)];
  angles.push(angles[0] - g('knee', gait.hock ? 50 : 0));
  if (gait.hock) angles.push(angles[1] + g('hock', 44));
  angles.push(angles.at(-1) - gait.foot(t));
  const pts = [from];
  angles.forEach((a, i) => pts.push(step(pts[i], a, bones[i])));
  return { pts, sole: angles.at(-1) };
}
