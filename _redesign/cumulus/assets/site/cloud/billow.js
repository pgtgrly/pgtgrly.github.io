/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The grain of cloud: a block that repeats, with round domes of three sizes and a slow drift.
// Domes stand close, with sharp valleys between them, like a cauliflower.
import { dice } from './puffs.js';

export const SIDE = 112; // places along each side
const DOMES = [4, 9, 19]; // of each size, along a side
const FULL = 0.92; // the square of how far a dome reaches, turned over

/** Height of the dome over every place, `n` of them along a side; written into every fourth number from `to`. */
function domes(out, to, n, seed) {
  const r = dice(seed);
  // every cell's middle, with the cells round the block repeated so that nothing has to be wrapped
  const m = n + 2;
  const at = new Float32Array(m * m * m * 3);
  const own = Array.from({ length: n * n * n * 3 }, () => r(0.1, 0.9));
  for (let k = 0; k < m; k++)
    for (let j = 0; j < m; j++)
      for (let i = 0; i < m; i++) {
        const a = ((((k - 1 + n) % n) * n + ((j - 1 + n) % n)) * n + ((i - 1 + n) % n)) * 3;
        const b = ((k * m + j) * m + i) * 3;
        at[b] = own[a] + i - 1;
        at[b + 1] = own[a + 1] + j - 1;
        at[b + 2] = own[a + 2] + k - 1;
      }
  const near = new Float32Array(27 * 3);
  const step = n / SIDE;
  for (let z = 0, o = to; z < SIDE; z++) {
    const pz = (z + 0.5) * step;
    const cz = pz | 0;
    for (let y = 0; y < SIDE; y++) {
      const py = (y + 0.5) * step;
      const cy = py | 0;
      let was = -1;
      for (let x = 0; x < SIDE; x++, o += 4) {
        const px = (x + 0.5) * step;
        const cx = px | 0;
        if (cx !== was) {
          was = cx;
          let e = 0;
          for (let k = 0; k < 3; k++)
            for (let j = 0; j < 3; j++) {
              const b = (((cz + k) * m + cy + j) * m + cx) * 3;
              for (let i = 0; i < 9; i++) near[e++] = at[b + i];
            }
        }
        let d = 9;
        for (let e = 0; e < 81; e += 3) {
          const dx = near[e] - px;
          const dy = near[e + 1] - py;
          const dz = near[e + 2] - pz;
          const q = dx * dx + dy * dy + dz * dz;
          if (q < d) d = q;
        }
        d = 1 - d * FULL;
        out[o] = d > 0 ? Math.sqrt(d) * 255 : 0;
      }
    }
  }
}

/** Slow waves without a direction, added to every fourth number from `to`; `n` along a side. */
function drift(sum, n, strong, seed) {
  const r = dice(seed);
  const slope = Float32Array.from({ length: n * n * n * 3 }, () => r(-1, 1));
  const ease = (f) => f * f * f * (f * (f * 6 - 15) + 10);
  for (let z = 0, o = 0; z < SIDE; z++)
    for (let y = 0; y < SIDE; y++)
      for (let x = 0; x < SIDE; x++, o++) {
        const p = [((x + 0.5) * n) / SIDE, ((y + 0.5) * n) / SIDE, ((z + 0.5) * n) / SIDE];
        const cx = p[0] | 0;
        const cy = p[1] | 0;
        const cz = p[2] | 0;
        const fx = p[0] - cx;
        const fy = p[1] - cy;
        const fz = p[2] - cz;
        const wx = ease(fx);
        const wy = ease(fy);
        const wz = ease(fz);
        let v = 0;
        for (let c = 0; c < 8; c++) {
          const i = c & 1;
          const j = (c >> 1) & 1;
          const k = c >> 2;
          const a = ((((cz + k) % n) * n + ((cy + j) % n)) * n + ((cx + i) % n)) * 3;
          v +=
            (i ? wx : 1 - wx) *
            (j ? wy : 1 - wy) *
            (k ? wz : 1 - wz) *
            (slope[a] * (fx - i) + slope[a + 1] * (fy - j) + slope[a + 2] * (fz - k));
        }
        sum[o] += v * strong;
      }
}

/** The whole block: three sizes of dome, and the drift in the fourth place. */
export function billow() {
  const out = new Uint8ClampedArray(SIDE ** 3 * 4);
  DOMES.forEach((n, i) => domes(out, i, n, 31 + i));
  const sum = new Float32Array(SIDE ** 3);
  drift(sum, 3, 0.9, 41);
  drift(sum, 7, 0.4, 42);
  for (let i = 0; i < sum.length; i++) out[i * 4 + 3] = (0.5 + sum[i]) * 255;
  return new Uint8Array(out.buffer);
}
