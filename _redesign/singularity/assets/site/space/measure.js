/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far is every point of a picture from the edge of its ink? 0 is far outside, 1 is well inside, a half is the edge itself.
import { clamp } from '../kit/shape.js';

const INF = 1e9;

/* what a canvas shows, measured. deep: how many dots from the edge count as fully inside. The rows come out from the bottom up */
export function measured(x, W, H, deep) {
  const mask = x.getImageData(0, 0, W, H).data;
  // A dot only needs the distance to the OTHER colour. Signed squares
  // let us keep the two sets in one sheet, already upside down for GL.
  const out = new Float32Array(W * H);
  const ink = new Int32Array(W);
  const bare = new Int32Array(W);
  // Nearest opposite dot in this column, looking both ways.
  for (const up of [true, false]) {
    ink.fill(-1);
    bare.fill(-1);
    for (let y = 0; y < H; y++) {
      const row = (up ? y : H - 1 - y) * W;
      const from = (H - 1) * W - row;
      for (let x = 0; x < W; x++) {
        const n = row + x;
        const inside = up ? mask[(from + x) * 4] > 127 : out[n] > 0;
        const at = (inside ? bare : ink)[x];
        const dist = at < 0 ? INF : (y - at) ** 2;
        if (up || dist < Math.abs(out[n])) out[n] = inside ? dist : -dist;
        (inside ? ink : bare)[x] = y;
      }
    }
  }

  // The lower envelope of a row of parabolas gives the closest dot
  // in *any* column. Resolve one side of the outline at a time.
  const f = new Float32Array(W);
  const d = new Float32Array(W);
  const v = new Int32Array(W);
  const z = new Float32Array(W + 1);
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
  for (let row = 0; row < out.length; row += W) {
    for (let side = 1; side >= -1; side -= 2) {
      for (let x = 0; x < W; x++) f[x] = Math.max(0, side * out[row + x]);
      line(W);
      for (let x = 0; x < W; x++) {
        if (f[x]) out[row + x] = side * Math.sqrt(d[x]);
      }
    }
    for (let x = 0; x < W; x++) out[row + x] = clamp((out[row + x] / deep) * 0.5 + 0.5);
  }
  return out;
}
