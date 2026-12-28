/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A mould in two halves for a picture: how far every point is from its outline, and the iron that the picture is cut into.
import * as T from './kit/three.min.js';
import { loops } from './marks.js';
import { clamp, smooth } from './page.js';

const GRID = 112; // points across the picture
const FOOT = [0.3, 0.13]; // what it stands on: half as wide as this share of the picture, and so high
const CUT = 0.17; // how deep it is cut into each half
const FINE = [170, 180]; // squares across the iron, so that the walls of the cut are smooth

/* how far each point is from the outline of an app's picture, `size` high, standing on y = 0 */
export function mapOf(app, size) {
  const pad = 0.12;
  const cell = (size + pad * 2) / (GRID - 1);
  const min = [-size / 2 - pad, -pad];
  // Rasterise crossings for the sign. Distances only matter within one
  // wall thickness of a cut. Each edge works on its own small strip.
  const limit = 0.23;
  const list = new Float32Array(GRID * GRID).fill(limit * limit);
  const crossing = new Uint8Array(list.length);
  for (const line of loops(app, 1.4)) {
    for (let m = 0; m < line.length; m++) {
      const a = line[m],
        b = line[(m + 1) % line.length];
      const x0 = a[0] * size,
        y0 = (a[1] + 0.5) * size;
      const x1 = b[0] * size,
        y1 = (b[1] + 0.5) * size;
      const dx = x1 - x0,
        dy = y1 - y0,
        ll = dx * dx + dy * dy || 1;
      const lowX = Math.max(0, Math.floor((Math.min(x0, x1) - min[0] - limit) / cell));
      const highX = Math.min(GRID - 1, Math.ceil((Math.max(x0, x1) - min[0] + limit) / cell));
      const lowY = Math.max(0, Math.floor((Math.min(y0, y1) - min[1] - limit) / cell));
      const highY = Math.min(GRID - 1, Math.ceil((Math.max(y0, y1) - min[1] + limit) / cell));
      for (let j = lowY; j <= highY; j++) {
        const y = min[1] + cell * j;
        if (y0 > y !== y1 > y) {
          const cross = Math.ceil((x0 + (dx * (y - y0)) / dy - min[0]) / cell);
          if (cross < GRID) crossing[j * GRID + Math.max(0, cross)] ^= 1;
        }
        for (let i = lowX, n = j * GRID + i; i <= highX; i++, n++) {
          const x = min[0] + i * cell;
          const t = clamp(((x - x0) * dx + (y - y0) * dy) / ll);
          const dd = (x0 + dx * t - x) ** 2 + (y0 + dy * t - y) ** 2;
          if (dd < list[n]) list[n] = dd;
        }
      }
    }
  }
  for (let j = 0, n = 0; j < GRID; j++) {
    const y = min[1] + j * cell;
    let inside = 0;
    for (let i = 0; i < GRID; i++, n++) {
      inside ^= crossing[n];
      const x = min[0] + i * cell;
      const foot = Math.max(Math.abs(x) - size * FOOT[0], y - size * FOOT[1], -y);
      list[n] = Math.min(Math.sqrt(list[n]) * (inside ? -1 : 1), foot);
    }
  }
  // how high the picture itself is
  let top = 0;
  list.forEach((d, n) => d < 0 && (top = Math.max(top, min[1] + Math.floor(n / GRID) * cell)));
  return { nx: GRID, ny: GRID, cell, min, list, top };
}

// one half: a block of iron with the picture cut into its front, which looks along +z
export class Half {
  constructor(w, h, deep, mat) {
    Object.assign(this, { w, h });
    this.group = new T.Group();
    const flat = new T.PlaneGeometry(w, h, ...FINE);
    flat.translate(0, h / 2, 0);
    for (const a of [flat.attributes.position, flat.attributes.normal]) a.setUsage(T.DynamicDrawUsage);
    this.face = new T.Mesh(flat, mat);
    const block = new T.Mesh(new T.BoxGeometry(w, h, deep), mat);
    block.position.set(0, h / 2, -deep / 2 - 0.004);
    // the block is open where the picture is cut: its own front is left out
    block.geometry.setIndex([...block.geometry.index.array].filter((_, i) => Math.floor(i / 6) !== 4));
    this.group.add(this.face, block);
    for (const y of [0.18, 0.82])
      for (const s of [-1, 1]) {
        const pin = new T.Mesh(new T.SphereGeometry(0.05, 16, 10), mat);
        pin.position.set(s * (w / 2 - 0.13), h * y, 0);
        this.group.add(pin);
      }
  }
  cut({ nx, cell, min, list }, lid) {
    const [w, h] = FINE,
      stride = w + 1;
    const { position: p, normal: N } = this.face.geometry.attributes;
    const mirror = lid.face.geometry.attributes;
    const xyz = p.array,
      other = mirror.position.array,
      norm = N.array,
      back = mirror.normal.array;
    // The grid and the pouring channel stay in place between casts.
    if (!this.xs) {
      this.xs = Float64Array.from({ length: stride }, (_, i) =>
        clamp((xyz[3 * i] - min[0]) / cell, 0, nx - 1.001),
      );
      this.rows = Array.from({ length: h + 1 }, (_, j) => {
        const y = xyz[3 * j * stride + 1],
          b = clamp((y - 0.02 - min[1]) / cell, 0, nx - 1.001);
        const neck = 0.13 * smooth(this.h * 0.86, this.h, y);
        return {
          offset: (b | 0) * nx,
          v: b % 1,
          lo: 0.03 + neck,
          hi: 0.1 + neck,
          reach: 0.6 * smooth(this.h * 0.7, this.h * 0.74, y),
        };
      });
    }
    for (let j = 0; j <= h; j++) {
      const { offset, v, lo, hi, reach } = this.rows[j];
      for (let i = 0, k = j * stride * 3; i <= w; i++, k += 3) {
        const a = this.xs[i],
          n = (a | 0) + offset,
          u = a - (a | 0);
        const d =
          (list[n] * (1 - u) + list[n + 1] * u) * (1 - v) +
          (list[n + nx] * (1 - u) + list[n + nx + 1] * u) * v;
        const top = reach ? (1 - smooth(lo, hi, Math.abs(xyz[k]))) * reach : 0;
        xyz[k + 2] = -CUT * Math.max(smooth(0.05, -0.07, d), top);
      }
    }
    // The same cut in the lid, reversed. Central differences on the
    // regular grid give us both sets of normals in a single pass.
    const kx = w / (2 * this.w),
      ky = h / (2 * this.h),
      hop = stride * 3;
    for (let y = 0; y <= h; y++)
      for (let x = 0, i = y * hop, j = i + w * 3; x <= w; x++, i += 3, j -= 3) {
        const dx = x === 0 || x === w ? 0 : (xyz[i - 1] - xyz[i + 5]) * kx;
        const dy = y === 0 || y === h ? 0 : (xyz[i + hop + 2] - xyz[i - hop + 2]) * ky;
        const k = 1 / Math.sqrt(1 + dx * dx + dy * dy);
        norm[i] = dx * k;
        back[j] = -dx * k;
        norm[i + 1] = back[j + 1] = dy * k;
        norm[i + 2] = back[j + 2] = k;
        other[j + 2] = xyz[i + 2];
      }
    N.needsUpdate = mirror.normal.needsUpdate = true;
    p.needsUpdate = mirror.position.needsUpdate = true;
  }
}
