/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters as sand draws them: one line of the same width everywhere, bent a little like the waist of a violin, with a round
// eye at each loose end like that of an f-hole. A letter is a list of curves in a box one high. No font: this is the way a
// grain has to go, and how far along it is.
import { hypot, random, min, max, mix, sin, cos, TAU } from './paintbox.js';

const STEM = 'M.12 1C.17 .68 .17 .32 .12 0',
  BOWL = 'M.12 .03C.48 -.06 .76 .06 .75 .29C.74 .53 .44 .61 .15 .56';
// width, curves, and where the eyes are
const LETTERS = {
  A: [0.9, 'M0 1C.16 .8 .34 .32 .45 0C.56 .32 .74 .8 .9 1M.17 .66C.34 .57 .55 .74 .73 .63'],
  B: [0.78, STEM + 'M.12 .02C.42 -.04 .66 .04 .65 .24C.64 .42 .42 .48 .16 .47C.5 .45 .77 .5 .77 .73C.77 .97 .44 1.04 .12 .98'],
  C: [0.8, 'M.78 .2C.66 .02 .5 -.01 .42 0C.14 .03 0 .26 .01 .52C.02 .82 .2 1 .44 1C.6 1 .72 .93 .8 .8', [0.76, 0.2]],
  D: [0.86, STEM + 'M.12 .02C.5 -.04 .86 .1 .86 .5C.86 .9 .5 1.04 .12 .98'],
  E: [0.7, STEM + 'M.12 .02C.3 .05 .5 .04 .66 .01M.16 .49C.3 .46 .44 .5 .56 .47M.12 .98C.3 .95 .5 .96 .7 .99'],
  F: [0.68, STEM + 'M.12 .02C.3 .05 .5 .04 .66 .01M.16 .49C.3 .46 .44 .5 .56 .47'],
  G: [0.86, 'M.8 .19C.68 .02 .52 -.01 .43 0C.14 .03 0 .26 .01 .52C.02 .82 .2 1 .45 1C.68 1 .84 .86 .84 .57C.74 .6 .62 .59 .5 .56', [0.78, 0.19]],
  H: [0.88, STEM + 'M.78 1C.73 .68 .73 .32 .78 0M.16 .5C.34 .44 .54 .56 .74 .5'],
  I: [0.24, STEM],
  J: [0.6, 'M.48 0C.44 .3 .5 .62 .46 .8C.42 1 .18 1.05 .04 .88', [0.06, 0.88]],
  K: [0.82, STEM + 'M.76 0C.62 .22 .4 .42 .16 .52C.4 .56 .56 .96 .82 .97'],
  L: [0.66, STEM + 'M.12 .98C.3 .95 .48 .96 .66 .99'],
  M: [1.06, 'M.04 1C.13 .68 .16 .32 .16 0C.24 .3 .42 .62 .54 .76C.66 .62 .84 .3 .92 0C.92 .32 .95 .68 1.04 1'],
  N: [0.88, STEM + 'M.12 0C.32 .34 .56 .7 .78 1C.73 .68 .73 .32 .78 0'],
  O: [0.94, 'M.47 0C.16 0 0 .24 0 .5C0 .76 .16 1 .47 1C.78 1 .94 .76 .94 .5C.94 .24 .78 0 .47 0'],
  P: [0.76, STEM + BOWL],
  Q: [0.94, 'M.47 0C.16 0 0 .24 0 .5C0 .76 .16 1 .47 1C.78 1 .94 .76 .94 .5C.94 .24 .78 0 .47 0M.5 .72C.66 .74 .78 .98 1 .99', [0.5, 0.72]],
  R: [0.88, STEM + BOWL + 'M.4 .57C.58 .62 .58 .98 .88 .96', [0.86, 0.96]],
  S: [0.7, 'M.64 .17C.54 0 .32 -.04 .18 .06C.02 .18 .08 .38 .3 .46C.54 .55 .72 .64 .68 .82C.63 1.02 .26 1.08 .06 .84', [0.62, 0.17], [0.08, 0.84]],
  T: [0.78, 'M0 .02C.24 .06 .54 .06 .78 .02M.39 .04C.43 .34 .43 .68 .39 1'],
  U: [0.86, 'M.1 0C.14 .3 .06 .6 .12 .8C.2 1.06 .66 1.06 .74 .8C.8 .6 .72 .3 .76 0'],
  V: [0.86, 'M0 0C.16 .24 .33 .7 .43 1C.53 .7 .7 .24 .86 0'],
  W: [1.24, 'M0 0C.12 .3 .24 .7 .32 1C.42 .72 .54 .4 .62 .24C.7 .4 .82 .72 .92 1C1 .7 1.12 .3 1.24 0'],
  X: [0.84, 'M.02 0C.28 .3 .56 .7 .84 1M.82 0C.56 .3 .28 .7 0 1'],
  Y: [0.8, 'M0 0C.14 .2 .28 .44 .4 .54C.52 .44 .66 .2 .8 0M.4 .54C.43 .7 .43 .86 .4 1'],
  Z: [0.76, 'M.04 .02C.26 .05 .5 .05 .74 .02C.5 .3 .24 .7 .02 .98C.26 .95 .52 .95 .76 .98'],
}; // prettier-ignore
const GAP = 0.17, // between two letters
  STEP = 0.02; // of a letter's height, between two points of a curve

function curves(path) {
  const out = [];
  let at = null,
    line = null;
  for (const [, what, list] of path.matchAll(/([MC])([^MC]*)/g)) {
    const n = list
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (what === 'M') out.push((line = [(at = n)]));
    else {
      const [a, b, c, d, x, y] = n,
        long = hypot(x - at[0], y - at[1]) * 1.2,
        many = max(4, Math.ceil(long / STEP));
      for (let i = 1; i <= many; i++) {
        const t = i / many,
          s = 1 - t;
        line.push([
          s * s * s * at[0] + 3 * s * s * t * a + 3 * s * t * t * c + t * t * t * x,
          s * s * s * at[1] + 3 * s * s * t * b + 3 * s * t * t * d + t * t * t * y,
        ]);
      }
      at = [x, y];
    }
  }
  return out;
}

// The rows of a name, each as wide as the box: { lines: [[x, y], …][], eyes: [x, y][], cap }. A box is { x, y, w, h } per row
export function lettered(rows, boxes) {
  const lines = [],
    eyes = [];
  rows.forEach((row, r) => {
    const all = [...row].map((c) => LETTERS[c]).filter(Boolean);
    if (!all.length) return;
    const { x, y, w, h } = boxes[r],
      long = all.reduce((sum, [wide]) => sum + wide, 0) + GAP * (all.length - 1),
      k = min(w / long, h * 1.25);
    let from = x + (w - long * k) / 2;
    for (const [wide, path, ...ends] of all) {
      const put = ([a, b]) => [from + a * k, y + b * h];
      for (const line of curves(path)) lines.push(line.map(put));
      eyes.push(...ends.map(put));
      from += (wide + GAP) * k;
    }
  });
  return { lines, eyes };
}

// n places on those lines, as even as sand that ran together there: thick in the middle and thinner at the edge
export function strewn({ lines, eyes }, n, thick, seed = 1787) {
  const dice = random(seed),
    out = [];
  const lengths = lines.map((line) => {
    let s = 0;
    return line.map((p, i) => (i ? (s += hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])) : 0));
  });
  const eye = thick * 3.2, // so much line is one eye worth
    total = lengths.reduce((s, l) => s + l.at(-1), 0) + eyes.length * eye,
    each = total / n;
  let rest = 0;
  const off = () => (dice() + dice() - 1) * 0.5 * mix(0.8, 1.2, dice());
  lines.forEach((line, k) => {
    const l = lengths[k];
    let i = 1;
    for (; rest < l.at(-1); rest += each) {
      while (i < l.length - 1 && l[i] < rest) i++;
      const t = (rest - l[i - 1]) / (l[i] - l[i - 1] || 1),
        a = line[i - 1],
        b = line[i],
        d = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        o = off() * thick;
      out.push([
        mix(a[0], b[0], t) - ((b[1] - a[1]) / d) * o + (dice() - 0.5) * each,
        mix(a[1], b[1], t) + ((b[0] - a[0]) / d) * o,
      ]);
    }
    rest -= l.at(-1);
  });
  for (const [x, y] of eyes)
    for (let i = eye / each; i > 0 && out.length < n; i--) {
      const r = Math.sqrt(dice()) * thick * 0.95,
        a = dice() * TAU;
      out.push([x + r * cos(a), y + r * sin(a)]);
    }
  while (out.length < n) out.push([...out[Math.floor(dice() * out.length)]]);
  return out.slice(0, n);
}
