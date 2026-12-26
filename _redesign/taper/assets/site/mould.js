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
  const sides = [];
  for (const l of loops(app, 1.4)) {
    const p = l.map(([a, b]) => [a * size, (b + 0.5) * size]);
    p.forEach((q, i) => sides.push([...q, ...p[(i + 1) % p.length]]));
  }
  const list = new Float32Array(GRID * GRID);
  for (let j = 0, n = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++, n++) {
      const [a, b] = [min[0] + i * cell, min[1] + j * cell];
      let far = 9;
      let inside = false;
      for (const [x0, y0, x1, y1] of sides) {
        const [dx, dy] = [x1 - x0, y1 - y0];
        const k = clamp(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy || 1));
        far = Math.min(far, (x0 + dx * k - a) ** 2 + (y0 + dy * k - b) ** 2);
        if (y0 > b !== y1 > b && a < x0 + (dx * (b - y0)) / dy) inside = !inside;
      }
      const d = Math.sqrt(far) * (inside ? -1 : 1);
      // it stands on a foot of its own
      const foot = Math.max(Math.abs(a) - size * FOOT[0], b - size * FOOT[1], -b);
      list[n] = Math.min(d, foot);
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
  cut({ nx, cell, min, list }, mirrored = false) {
    const p = this.face.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i) * (mirrored ? -1 : 1), p.getY(i)];
      const a = clamp((x - min[0]) / cell, 0, nx - 1.001);
      const b = clamp((y - 0.02 - min[1]) / cell, 0, nx - 1.001);
      const n = (a | 0) + (b | 0) * nx;
      const [u, v] = [a % 1, b % 1];
      const d =
        (list[n] * (1 - u) + list[n + 1] * u) * (1 - v) + (list[n + nx] * (1 - u) + list[n + nx + 1] * u) * v;
      // and a way in for the wax, at the top
      const top =
        (1 -
          smooth(
            0.03 + 0.13 * smooth(this.h * 0.86, this.h, y),
            0.1 + 0.13 * smooth(this.h * 0.86, this.h, y),
            Math.abs(x),
          )) *
        smooth(this.h * 0.7, this.h * 0.74, y);
      p.setZ(i, -CUT * Math.max(smooth(0.05, -0.07, d), top * 0.6));
    }
    p.needsUpdate = true;
    this.face.geometry.computeVertexNormals();
  }
}
