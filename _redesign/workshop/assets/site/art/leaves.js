/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Leaves, put down one at a time: each small and round with its own light side, and the dark between them left showing.
import { P } from './paints.js';
import { clamp, dice, hash } from './sheet.js';

// one leaf, as steps of light: brightest up on the left, the last rows the shade under it
const ROUND = [
  ['.566.', '56654', '45543', '.4432', '..32.'],
  ['.565.', '56643', '55432', '4432.', '.22..'],
  ['..56.', '56654', '56543', '45432', '.332.'],
  ['.56..', '56654', '45543', '34432', '..2..'],
];
const SMALL = [
  ['65.', '543', '.32'],
  ['.6', '54', '43'],
  ['56', '54', '.3'],
  ['5.', '65', '43', '.2'],
];

const leaf = (sheet, x, y, rows, paint, by, u, v) => {
  for (let j = 0; j < rows.length; j++)
    for (let i = 0; i < rows[j].length; i++) {
      const c = rows[j][i];
      if (c !== '.') sheet.put(x + i, y + j, paint, clamp(Math.round(+c + by), 1, 7), u, v);
    }
};

// Everything the round shapes in spots cover, [x, y, radius, how flat], grown over with leaves.
export function foliage(sheet, spots, seed, { paint = P.leaf, light = 0, small = false, bare = 0 } = {}) {
  const roll = dice(seed);
  const box = spots.reduce(
    (b, [x, y, r, flat = 0.85]) => [
      Math.min(b[0], x - r),
      Math.min(b[1], y - r * flat),
      Math.max(b[2], x + r),
      Math.max(b[3], y + r * flat),
    ],
    [1e9, 1e9, -1e9, -1e9],
  );
  // which shape is this point deepest inside, and on which side of it is it?
  const where = (x, y) => {
    let best = [2, 0, 0];
    for (const [cx, cy, r, flat = 0.85] of spots) {
      const [u, v] = [(x - cx) / r, (y - cy) / (r * flat)];
      const d = Math.hypot(u, v);
      if (d < best[0]) best = [d, u, v];
    }
    return best;
  };
  // the dark inside
  for (let y = Math.floor(box[1]); y <= box[3] + 1; y++)
    for (let x = Math.floor(box[0]); x <= box[2] + 1; x++) {
      const [d, u, v] = where(x, y);
      if (d < 0.9 + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.3)
        sheet.put(x, y, paint, v > 0.35 || u > 0.6 ? 1 : 2, 0, 0.3);
    }
  const [wide, high] = small ? [2.7, 2.4] : [4.3, 3.7];
  for (let y = box[1] - 1, row = 0; y <= box[3]; y += high, row++)
    for (let x = box[0] - 1 + (row & 1) * wide * 0.5; x <= box[2]; x += wide) {
      const [px, py] = [x + roll(1.5, -1.5), y + roll(1.3, -1.3)];
      const [d, u, v] = where(px, py);
      const kind = Math.floor(roll(4));
      const luck = roll();
      if (d > 1 || luck < bare) continue;
      const by =
        light - 0.1 - (u * 0.75 + v * 1.25) * 1.1 + (luck - 0.5) * 1.6 - (d > 0.86 && v > 0 ? 0.7 : 0);
      leaf(
        sheet,
        Math.round(px) - 2,
        Math.round(py) - 1,
        (small ? SMALL : ROUND)[kind],
        paint,
        by,
        u * 0.7,
        v * 0.7 - 0.2,
      );
    }
}

// ivy hanging from a point: leaves left and right of a stem, smaller and smaller
export function vine(sheet, x, y, long, seed, { paint = P.leaf, light = 0, wide = 2.4 } = {}) {
  const roll = dice(seed);
  let at = x;
  for (let j = 0; j < long; j++) {
    if (j % 3 === 0) at += Math.round(roll(1.4, -1.4));
    sheet.put(at, y + j, paint, 1);
    if (j < long * 0.7) sheet.put(at + 1, y + j, paint, 1);
  }
  at = x;
  for (let j = 0, side = 1; j < long; j += 2.6, side = -side) {
    const t = j / long;
    const reach = wide * (1 - t * 0.6);
    const rows = (t < 0.55 ? ROUND : SMALL)[Math.floor(roll(4))];
    leaf(
      sheet,
      Math.round(at - 1.5 + side * reach + roll(0.8, -0.8)),
      Math.round(y + j),
      rows,
      paint,
      light - 0.5 - t * 0.9 - (side > 0 ? 0.7 : 0) + roll(0.7, -0.7),
      side * 0.4,
      0,
    );
  }
}

// a climbing stem with pairs of narrow leaves, the kind that grows down a cliff
export function creeper(sheet, x, y, long, seed, { light = 0 } = {}) {
  const roll = dice(seed);
  for (let j = 0; j < long; j++)
    sheet.put(x + Math.round(Math.sin(j * 0.17 + seed) * 1.2), y + j, P.leaf, j > long - 4 ? 6 : 4 + light);
  for (let j = 3, side = 1; j < long - 2; j += 3 + Math.floor(roll(2.4)), side = -side) {
    const at = x + Math.round(Math.sin(j * 0.17 + seed) * 1.2);
    const n = 2 + Math.floor(roll(3) * (1 - (j / long) * 0.5));
    for (let i = 1; i <= n; i++)
      sheet.put(at + side * i, y + j - Math.floor(i * 0.7), P.leaf, (i === n ? 6 : 5) + light);
    sheet.put(at + side, y + j + 1, P.leaf, 3 + light);
  }
}

// a loose bush of fine leaves, all sparkle, with flowers in it if there are any
export function thicket(sheet, spots, seed, { bloom, light = 0, many = 1 } = {}) {
  const roll = dice(seed + 3);
  for (const [x, y, r, flat = 0.8] of spots) {
    for (let j = -r * flat; j <= r * flat; j++)
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i / r, j / (r * flat));
        if (d < 0.94 + (hash((x + i) >> 1, (y + j) >> 1, seed) - 0.5) * 0.35)
          sheet.put(x + i, y + j, P.leaf, j > r * flat * 0.3 ? 1 : 2);
      }
    for (let k = 0; k < r * r * flat * 0.66 * many; k++) {
      const [a, d] = [roll(6.283), Math.sqrt(roll())];
      const [u, v] = [Math.cos(a) * d, Math.sin(a) * d];
      const [px, py] = [Math.round(x + u * r), Math.round(y + v * r * flat)];
      const by = clamp(Math.round(5.2 + light - u * 1 - v * 2 + roll(1.5, -1.5)), 2, 7);
      const side = roll() > 0.5 ? 1 : -1;
      sheet.put(px, py, P.leaf, by, u * 0.6, v * 0.6);
      sheet.put(px + side, py - 1, P.leaf, by, u * 0.6, v * 0.6);
      if (roll() > 0.5) sheet.put(px + side * 2, py - 1, P.leaf, by - 1, u * 0.6, v * 0.6);
      sheet.put(px, py + 1, P.leaf, Math.max(1, by - 3));
    }
    if (bloom !== undefined)
      for (let k = 0; k < r * 0.9; k++) {
        const [a, d] = [roll(6.283), Math.sqrt(roll()) * 0.86];
        blossom(
          sheet,
          Math.round(x + Math.cos(a) * d * r),
          Math.round(y + Math.sin(a) * d * r * flat),
          bloom,
          k + seed,
        );
      }
  }
}

const BLOSSOM = [
  ['65', '54'],
  ['.6', '65', '4.'],
  ['6.', '56', '.4'],
  ['565', '.4.'],
];
export const blossom = (sheet, x, y, paint, k = 0) =>
  leaf(sheet, x, y, BLOSSOM[((k % 4) + 4) % 4], paint, 0, -0.2, -0.4);

// tall stems with flowers up them, standing in grass
export function spires(sheet, x, y, seed, paint = P.tile, n = 4, high = 16) {
  const roll = dice(seed);
  for (let k = 0; k < n; k++) {
    const [u, h, lean] = [
      x + Math.round((k - (n - 1) / 2) * 4 + roll(1.6, -1.6)),
      Math.round(high * roll(1, 0.6)),
      roll(0.25, -0.12),
    ];
    for (let j = 0; j < h; j++) sheet.put(u + Math.round(j * lean), y - j, P.leaf, j < 3 ? 3 : 4);
    for (let j = 2; j < h - 5; j += 3)
      sheet.put(u + Math.round(j * lean) + (j % 2 ? 1 : -1), y - j, P.leaf, 5);
    for (let j = 0; j < 7; j += 2)
      blossom(sheet, u + Math.round((h - j) * lean) + ((j >> 1) % 2 ? 0 : -2), y - h + j, paint, j + k);
  }
}
