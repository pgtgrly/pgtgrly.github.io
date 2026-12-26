/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hills at the bottom of the page: rows of letters slumped into one range. Each cell knows how high in the heap it lies,
// so the range can be built up layer by layer from what falls on it.
import { clamp, noise, smooth } from '../kit/shape.js';
import { ink, write } from '../kit/strokes.js';
import { M } from '../look/stuff.js';
import { pen, pixels, sheet } from './letters.js';

// one row of letters with frayed edges, written into `on`
function slump(on, r, T, { W, S }, hgt) {
  const t = write([r.text], { height: 1, gap: 0.44 });
  const bw = Math.ceil(r.x1 - r.x0);
  const bh = Math.ceil(r.y1 - r.y0);
  const wd = Math.min(bh * 0.215, (bw / t.box.w) * 0.215);
  const [w, h] = [bw + 4, bh + 4];
  sheet(w, h);
  ink(pen, t, w / 2, h / 2, (bw - wd) / t.box.w, bh - wd, wd);
  const a = pixels();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const X = (r.x0 + x) | 0;
      const Y = (r.y0 + y) | 0;
      const sx = Math.round(x + (noise(X * 0.09, Y * 0.09, 3) * 2.6 + noise(X * 0.02, Y * 0.02, 5) * 4) * S);
      const sy = Math.round(y + noise(X * 0.09, Y * 0.09, 8) * 2.6 * S);
      if (sx < 0 || sy < 0 || sx >= w || sy >= h || a[(sx + sy * w) * 4 + 3] < 128) continue;
      if (Y >= T && Y - T < hgt && X > 2 && X < W - 2) on[X + (Y - T) * W] = 1;
    }
}

// what has run down lies in a cone at the foot of every stroke, and between them low ground
function foot(on, r, T, { W, S }, hgt, x0, x1) {
  const bh = Math.ceil(r.y1 - r.y0);
  const base = Math.round(r.y1) - T;
  const row = Math.max(0, base - Math.round(bh * 0.07));
  const stand = on.slice(row * W, (row + 1) * W);
  const reach = bh * 0.15;
  const lift = new Float32Array(W);
  for (let x = r.x0 | 0; x < r.x1; x++)
    if (stand[x])
      for (let d = -Math.ceil(reach * 1.3); d <= reach * 1.3; d++) {
        const X = x + d;
        if (X > 2 && X < W - 2) lift[X] = Math.max(lift[X], reach * (1 - Math.abs(d) / reach / 1.3) ** 1.5);
      }
  const a0 = r.last ? x0 : r.x0 - 8 * S;
  const a1 = r.last ? x1 : r.x1 + 8 * S;
  for (let x = Math.max(2, a0 | 0); x < Math.min(W - 2, a1); x++) {
    const side = Math.min(1, (x - a0) / (26 * S), (a1 - x) / (26 * S));
    const h =
      (bh * 0.035 + (noise((x * 0.02) / S, r.y1, 4) + 0.6) * bh * 0.05 + lift[x]) * smooth(0, 1, side);
    const deep = (r.shelf + noise(x * 0.05, 2, 6) * 2 * S) * Math.sqrt(Math.max(0, side));
    for (let y = Math.floor(base - h); y < base + deep; y++) if (y >= 0 && y < hgt) on[x + y * W] = 1;
  }
}

/* rows of { text, x0, y0, x1, y1, shelf, last }. `full(n, height, shade)` is told of every cell.
   Hands back the first row of the range, and for every column where a thread of grains can fall from */
export function range(grid, rows, x0, x1, ground, full) {
  const { W, S, R, st, home } = grid;
  const T = Math.floor(Math.min(...rows.map((r) => r.y0)) - 8);
  const hgt = Math.ceil(ground - T) + 1;
  const on = new Uint8Array(W * hgt);
  for (const r of rows) {
    slump(on, r, T, grid, hgt);
    foot(on, r, T, grid, hgt, x0, x1);
  }
  for (let y = 0; y < hgt; y++)
    for (let x = 2; x < W - 2; x++) {
      const Y = y + T;
      if (!on[x + y * W] || grid.at(x, Y) === M.rock) continue;
      const n = (x + Y * W) * 4;
      const up =
        (ground - Y) / (ground - T - 8) +
        noise((x * 0.011) / S, Y * 0.008, 9) * 0.055 +
        noise((x * 0.05) / S, Y * 0.02, 2) * 0.014;
      home[n] = M.pack;
      home[n + 1] = (R() * 256) | 0;
      home[n + 3] = Math.round(clamp(up, 0, 1) * 254);
      st.fill(0, n, n + 4);
      full?.(n, home[n + 3], home[n + 1]);
    }
  const runs = [];
  for (let x = 4; x < W - 4; x++) {
    let t = 0;
    while (t < hgt && !on[x + t * W]) t++;
    if (t === hgt) continue;
    let c = T + t;
    while (c > 2 && grid.at(x, c) !== M.rock) c--;
    runs.push([x, c + 3]);
  }
  return { T, runs };
}
