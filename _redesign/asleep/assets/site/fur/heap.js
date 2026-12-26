/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solid things put together from shapes: say how far away the surface is, and what it is painted.
import { clamp } from './gl.js';
import { nets } from '../kit/shape.js';
import { Solid } from './coat.js';

// a box with round corners, as a distance
export const block = (x, y, z, cx, cy, cz, a, b, c, r = 0) => {
  const X = Math.abs(x - cx) - a + r,
    Y = Math.abs(y - cy) - b + r,
    Z = Math.abs(z - cz) - c + r;
  return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r;
};
// meshes put together from shapes. paint(x, y, z, nx, ny, nz) says [r, g, b, stuff, weight]
export class Heap {
  constructor() {
    this.pos = [];
    this.ex = [];
    this.col = [];
    this.prt = [];
    this.idx = [];
  }
  shape(f, min, max, cell, paint) {
    const m = nets(f, min, max, cell),
      b = this.pos.length / 3;
    for (let i = 0; i < m.pos.length; i += 3) {
      const [x, y, z] = [m.pos[i], m.pos[i + 1], m.pos[i + 2]],
        n = [m.nor[i], m.nor[i + 1], m.nor[i + 2]],
        c = paint(x, y, z, ...n),
        s = clamp(f(x + n[0] * 0.25, y + n[1] * 0.25, z + n[2] * 0.25) / 0.25);
      this.pos.push(x, y, z);
      this.ex.push(...n.map((v) => v * 127), 0);
      this.col.push(c[0] * 255, c[1] * 255, c[2] * 255, (0.35 + 0.65 * s) * 255);
      this.prt.push(0, (c[4] || 0) * 255, c[3] ?? 1, 0);
    }
    for (const i of m.idx) this.idx.push(i + b);
    return this;
  }
  tri(P, c, w = [0, 0, 0]) {
    const b = this.pos.length / 3;
    for (let s = 0; s < 1; s++)
      P.forEach((p, i) => {
        this.pos.push(...p);
        this.ex.push(0, 127, 0, 0);
        this.col.push(...c.map((v) => v * 255), 255);
        this.prt.push(0, w[i] * 255, 1, 0);
      });
    for (let i = 1; i < P.length - 1; i++) this.idx.push(b, b + i, b + i + 1);
    return this;
  }
  copy(o, p, s, yaw) {
    const b = this.pos.length / 3,
      c = Math.cos(yaw),
      q = Math.sin(yaw);
    for (let i = 0; i < o.pos.length; i += 3) {
      const x = o.pos[i] * s,
        y = o.pos[i + 1] * s,
        z = o.pos[i + 2] * s,
        j = (i / 3) * 4;
      this.pos.push(p[0] + x * c + z * q, p[1] + y, p[2] - x * q + z * c);
      this.ex.push(o.ex[j] * c + o.ex[j + 2] * q, o.ex[j + 1], -o.ex[j] * q + o.ex[j + 2] * c, 0);
      for (let k = 0; k < 4; k++) {
        this.col.push(o.col[j + k]);
        this.prt.push(o.prt[j + k]);
      }
    }
    for (const i of o.idx) this.idx.push(i + b);
    return this;
  }
  done() {
    return new Solid({
      pos: new Float32Array(this.pos),
      ex: new Int8Array(this.ex),
      col: new Uint8Array(this.col),
      prt: new Uint8Array(this.prt),
      idx: new Uint32Array(this.idx),
    });
  }
}
