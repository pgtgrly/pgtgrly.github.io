/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bench. Anything that is not a cut stone is drawn as a flat shape and given a height, and is kept as a small picture of which way its
// surface faces: one square of a big picture for the normal, the height and the cover, and the same square of a second one for colour and material.
import { spare, band } from '../page.js';
import { clamp, mix } from '../tools.js';

export const M = { metal: 1, glass: 2, enamel: 3, foil: 4, cloth: 5, gloss: 6 };
// The highest contrast details are the edges of a single cut. Extra
// samples matter most on a large pane. Smaller pieces share a coarser map.
export const CELL = spare || band ? 128 : 192;
const FAR = 1e9;
function edt(f, w, h, { v, z, g }) {
  // Exact squared distance to the nearest zero. Walk rows and columns
  // directly so the entire tile uses the same three scratch lines.
  const one = (from, step, m) => {
    for (let i = 0; i < m; i++) g[i] = f[from + i * step];
    let k = 0;
    v[0] = 0;
    z[0] = -FAR;
    z[1] = FAR;
    for (let q = 1; q < m; q++) {
      let s;
      do {
        const r = v[k];
        s = (g[q] + q * q - (g[r] + r * r)) / (2 * q - 2 * r);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = FAR;
    }
    k = 0;
    for (let q = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      f[from + q * step] = (q - v[k]) ** 2 + g[v[k]];
    }
  };
  for (let x = 0; x < w; x++) one(x, w, h);
  for (let y = 0; y < h; y++) one(y * w, 1, w);
  return f;
}
const cv = (w = CELL) => {
  const c = document.createElement('canvas');
  c.width = c.height = w;
  return c.getContext('2d', { willReadFrequently: true });
};
export class Bench {
  constructor(side = 1) {
    this.side = side;
    // One tile at a time: the finished atlas lives on the card.
    const n = CELL * CELL;
    this.A = new Uint8Array(n * 4);
    this.B = new Uint8Array(n * 4);
    this.at = {};
    this.n = 0;
    this.pen = cv();
    this.h = new Float32Array(n);
    this.d = new Float32Array(n);
    this.edt = { v: new Int32Array(CELL), z: new Float32Array(CELL + 1), g: new Float32Array(CELL) };
    this.fields = [
      new Float32Array(n),
      new Float32Array(n),
      new Float32Array(n),
      new Float32Array(n),
      new Float32Array(n * 3),
      new Uint8Array(n),
    ];
  }
  // parts: [{ draw, h: (distance in, x, y) => height, mat, col }], painted one over another. Units: the square runs from -1 to 1
  make(name, parts) {
    const n = CELL,
      [H, nx, ny, al, rgb, mt] = this.fields,
      px = 2 / n;
    for (const f of this.fields) f.fill(0);
    for (const p of parts) {
      const x = this.pen;
      x.save();
      x.clearRect(0, 0, n, n);
      x.setTransform(n / 2, 0, 0, n / 2, n / 2, n / 2);
      x.beginPath();
      x.fillStyle = x.strokeStyle = '#fff';
      p.draw(x);
      x.restore();
      const m = x.getImageData(0, 0, n, n).data,
        f = this.d;
      for (let i = 0; i < n * n; i++) {
        const a = m[i * 4 + 3] / 255;
        f[i] = a > 0.5 ? FAR : 0;
      }
      edt(f, n, n, this.edt);
      const cut = p.inset || 0;
      if (cut)
        for (let i = 0; i < n * n; i++) m[i * 4 + 3] = clamp((Math.sqrt(f[i]) * px - cut) / px + 0.5) * 255;
      const h = this.h,
        c =
          p.paint &&
          (() => {
            const y = (this.paint ??= cv());
            y.clearRect(0, 0, n, n);
            y.save();
            y.translate(n / 2, n / 2);
            y.scale(n / 2, n / 2);
            p.paint(y);
            y.restore();
            return y.getImageData(0, 0, n, n).data;
          })();
      for (let i = 0; i < n * n; i++) {
        const a = m[i * 4 + 3] / 255;
        const d = Math.max(0, (Math.sqrt(f[i]) + (cut ? 0 : a - 1)) * px - cut);
        h[i] = a > 0 ? p.h(d, ((i % n) + 0.5) * px - 1, (((i / n) | 0) + 0.5) * px - 1) : 0;
      }
      if (p.soft)
        for (let k = 0; k < p.soft; k++) {
          const q = this.d;
          q.set(h);
          for (let y = 1; y < n - 1; y++)
            for (let u = 1; u < n - 1; u++) {
              const i = y * n + u;
              if (m[i * 4 + 3] > 8) h[i] = (q[i] * 2 + q[i - 1] + q[i + 1] + q[i - n] + q[i + n]) / 6;
            }
        }
      for (let y = 0; y < n; y++)
        for (let u = 0; u < n; u++) {
          const i = y * n + u,
            a = m[i * 4 + 3] / 255;
          if (a < 0.01) continue;
          const at = (j) => (m[j * 4 + 3] > 100 ? h[j] : h[i]),
            gx = (at(y * n + Math.min(n - 1, u + 1)) - at(y * n + Math.max(0, u - 1))) / (2 * px),
            gy = (at(Math.min(n - 1, y + 1) * n + u) - at(Math.max(0, y - 1) * n + u)) / (2 * px),
            L = Math.hypot(gx, gy, 1),
            keep = p.over || 1,
            k = a * keep;
          nx[i] = mix(nx[i], -gx / L, k);
          ny[i] = mix(ny[i], gy / L, k);
          H[i] = mix(H[i], h[i] + (p.up || 0), k);
          al[i] = al[i] + (1 - al[i]) * a;
          const painted = c && c[i * 4 + 3] > 0,
            weight = al[i] > a ? k : 1;
          for (let j = 0; j < 3; j++) {
            const value = painted ? c[i * 4 + j] / 255 : (p.col?.[j] ?? 1);
            rgb[i * 3 + j] = mix(rgb[i * 3 + j], value, weight);
          }
          if (a > 0.45 && p.mat) mt[i] = p.mat;
          else if (!mt[i]) mt[i] = p.mat;
        }
    }
    const k = this.n++,
      { side } = this;
    for (let y = 0; y < n; y++)
      for (let u = 0; u < n; u++) {
        const i = y * n + u,
          o = i * 4;
        this.A[o] = 128 + nx[i] * 127;
        this.A[o + 1] = 128 + ny[i] * 127;
        this.A[o + 2] = clamp(H[i]) * 255;
        this.A[o + 3] = al[i] * 255;
        this.B[o] = clamp(rgb[i * 3]) * 255;
        this.B[o + 1] = clamp(rgb[i * 3 + 1]) * 255;
        this.B[o + 2] = clamp(rgb[i * 3 + 2]) * 255;
        this.B[o + 3] = mt[i] * 32;
      }
    this.at[name] = [(k % side) / side, ((k / side) | 0) / side];
    return this;
  }
}
