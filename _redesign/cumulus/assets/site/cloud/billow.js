/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The grain of cloud: a block that repeats, with round domes of three sizes and a slow drift.
// Domes stand close, with sharp valleys between them, like a cauliflower.
import { dice } from './puffs.js';

export const SIDE = 112; // places along each side
const DOMES = [4, 9, 19]; // of each size, along a side
const FULL = 0.92; // the square of how far a dome reaches, turned over

/** Height of the dome over every place, `n` of them along a side; written into every fourth number from `to`. */
function domes(out, to, n, seed, side) {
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
  // For each slice, cull domes whose centres are too far from the
  // scan line to contribute. The surviving y and z distances stay
  // constant until the line passes into the next cell.
  const near = new Float64Array(27 * 2);
  const step = n / side;
  for (let z = 0, o = to; z < side; z++) {
    const pz = (z + 0.5) * step,
      cz = pz | 0;
    for (let y = 0; y < side; y++) {
      const py = (y + 0.5) * step,
        cy = py | 0;
      let was = -1,
        kept = 0;
      for (let x = 0; x < side; x++, o += 4) {
        const px = (x + 0.5) * step,
          cx = px | 0;
        if (cx !== was) {
          was = cx;
          kept = 0;
          for (let k = 0; k < 3; k++)
            for (let j = 0; j < 3; j++) {
              const b = (((cz + k) * m + cy + j) * m + cx) * 3;
              for (let i = b; i < b + 9; i += 3) {
                const dy = at[i + 1] - py,
                  dz = at[i + 2] - pz;
                const distance = dy * dy + dz * dz;
                if (distance * FULL >= 1) continue;
                near[kept++] = at[i];
                near[kept++] = distance;
              }
            }
        }
        let d = 9;
        for (let e = 0; e < kept; e += 2) {
          const dx = near[e] - px;
          d = Math.min(d, dx * dx + near[e + 1]);
        }
        d = 1 - d * FULL;
        out[o] = d > 0 ? Math.sqrt(d) * 255 : 0;
      }
    }
  }
}

/** Slow waves without a direction, added to every fourth number from `to`; `n` along a side. */
function drift(sum, n, strong, seed, side) {
  const r = dice(seed);
  const slope = Float32Array.from({ length: n * n * n * 3 }, () => r(-1, 1));
  const ease = (f) => f * f * f * (f * (f * 6 - 15) + 10);
  // Interpolate each y/z column only once per scan line. The two
  // neighbouring columns are then linear functions of x.
  const cell = new Uint16Array(side),
    phase = new Float64Array(side),
    weight = new Float64Array(side);
  for (let x = 0; x < side; x++) {
    const p = ((x + 0.5) * n) / side;
    cell[x] = Math.floor(p);
    weight[x] = ease((phase[x] = p - cell[x]));
  }
  const slopeX = new Float64Array(n + 1),
    constant = new Float64Array(n + 1);
  for (let z = 0, o = 0; z < side; z++)
    for (let y = 0; y < side; y++) {
      const wy = weight[y],
        wz = weight[z];
      for (let i = 0; i < n; i++) {
        let dx = 0,
          rest = 0;
        for (let k = 0; k < 2; k++)
          for (let j = 0; j < 2; j++) {
            const a = ((((cell[z] + k) % n) * n + ((cell[y] + j) % n)) * n + i) * 3;
            const blend = (k ? wz : 1 - wz) * (j ? wy : 1 - wy);
            dx += blend * slope[a];
            rest += blend * (slope[a + 1] * (phase[y] - j) + slope[a + 2] * (phase[z] - k));
          }
        slopeX[i] = dx;
        constant[i] = rest;
      }
      slopeX[n] = slopeX[0];
      constant[n] = constant[0];
      for (let x = 0; x < side; x++, o++) {
        const i = cell[x],
          f = phase[x];
        const a = constant[i] + slopeX[i] * f,
          b = constant[i + 1] + slopeX[i + 1] * (f - 1);
        sum[o] += (a + (b - a) * weight[x]) * strong;
      }
    }
}

/** The whole block: three sizes of dome, and the drift in the fourth place. */
export function billow(side = SIDE) {
  const out = new Uint8ClampedArray(side ** 3 * 4);
  DOMES.forEach((n, i) => domes(out, i, n, 31 + i, side));
  const sum = new Float32Array(side ** 3);
  drift(sum, 3, 0.9, 41, side);
  drift(sum, 7, 0.4, 42, side);
  for (let i = 0; i < sum.length; i++) out[i * 4 + 3] = (0.5 + sum[i]) * 255;
  return new Uint8Array(out.buffer);
}
