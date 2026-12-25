// What grows over everything: ivy, moss, tufts of grass, flowers and mushrooms.
import { P } from './paints.js';
import { dice, hash, mix } from './sheet.js';

const DAB = [
  [0, 0, 0.9],
  [1, 0, 0.5],
  [-1, 1, 0.1],
  [0, 1, 0],
  [1, 1, -0.9],
  [0, 2, -1.3],
];
const dab = (sheet, x, y, paint, light) => {
  for (const [i, j, by] of DAB) sheet.put(x + i, y + j, paint, light + by, i * 0.3 - 0.2, j * 0.3 - 0.4);
};

// a clump of leaves, light on its upper left
export function clump(sheet, x, y, r, seed, { paint = P.leaf, light = 4.2, squash = 0.8, full = 1 } = {}) {
  const roll = dice(seed);
  const n = Math.round(r * r * 0.85 * full) + 2;
  const dabs = Array.from({ length: n }, () => {
    const [a, d] = [roll(6.283), Math.sqrt(roll())];
    return [Math.cos(a) * d, Math.sin(a) * d, roll()];
  }).sort((a, b) => a[1] + a[2] * 0.7 - b[1] - b[2] * 0.7);
  for (let i = 0; i < r * 2.2; i++) {
    const [a, d] = [roll(6.283), Math.sqrt(roll()) * 0.9];
    dab(sheet, x + Math.cos(a) * d * r, y + Math.sin(a) * d * r * squash, paint, 0.9);
  }
  for (const [u, v, k] of dabs)
    dab(sheet, x + u * r, y + v * r * squash, paint, light - (u * 0.9 + v * 1.5) - 0.6 + (k - 0.5) * 1.9);
}

// ivy that hangs down from a point
export function hang(sheet, x, y, length, seed, { paint = P.leaf, light = 4 } = {}) {
  const roll = dice(seed);
  let at = x;
  for (let j = 0; j < length; j += 2) {
    at += roll(1.6, -1.6);
    const t = j / length;
    const thick = mix(2.6, 0.6, t);
    for (let k = 0; k < thick + 1; k++)
      dab(sheet, at + roll(thick, -thick), y + j, paint, light - t * 1.2 + roll(1.2, -1.4) - (k > 1 ? 1 : 0));
  }
  sheet.put(at, y + length + 1, paint, light - 0.5);
}

// blades along a line of ground
export function tufts(sheet, x0, x1, y, seed, { light = 5, often = 0.55 } = {}) {
  for (let x = x0; x < x1; x++) {
    const h = hash(x, 5, seed);
    const top = typeof y === 'function' ? y(x) : y;
    if (h > often) continue;
    const high = 1 + Math.floor((h / often) * 3.4);
    for (let j = 0; j < high; j++) sheet.put(x, top - j, P.grass, light - 0.6 + j * 0.7 + (h - 0.3), 0, -0.6);
  }
}

const BLOOM = {
  a: [P.rose, 5.2],
  b: [P.rose, 3.6],
  c: [P.lamp, 5],
  d: [P.tile, 5.6],
  e: [P.tile, 4],
  s: [P.leaf, 4],
  t: [P.leaf, 2.8],
};
const FLOWERS = [
  ['.a.', 'aca', '.b.', '.s.', '.st', '.s.'],
  ['d.d', 'ded', '.e.', '.s.', 'ts.'],
  ['.d.', 'dcd', '.d.', '.s.', '.s.', 'ts.', '.st'],
];
export const flower = (sheet, x, y, i) => {
  const rows = FLOWERS[i % FLOWERS.length];
  sheet.stamp(Math.round(x) - 1, Math.round(y) - rows.length + 1, rows, BLOOM);
};

const CAP = {
  a: [P.rose, 5.4, -0.4, -0.6],
  b: [P.rose, 4.1, 0, -0.5],
  c: [P.rose, 2.8, 0.5, 0],
  w: [P.cream, 6],
  s: [P.cream, 4.6],
  d: [P.cream, 3.2],
};
export const mushroom = (sheet, x, y, big = false) =>
  sheet.stamp(
    Math.round(x) - (big ? 4 : 2),
    Math.round(y) - (big ? 7 : 4),
    big
      ? [
          '...aab...',
          '.aawabbb.',
          'aabbbwbbc',
          'cwbbbbbcc',
          '...sds...',
          '...ssd...',
          '...ssd...',
          '..sssdd..',
        ]
      : ['.ab..', 'awbbc', 'cbbcc', '..s..', '..sd.'],
    CAP,
  );

// a small round-topped shrub with blossom in it
export function shrub(sheet, x, y, r, seed, bloom = P.rose) {
  clump(sheet, x, y - r * 0.6, r, seed, { squash: 0.75 });
  const roll = dice(seed + 9);
  for (let i = 0; i < r * 0.8; i++)
    sheet.put(x + roll(r, -r) * 0.8, y - r * 0.6 + roll(r, -r) * 0.6, bloom, 4.4 + roll(1.4), -0.2, -0.4);
}
