/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters that one long body can lie down in: a line as a brush would go, with as few new starts as possible, in a box one
// high. At the top of the page petals drift together along these lines. At the bottom a dragon does.
import { hypot, random, min, max, mix, sin, PI } from './paintbox.js';

// how wide, and the way
const LETTERS = {
  A: [0.92, 'M0 1C.17 .8 .35 .34 .46 0C.57 .34 .75 .8 .92 1M.75 .68C.6 .57 .36 .76 .16 .65'],
  B: [0.78, 'M.1 1C.16 .68 .16 .32 .1 .02C.42 -.06 .68 .04 .66 .24C.64 .44 .4 .48 .2 .48C.5 .46 .78 .52 .78 .74C.78 .98 .42 1.04 .12 .98'],
  C: [0.8, 'M.78 .2C.66 .02 .5 -.01 .42 0C.14 .03 0 .26 .01 .52C.02 .82 .2 1 .44 1C.6 1 .72 .93 .8 .8'],
  D: [0.86, 'M.1 1C.16 .68 .16 .32 .1 .02C.5 -.06 .86 .1 .86 .5C.86 .9 .5 1.04 .12 .98'],
  E: [0.7, 'M.66 .02C.4 .06 .2 .04 .12 .02C.17 .32 .17 .68 .12 .98C.3 .95 .5 .96 .7 .98M.16 .49C.3 .46 .44 .5 .56 .47'],
  F: [0.68, 'M.66 .02C.4 .06 .2 .04 .12 .02C.17 .32 .17 .68 .12 1M.16 .49C.3 .46 .44 .5 .56 .47'],
  G: [0.88, 'M.82 .21C.7 .02 .54 -.01 .44 0C.14 .03 0 .28 .01 .53C.02 .83 .2 1 .46 1C.7 1 .86 .87 .86 .6C.76 .57 .64 .58 .5 .61'],
  H: [0.88, 'M.12 0C.17 .32 .17 .68 .12 1M.78 1C.73 .68 .73 .32 .78 0M.16 .5C.34 .44 .54 .56 .74 .5'],
  I: [0.24, 'M.12 0C.17 .32 .17 .68 .12 1'],
  J: [0.6, 'M.48 0C.44 .3 .5 .62 .46 .8C.42 1 .18 1.05 .04 .84'],
  K: [0.82, 'M.12 1C.17 .68 .17 .32 .12 0M.76 0C.62 .22 .4 .42 .16 .52C.4 .56 .56 .96 .82 .97'],
  L: [0.66, 'M.12 0C.17 .32 .17 .68 .12 .98C.3 .95 .48 .96 .66 .97'],
  M: [1.06, 'M.04 1C.13 .68 .16 .32 .16 0C.24 .3 .42 .62 .54 .76C.66 .62 .84 .3 .92 0C.92 .32 .95 .68 1.04 1'],
  N: [0.9, 'M.1 1C.15 .68 .15 .32 .1 0C.32 .3 .58 .7 .8 1C.75 .68 .75 .32 .8 0'],
  O: [0.94, 'M.47 0C.16 0 0 .24 0 .5C0 .76 .16 1 .47 1C.78 1 .94 .76 .94 .5C.94 .24 .78 0 .5 0'],
  P: [0.8, 'M.1 1C.16 .7 .16 .32 .1 .03C.42 -.07 .8 .03 .79 .3C.78 .56 .46 .62 .2 .57'],
  Q: [0.94, 'M.47 0C.16 0 0 .24 0 .5C0 .76 .16 1 .47 1C.78 1 .94 .76 .94 .5C.94 .24 .78 0 .5 0M.5 .72C.66 .74 .78 .98 1 .99'],
  R: [0.9, 'M.1 1C.16 .7 .16 .32 .1 .03C.42 -.07 .78 .02 .77 .28C.76 .5 .5 .57 .3 .55C.2 .55 .34 .6 .44 .68C.6 .8 .72 .97 .9 1'],
  S: [0.7, 'M.64 .17C.54 0 .32 -.04 .18 .06C.02 .18 .08 .38 .3 .46C.54 .55 .72 .64 .68 .82C.63 1.02 .26 1.08 .06 .84'],
  T: [0.78, 'M0 .02C.24 .06 .54 .06 .78 .02M.39 .04C.43 .34 .43 .68 .39 1'],
  U: [0.86, 'M.1 0C.14 .3 .06 .6 .12 .8C.2 1.06 .66 1.06 .74 .8C.8 .6 .72 .3 .76 0'],
  V: [0.86, 'M0 0C.17 .24 .34 .7 .43 1C.52 .7 .69 .24 .86 0'],
  W: [1.24, 'M0 0C.12 .3 .24 .7 .32 1C.42 .72 .54 .4 .62 .24C.7 .4 .82 .72 .92 1C1 .7 1.12 .3 1.24 0'],
  X: [0.84, 'M.02 0C.28 .3 .56 .7 .84 1M.82 0C.56 .3 .28 .7 0 1'],
  Y: [0.8, 'M0 0C.14 .2 .28 .44 .4 .54C.52 .44 .66 .2 .8 0M.4 .54C.43 .7 .43 .86 .4 1'],
  Z: [0.76, 'M.04 .02C.26 .05 .5 .05 .74 .02C.5 .3 .24 .7 .02 .98C.26 .95 .52 .95 .76 .98'],
}; // prettier-ignore
const GAP = 0.2, // between two letters
  SPACE = 0.55, // between two words
  STEP = 0.025; // of a letter's height, between two points of a line

function lines(path) {
  const out = [];
  let at = null,
    line = null;
  for (const [, what, list] of path.matchAll(/([MC])([^MC]*)/g)) {
    const n = list
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (what === 'M') {
      out.push((line = [(at = n)]));
      continue;
    }
    const [a, b, c, d, x, y] = n,
      many = max(4, Math.ceil((hypot(x - at[0], y - at[1]) * 1.2) / STEP));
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
  return out;
}

// Rows of words, each as wide as its box { x, y, w, h }, in the order in which they are written: [[x, y], …][]
export function lettered(rows, boxes) {
  const out = [];
  rows.forEach((row, r) => {
    const all = [...row.toUpperCase()].map((c) => (c === ' ' ? null : LETTERS[c]));
    const { x, y, w, h } = boxes[r],
      long = all.reduce((sum, l) => sum + (l ? l[0] + GAP : SPACE - GAP), -GAP),
      k = min(w / long, h);
    let from = x + (w - long * k) / 2;
    for (const l of all) {
      if (!l) {
        from += (SPACE - GAP) * k;
        continue;
      }
      for (const line of lines(l[1])) out.push(line.map(([a, b]) => [from + a * k, y + b * h]));
      from += (l[0] + GAP) * k;
    }
  });
  return out;
}

export const long = (line) => line.reduce((s, p, i) => (i ? s + hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0); // prettier-ignore

// n places on those lines for loose things, `thick` across, thinner towards both ends of a line
export function strewn(all, n, thick, seed = 1735) {
  const dice = random(seed),
    out = [],
    total = all.reduce((s, l) => s + long(l), 0);
  for (const line of all) {
    const l = long(line),
      many = Math.round((n * l) / total);
    let i = 1,
      done = 0;
    for (let k = 0; k < many; k++) {
      const s = ((k + dice()) / many) * l;
      for (;;) {
        const step = hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
        if (done + step >= s || i === line.length - 1) break;
        done += step;
        i++;
      }
      const a = line[i - 1],
        b = line[i],
        d = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        t = (s - done) / d,
        full = 0.55 + 0.45 * sin(PI * min(1, max(0, s / l))) ** 0.5,
        o = (dice() + dice() * 0.6 - 0.8) * 0.62 * thick * full;
      out.push([mix(a[0], b[0], t) - ((b[1] - a[1]) / d) * o, mix(a[1], b[1], t) + ((b[0] - a[0]) / d) * o]);
    }
  }
  while (out.length < n) out.push([...out[Math.floor(dice() * out.length)]]);
  return out.slice(0, n);
}
