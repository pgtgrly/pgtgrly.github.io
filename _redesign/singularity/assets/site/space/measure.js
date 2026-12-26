/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far is every point of a picture from the edge of its ink? 0 is far outside, 1 is well inside, a half is the edge itself.
import { clamp } from '../kit/shape.js';

const INF = 1e9;

/* what a canvas shows, measured. deep: how many dots from the edge count as fully inside. The rows come out from the bottom up */
export function measured(x, W, H, deep) {
  const mask = x.getImageData(0, 0, W, H).data;
  const a = distances(mask, W, H, true);
  const b = distances(mask, W, H, false);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let i = 0; i < W; i++) {
      const n = y * W + i;
      out[(H - 1 - y) * W + i] = clamp(((b[n] - a[n]) / deep) * 0.5 + 0.5);
    }
  return out;
}

/* the way to the nearest point that is inked (or bare), exactly: first along the columns, then along the rows */
function distances(mask, W, H, inked) {
  const long = Math.max(W, H);
  const g = new Float32Array(W * H);
  const f = new Float32Array(long);
  const d = new Float32Array(long);
  const v = new Int32Array(long);
  const z = new Float32Array(long + 1);
  for (let i = 0; i < W * H; i++) g[i] = mask[i * 4] > 127 === inked ? 0 : INF;
  const line = (n) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const r = q - v[k];
      d[q] = r * r + f[v[k]];
    }
  };
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) f[y] = g[y * W + x];
    line(H);
    for (let y = 0; y < H; y++) g[y * W + x] = d[y];
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) f[x] = g[y * W + x];
    line(W);
    for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]);
  }
  return g;
}
