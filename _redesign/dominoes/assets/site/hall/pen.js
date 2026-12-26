/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How things are made by hand: boxes, bars, slabs with round corners and balls, all of them lists of triangles with a colour and a shine.
// Each corner is ten numbers: place, normal, colour, shine. A shine over 1 lets light through, and from 2 on the thing shines by itself.
import { unit, cross, sub, times, place, carry } from '../gpu.js';

export const hex = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
export class Pen {
  constructor() {
    this.data = [];
    this.feet = []; // what touches the floor, for its shade
    this.move = null;
  }
  /* everything drawn in `what` is turned (about x, then y, then z) and put somewhere else */
  at([x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0], what) {
    this.move = place([x, y, z], [rx, ry, rz]);
    what(this);
    this.move = null;
    return this;
  }
  tri(a, b, c, n, ink, shine) {
    [a, b, c].forEach((p, i) => {
      const q = Array.isArray(n[0]) ? n[i] : n;
      const [u, v] = this.move ? [carry(this.move, p, 1), carry(this.move, q, 0)] : [p, q];
      this.data.push(...u, ...v, ...ink, shine);
    });
  }
  // a box standing on y, turned round
  box(x, y, z, w, h, d, ink, { turn = 0, shine = 0.3, tilt = 0, foot = y < 0.02 } = {}) {
    const c = hex(ink);
    const [cs, sn, ct, st] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
    const put = ([a, b, e], s = 1) => {
      const [q, r] = [a * ct - b * st, a * st + b * ct];
      return [q * cs + e * sn + x * s, r + y * s, e * cs - q * sn + z * s];
    };
    const [X, Y, Z] = [w / 2, h, d / 2];
    const sides = [
      [
        [1, 0, 0],
        [X, 0, Z],
        [X, 0, -Z],
        [X, Y, -Z],
        [X, Y, Z],
      ],
      [
        [-1, 0, 0],
        [-X, 0, -Z],
        [-X, 0, Z],
        [-X, Y, Z],
        [-X, Y, -Z],
      ],
      [
        [0, 1, 0],
        [-X, Y, Z],
        [X, Y, Z],
        [X, Y, -Z],
        [-X, Y, -Z],
      ],
      [
        [0, -1, 0],
        [-X, 0, -Z],
        [X, 0, -Z],
        [X, 0, Z],
        [-X, 0, Z],
      ],
      [
        [0, 0, 1],
        [-X, 0, Z],
        [X, 0, Z],
        [X, Y, Z],
        [-X, Y, Z],
      ],
      [
        [0, 0, -1],
        [X, 0, -Z],
        [-X, 0, -Z],
        [-X, Y, -Z],
        [X, Y, -Z],
      ],
    ];
    for (const [n, ...p] of sides) {
      const [a, b, e, f] = p.map((v) => put(v));
      const m = put(n, 0);
      this.tri(a, b, e, m, c, shine);
      this.tri(a, e, f, m, c, shine);
    }
    if (foot) this.feet.push([x, z, w, d, turn]);
  }
  // a round bar through some points
  tube(points, r, ink, { shine = 0.7, sides = 8 } = {}) {
    const c = hex(ink);
    const rings = points.map((p, i) => {
      const f = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
      const u = unit(cross(f, Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      const v = cross(u, f);
      return Array.from({ length: sides + 1 }, (_, k) => {
        const a = (k / sides) * Math.PI * 2;
        const n = u.map((q, j) => q * Math.cos(a) + v[j] * Math.sin(a));
        return [p.map((q, j) => q + n[j] * r), n];
      });
    });
    for (let i = 1; i < rings.length; i++)
      for (let k = 0; k < sides; k++) {
        const [a, b, e, f] = [rings[i - 1][k], rings[i - 1][k + 1], rings[i][k + 1], rings[i][k]];
        this.tri(a[0], b[0], e[0], [a[1], b[1], e[1]], c, shine);
        this.tri(a[0], e[0], f[0], [a[1], e[1], f[1]], c, shine);
      }
  }

  /* a slab with round corners (r) and soft edges (b), its broad side to the front. Made of two plates like a domino: `ink` in front, `back` behind */
  slab(w, h, d, r, b, ink, { back = ink, split = 0.5, shine = 0.8, round = 6 } = {}) {
    const [front, rear] = [hex(ink), hex(back)];
    const rim = [];
    for (const [sx, sy, from] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3],
    ])
      for (let i = 0; i <= round; i++) {
        const a = ((from + i / round) * Math.PI) / 2;
        rim.push([sx * (w / 2 - r), sy * (h / 2 - r), Math.cos(a), Math.sin(a)]);
      }
    const cut = d / 2 - d * split;
    const seam = Math.min(b * 0.35, d * 0.03);
    // how far in, how far forward, which way the surface looks
    const bend = (z, sign) =>
      Array.from({ length: 5 }, (_, i) => {
        const a = ((sign > 0 ? 4 - i : i) / 4) * (Math.PI / 2);
        return [b * (1 - Math.cos(a)), z + sign * b * (Math.sin(a) - 1), Math.cos(a), sign * Math.sin(a)];
      });
    const parts = [
      [[...bend(d / 2, 1), [0, cut + seam, 1, 0], [seam, cut, 0.8, -0.6]], front],
      [[[seam, cut, 0.8, 0.6], [0, cut - seam, 1, 0], ...bend(-d / 2, -1)], rear],
    ];
    for (const [rings, c] of parts) {
      const line = rings.map(([inset, z, out, fore]) =>
        rim.map(([x, y, u, v]) => [
          [x + u * (r - inset), y + v * (r - inset), z],
          [u * out, v * out, fore],
        ]),
      );
      for (let i = 1; i < line.length; i++)
        for (let k = 0; k < rim.length; k++) {
          const l = (k + 1) % rim.length;
          const [p, q, s, t] = [line[i - 1][k], line[i - 1][l], line[i][l], line[i][k]];
          this.tri(p[0], q[0], s[0], [p[1], q[1], s[1]], c, shine);
          this.tri(p[0], s[0], t[0], [p[1], s[1], t[1]], c, shine);
        }
    }
    for (const [side, c] of [
      [1, front],
      [-1, rear],
    ])
      for (let k = 1; k < rim.length - 1; k++) {
        const p = [rim[0], rim[k], rim[k + 1]].map(([x, y, u, v]) => [
          x + u * (r - b),
          y + v * (r - b),
          (side * d) / 2,
        ]);
        this.tri(...p, [0, 0, side], c, shine);
      }
    return this;
  }
  // a ball, squeezed to sx, sy, sz
  ball(sx, sy, sz, ink, { shine = 0.7, sides = 20 } = {}) {
    const c = hex(ink);
    const at = (i, k) => {
      const [a, b] = [(i / (sides / 2)) * Math.PI, (k / sides) * Math.PI * 2];
      const n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      return [[n[0] * sx, n[1] * sy, n[2] * sz], unit([n[0] / sx, n[1] / sy, n[2] / sz])];
    };
    for (let i = 0; i < sides / 2; i++)
      for (let k = 0; k < sides; k++) {
        const [p, q, s, t] = [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)];
        this.tri(p[0], q[0], s[0], [p[1], q[1], s[1]], c, shine);
        this.tri(p[0], s[0], t[0], [p[1], s[1], t[1]], c, shine);
      }
    return this;
  }
  // a pipe with both ends closed by half a ball
  limb(points, r, ink, o = {}) {
    this.tube(points, r, ink, { sides: 12, ...o });
    const was = this.move;
    for (const p of [points[0], points.at(-1)]) {
      this.move = was ? times(was, place(p, [0, 0, 0])) : place(p, [0, 0, 0]);
      this.ball(r, r, r, ink, { sides: 12, ...o });
    }
    this.move = was;
    return this;
  }
}
