/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet of pixels that are not colours yet. Each one keeps its paint, how light it is (0 to 7), and which way it faces.
import { P } from './paints.js';

export const hash = (x, y = 0, s = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);

// soft noise along a line, and over a plane
export const wave = (x, s = 0) => {
  const i = Math.floor(x);
  return mix(hash(i, 7, s), hash(i + 1, 7, s), ease(x - i));
};
export const cloudy = (x, y, s = 0) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(x - i), ease(y - j)];
  return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v);
};
// a dice that rolls the same way every time
export const dice = (seed) => {
  let n = 0;
  return (a = 1, b = 0) => mix(b, a, hash(++n, seed, 91));
};

const MOST = 7.96;
const facing = (nx, ny) =>
  ((Math.round(clamp(nx, -1, 1) * 7) + 7) << 4) | (Math.round(clamp(ny, -1, 1) * 7) + 7);

export class Sheet {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 4);
    this.ox = this.oy = 0;
    this.slope = this.pivot = 0;
  }

  // things drawn inside go up (or down) by this much for every pixel to the right of pivot
  slant(slope, pivot, draw) {
    [this.slope, this.pivot] = [slope, pivot];
    draw();
    this.slope = 0;
  }

  // everything after this is measured from here
  from(x, y) {
    this.ox = Math.round(x);
    this.oy = Math.round(y);
    return this;
  }

  at(x, y) {
    if (this.slope) y += Math.round((Math.round(x) - this.pivot) * this.slope);
    x = Math.round(x) + this.ox;
    y = Math.round(y) + this.oy;
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : (y * this.w + x) * 4;
  }

  put(x, y, paint, light, nx = 0, ny = 0) {
    const i = this.at(x, y);
    if (i < 0) return;
    const px = this.px;
    px[i] = paint;
    px[i + 1] = clamp(light, 0, MOST) * 32;
    px[i + 2] = facing(nx, ny);
    px[i + 3] = 255;
  }

  has(x, y) {
    const i = this.at(x, y);
    return i >= 0 && this.px[i + 3] > 0;
  }

  paint(x, y) {
    const i = this.at(x, y);
    return i >= 0 && this.px[i + 3] ? this.px[i] : -1;
  }

  // lighter or darker, whatever is there
  shade(x, y, by) {
    const i = this.at(x, y);
    if (i >= 0 && this.px[i + 3]) this.px[i + 1] = clamp(this.px[i + 1] / 32 + by, 0, MOST) * 32;
  }

  wipe(x, y) {
    const i = this.at(x, y);
    if (i >= 0) this.px[i + 3] = 0;
  }

  box(x, y, w, h, paint, light, nx, ny) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, paint, light, nx, ny);
  }

  line(x0, y0, x1, y1, paint, light, thick = 1, nx, ny) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const [x, y] = [mix(x0, x1, i / n), mix(y0, y1, i / n)];
      for (let j = 0; j < thick; j++)
        for (let k = 0; k < thick; k++)
          this.put(
            Math.round(x) + j - ((thick - 1) >> 1),
            Math.round(y) + k - ((thick - 1) >> 1),
            paint,
            light,
            nx,
            ny,
          );
    }
  }

  // a rope that hangs between two points
  rope(x0, y0, x1, y1, sag, paint, light) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
    let [px, py] = [x0, y0];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const [x, y] = [mix(x0, x1, t), mix(y0, y1, t) + sag * 4 * t * (1 - t)];
      this.line(px, py, x, y, paint, light);
      [px, py] = [x, y];
    }
  }

  // a ball: lit from the upper left
  ball(x, y, r, paint, light, { squash = 1, turn = 1.6 } = {}) {
    const ry = r * squash;
    for (let j = -Math.ceil(ry); j <= ry; j++)
      for (let i = -Math.ceil(r); i <= r; i++) {
        const [u, v] = [i / r, j / ry];
        if (u * u + v * v > 1) continue;
        this.put(x + i, y + j, paint, light - (u * 0.7 + v) * turn, u, v);
      }
  }

  // a drawing typed as rows: each letter is looked up in key, [paint, light]
  stamp(x, y, rows, key, { flip = false, by = 0 } = {}) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = key[row[i]];
        if (k)
          this.put(
            x + (flip ? row.length - 1 - i : i),
            y + j,
            k[0],
            k[1] + by,
            (k[2] || 0) * (flip ? -1 : 1),
            k[3] || 0,
          );
      }
    });
  }
}

// a dark line round whatever is on the sheet inside this box
export function outline(sheet, x0, y0, x1, y1, paint = P.ink, light = 1) {
  const edge = [];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      if (
        !sheet.has(x, y) &&
        (sheet.has(x - 1, y) || sheet.has(x + 1, y) || sheet.has(x, y - 1) || sheet.has(x, y + 1))
      )
        edge.push([x, y]);
  for (const [x, y] of edge) sheet.put(x, y, paint, light);
}
