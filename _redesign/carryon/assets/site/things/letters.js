/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters cut out of a sheet: this design's own typeface is traced into outlines, so that a title on a spine or a letter on a tile has a real thickness.
import { font } from '../faces.js';

const EM = 96, // how finely a letter is looked at
  W = 176,
  X0 = 24,
  Y0 = 116;
const kept = new Map();
let ink = null;

// which sides of a square the outline goes through, for each way its four corners can be in or out: 0 top, 1 right, 2 bottom, 3 left
const WAYS = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[1, 0]],
  [
    [3, 2],
    [1, 0],
  ],
  [[2, 0]],
  [[3, 0]],
  [[0, 3]],
  [[0, 2]],
  [
    [0, 3],
    [2, 1],
  ],
  [[0, 1]],
  [[1, 3]],
  [[1, 2]],
  [[2, 3]],
];

// the fewest corners that stay within `slack` of the line
function plain(line, slack) {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line.at(-1)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0,
    at = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i],
      d = l
        ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l
        : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > far) [far, at] = [d, i];
  }
  return far <= slack
    ? [a, b]
    : [...plain(line.slice(0, at + 1), slack).slice(0, -1), ...plain(line.slice(at), slack)];
}

function glyph(letter, weight) {
  const key = weight + letter;
  if (kept.has(key)) return kept.get(key);
  ink ||= Object.assign(document.createElement('canvas'), { width: W, height: W }).getContext('2d', {
    willReadFrequently: true,
  });
  ink.clearRect(0, 0, W, W);
  ink.font = font(EM, weight);
  ink.fillText(letter, X0, Y0);
  const px = ink.getImageData(0, 0, W, W).data,
    v = (x, y) => px[(y * W + x) * 4 + 3] - 127.5,
    next = new Map();
  for (let y = 0; y < W - 1; y++)
    for (let x = 0; x < W - 1; x++) {
      const c = [v(x, y), v(x + 1, y), v(x + 1, y + 1), v(x, y + 1)],
        kind = (c[0] > 0) * 8 + (c[1] > 0) * 4 + (c[2] > 0) * 2 + (c[3] > 0);
      if (!kind || kind === 15) continue;
      const cut = (a, b) => a / (a - b),
        side = [
          () => [`h${x},${y}`, x + cut(c[0], c[1]), y],
          () => [`v${x + 1},${y}`, x + 1, y + cut(c[1], c[2])],
          () => [`h${x},${y + 1}`, x + cut(c[3], c[2]), y + 1],
          () => [`v${x},${y}`, x, y + cut(c[0], c[3])],
        ];
      for (const [a, b] of WAYS[kind]) {
        const p = side[a]();
        next.set(p[0], [side[b]()[0], [(p[1] - X0) / EM, (Y0 - p[2]) / EM]]);
      }
    }
  const loops = [];
  while (next.size) {
    const loop = [];
    let k = next.keys().next().value;
    while (next.has(k)) {
      const [to, p] = next.get(k);
      next.delete(k);
      loop.push(p);
      k = to;
    }
    const half = loop.length >> 1,
      line = [
        ...plain(loop.slice(0, half + 1), 0.005).slice(0, -1),
        ...plain([...loop.slice(half), loop[0]], 0.005).slice(0, -1),
      ];
    if (line.length > 2) loops.push(line);
  }
  const area = (r) =>
      r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * a[1], 0) / 2,
    all = loops.map((r) => ({ r, a: area(r) })).sort((p, q) => Math.abs(q.a) - Math.abs(p.a)),
    sign = Math.sign(all[0]?.a || 1),
    inside = ([x, y], r) =>
      r.reduce((odd, a, i) => {
        const b = r[(i + 1) % r.length];
        return a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd;
      }, false),
    shapes = all
      .filter((q) => q.a * sign > 0)
      .map((q) => ({
        line: q.r,
        holes: all.filter((h) => h.a * sign < 0 && inside(h.r[0], q.r)).map((h) => h.r),
      }));
  const it = { shapes, wide: ink.measureText(letter).width / EM };
  kept.set(key, it);
  return it;
}

// writes `text` round the middle of the place it is put, `size` high and never wider than `most`. Returns how wide it is
export function spell(f, mat, text, size, low, high, { most = Infinity, weight = 800, holds = false } = {}) {
  const all = [...text].map((c) => glyph(c, weight)),
    wide = all.reduce((s, g) => s + g.wide, 0) * size,
    k = Math.min(1, most / wide);
  let x = (-wide * k) / 2;
  for (const g of all) {
    for (const { line, holes } of g.shapes) {
      const put = (r) =>
        r.map(([a, b]) => [x + a * size * k, (b - 0.35) * size * (holds ? 1 : Math.max(k, 0.8))]);
      f.plate(mat, put(line), low, high, holes.map(put));
    }
    x += g.wide * size * k;
  }
  return wide * k;
}
