/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Triangles without a graphics card: a loop over the dots of each one, the way it was done when the first of them turned up.
//
//   const r = new Raster(w, h);  r.clear();  r.triangle(a, b, c, dot)
//   A corner is [x, y, nearness, ...anything else]; dot(i, k0, k1, k2) is called for each dot that is in front, with the shares of the three corners.
export class Raster {
  constructor(w, h) {
    Object.assign(this, { w, h, near: new Float32Array(w * h) });
    this.from = 0;
    this.to = w;
  }
  clear() {
    this.near.fill(0);
  }
  triangle(a, b, c, dot) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (area >= 0) return; // seen from behind, or from the side
    const { w, near } = this;
    const [x0, x1] = [
      Math.max(this.from, Math.floor(Math.min(a[0], b[0], c[0]))),
      Math.min(this.to - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
    ];
    const [y0, y1] = [
      Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
      Math.min(this.h - 1, Math.ceil(Math.max(a[1], b[1], c[1]))),
    ];
    if (x0 > x1 || y0 > y1) return;
    const k = 1 / area;
    const [ax, ay] = [(b[1] - c[1]) * k, (c[0] - b[0]) * k];
    const [bx, by] = [(c[1] - a[1]) * k, (a[0] - c[0]) * k];
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      let ka = (x0 + 0.5 - c[0]) * ax + (py - c[1]) * ay;
      let kb = (x0 + 0.5 - c[0]) * bx + (py - c[1]) * by;
      for (let x = x0, i = y * w + x0; x <= x1; x++, i++, ka += ax, kb += bx) {
        const kc = 1 - ka - kb;
        if (ka < 0 || kb < 0 || kc < 0) continue;
        const n = ka * a[2] + kb * b[2] + kc * c[2];
        if (n <= near[i]) continue;
        if (dot(i, ka, kb, kc) !== false) near[i] = n;
      }
    }
  }
}

// four by four thresholds: how early machines faked the colours they didn't have
export const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
// a colour from 0 to 1, in the 32 steps a machine with 15 bits has
export const fifteen = (r, g, b, x, y) => {
  const k = GRAIN[(y & 3) * 4 + (x & 3)];
  const step = (v) => {
    const n = Math.max(0, Math.min(31, Math.floor(v * 31 + k)));
    return (n << 3) | (n >> 2);
  };
  return (255 << 24) | (step(b) << 16) | (step(g) << 8) | step(r);
};
