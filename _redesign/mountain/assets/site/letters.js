/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, cut out of cloth: every letter is a peak. Slopes get steeper as they rise, and feet run out into the ridge they stand on.
// Gives the distance from every point to the nearest cut edge, which is what the cloth is drawn from.
const CUT = {
  P: [
    0.72,
    'M0 0Q.08 .2 .08 .52L.075 .93L.17 1.04L.3 1Q.67 1.03 .69 .74Q.69 .45 .33 .4Q.335 .16 .44 0',
    'M.31 .85Q.455 .86 .46 .72Q.455 .57 .315 .545',
  ],
  R: [
    0.88,
    'M0 0Q.08 .2 .08 .52L.075 .95L.17 1.06L.3 1.02Q.67 1.04 .68 .77Q.68 .58 .53 .5Q.62 .17 .88 0L.51 0Q.39 .16 .335 .37L.32 .37Q.32 .14 .39 0',
    'M.31 .87Q.45 .88 .455 .755Q.45 .62 .315 .595',
  ],
  A: [
    0.94,
    'M0 0Q.26 .26 .37 .98L.45 1.15L.525 .97Q.65 .25 .94 0L.62 0Q.57 .07 .555 .16L.345 .16Q.335 .07 .285 0',
    'M.375 .32L.525 .32Q.475 .5 .452 .76Q.42 .5 .375 .32',
  ],
  N: [
    0.86,
    'M0 0Q.08 .2 .08 .52L.075 .95L.17 1.08L.28 .96Q.37 .62 .565 .39L.565 .94L.67 1.06L.77 .94L.77 .52Q.78 .2 .86 0L.6 0Q.42 .3 .3 .56Q.29 .2 .36 0',
  ],
  V: [
    0.88,
    'M0 .97L.11 1.08L.23 .98Q.31 .54 .45 .29Q.585 .54 .65 .98L.77 1.09L.88 .97Q.76 .4 .605 .17Q.6 .06 .69 0L.23 0Q.32 .06 .3 .17Q.14 .4 0 .97',
  ],
  G: [
    0.9,
    'M.4 1.07Q.64 1.06 .77 .88L.765 .7L.55 .69Q.52 .87 .42 .86Q.285 .82 .285 .5Q.29 .18 .43 .18Q.545 .18 .55 .33L.55 .37L.42 .37L.42 .53L.68 .57L.81 .53L.81 .25Q.82 .08 .9 0L.18 0Q.02 .16 .02 .52Q.03 .98 .26 1.03',
  ],
};
const GAP = 0.03;
const TUCK = { AV: -0.17, VA: -0.17, PR: 0.02, AR: -0.02, RG: 0.02 };
const BENDS = 9; // straight pieces to a curve

// one outline as a ring of points
function ring(text) {
  const out = [];
  for (const [, how, list] of text.matchAll(/([MLQ])([^MLQ]+)/g)) {
    const n = list.trim().split(/[ ,]+/).map(Number);
    if (how !== 'Q') {
      out.push([n[0], n[1]]);
      continue;
    }
    const [ax, ay] = out.at(-1);
    for (let i = 1; i <= BENDS; i++) {
      const t = i / BENDS;
      const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      out.push([ax * a + n[0] * b + n[2] * c, ay * a + n[1] * b + n[3] * c]);
    }
  }
  return out;
}
// a word as one list of edges for each letter. high(k): how tall the k-th letter stands
function cut(word, high) {
  const letters = [];
  let x = 0;
  [...word].forEach((letter, k) => {
    const [wide, ...loops] = CUT[letter];
    const edges = loops.flatMap((l) => {
      const points = ring(l).map(([px, py]) => [x + px, py * high(k)]);
      return points
        .map(([ax, ay], i) => {
          const [bx, by] = points[(i + 1) % points.length];
          return [ax, ay, bx - ax, by - ay, 1 / ((bx - ax) ** 2 + (by - ay) ** 2)];
        })
        .filter((e) => Number.isFinite(e[4]));
    });
    letters.push({ from: x, to: x + wide, edges });
    x += wide + GAP + (TUCK[letter + word[k + 1]] ?? 0);
  });
  return { letters, wide: letters.at(-1).to };
}
// how far a point is from the edge: more than nothing inside, less outside
function inside(edges, x, y) {
  let near = 81;
  let odd = false;
  for (const [ax, ay, dx, dy, over] of edges) {
    const px = x - ax;
    const py = y - ay;
    const k = Math.max(0, Math.min(1, (px * dx + py * dy) * over));
    const d = (px - dx * k) ** 2 + (py - dy * k) ** 2;
    if (d < near) near = d;
    if (ay > y !== ay + dy > y && px < (dx * py) / dy) odd = !odd;
  }
  return Math.sqrt(near) * (odd ? 1 : -1);
}

const FINE = 84; // texels to one letter height
export const ROOM = 0.3; // empty cloth round a word
// words, one strip above the other. highs[n][k]: how tall letter k of word n stands
export function name(words, highs) {
  const cuts = words.map((w, n) => cut(w, (k) => highs[n][k]));
  const size = [Math.max(...cuts.map((c) => c.wide)) + ROOM * 2, Math.max(...highs.flat()) * 1.15 + ROOM * 2];
  const [wide, tall] = size.map((v) => Math.ceil(v * FINE));
  const data = new Float32Array(wide * tall * cuts.length).fill(-ROOM);
  cuts.forEach(({ letters }, n) => {
    for (const l of letters)
      for (let i = Math.floor(l.from * FINE); i < Math.min(wide, (l.to + ROOM * 2) * FINE); i++)
        for (let j = 0; j < tall; j++) {
          const o = (n * tall + j) * wide + i;
          const v = inside(l.edges, (i + 0.5) / FINE - ROOM, (j + 0.5) / FINE - ROOM);
          if (v > data[o]) data[o] = v;
        }
  });
  const stand = highs.map((h) => Math.max(...h) * 1.15); // how tall the tallest letter of each word is
  return { data, wide, tall: tall * cuts.length, size, words: cuts.length, cuts, stand };
}
