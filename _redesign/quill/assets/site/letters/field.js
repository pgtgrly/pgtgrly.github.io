/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far every place in a letter is from its edge: a grid of distances. From it come the outline, lines that follow the outline, and where there is still room.
import { clamp } from '../kit/shape.js';

export class Field {
  /* strokes: [[x, y, half width]…]; the grid covers w × h with `pad` around it, one dot every `step` pixels */
  constructor(strokes, w, h, step = 2, pad = 10) {
    Object.assign(this, { step, pad, x0: -pad, y0: -pad });
    this.nx = Math.ceil((w + 2 * pad) / step) + 1;
    this.ny = Math.ceil((h + 2 * pad) / step) + 1;
    this.at = new Float32Array(this.nx * this.ny).fill(-1e3); // how deep inside, in pixels; less than nothing: outside
    const { at } = this;
    for (const s of strokes) {
      const one = new Float32Array(at.length).fill(-1e3);
      s.slice(1).forEach((b, i) => this.#piece(one, s[i], b));
      // two strokes that meet flow into each other a little
      for (let q = 0; q < at.length; q++) {
        const h = Math.max(6 - Math.abs(at[q] - one[q]), 0) / 6;
        at[q] = Math.max(at[q], one[q]) + h * h * 1.5;
      }
    }
  }
  #piece(at, [ax, ay, ar], [bx, by, br]) {
    const { nx, ny, step, x0, y0 } = this;
    const [dx, dy] = [bx - ax, by - ay];
    const l = dx * dx + dy * dy || 1;
    const r = Math.max(ar, br) + 14;
    const [i0, i1] = [Math.min(ax, bx) - r, Math.max(ax, bx) + r].map((v) =>
      clamp(Math.round((v - x0) / step), 0, nx - 1),
    );
    const [j0, j1] = [Math.min(ay, by) - r, Math.max(ay, by) + r].map((v) =>
      clamp(Math.round((v - y0) / step), 0, ny - 1),
    );
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const [x, y] = [x0 + i * step - ax, y0 + j * step - ay];
        const t = clamp((x * dx + y * dy) / l);
        const d = ar + (br - ar) * t - Math.hypot(x - dx * t, y - dy * t);
        const q = j * nx + i;
        if (d > at[q]) at[q] = d;
      }
  }
  // Closed contours with holes. Intersections sort once per scan line.
  // The previous pixel gives an upper bound on the next distance.
  static inside(shapes, size, step) {
    const f = new Field([], size, size, step, 4);
    const edges = [],
      cuts = [];
    for (const loop of shapes)
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        const [x, y] = loop[j],
          [xx, yy] = loop[i];
        const dx = xx - x,
          dy = yy - y;
        edges.push({
          x,
          y,
          dx,
          dy,
          left: Math.min(x, xx),
          right: Math.max(x, xx),
          lo: Math.min(y, yy),
          hi: Math.max(y, yy),
          near: 0,
          inv: 1 / (dx * dx + dy * dy || 1),
        });
      }
    for (let j = 0; j < f.ny; j++) {
      const y = f.y0 + j * step;
      cuts.length = 0;
      for (const e of edges) {
        const d = Math.max(0, e.lo - y, y - e.hi);
        e.near = d * d;
        if (y >= e.lo && y < e.hi) cuts.push(e.x + ((y - e.y) * e.dx) / e.dy);
      }
      edges.sort((a, b) => a.near - b.near);
      cuts.sort((a, b) => a - b);
      let k = 0,
        near = Infinity;
      for (let i = 0; i < f.nx; i++) {
        const x = f.x0 + i * step;
        while (k < cuts.length && cuts[k] <= x) k++;
        let d = (near + step * 1.000001) ** 2;
        for (const e of edges) {
          if (e.near >= d) break;
          const gap = Math.max(0, e.left - x, x - e.right);
          if (gap * gap + e.near >= d) continue;
          const ax = x - e.x,
            ay = y - e.y;
          const t = clamp((ax * e.dx + ay * e.dy) * e.inv);
          const dx = ax - t * e.dx,
            dy = ay - t * e.dy;
          d = Math.min(d, dx * dx + dy * dy);
        }
        near = Math.sqrt(d);
        f.at[j * f.nx + i] = k % 2 ? near : -near;
      }
    }
    return f;
  }
  /* any other shape: deep(x, y) says how far inside a place is */
  static of(w, h, step, deep) {
    const f = new Field([], w, h, step, 4);
    for (let q = 0; q < f.at.length; q++) {
      const [i, j] = [q % f.nx, Math.floor(q / f.nx)];
      f.at[q] = deep(f.x0 + i * step, f.y0 + j * step);
    }
    return f;
  }
  copy() {
    const f = Object.create(Field.prototype);
    return Object.assign(f, this, { at: this.at.slice() });
  }
  depth(x, y) {
    const { nx, ny, step, x0, y0, at } = this;
    const [u, v] = [clamp((x - x0) / step, 0, nx - 1.001), clamp((y - y0) / step, 0, ny - 1.001)];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const q = j * nx + i;
    return (at[q] * (1 - a) + at[q + 1] * a) * (1 - b) + (at[q + nx] * (1 - a) + at[q + nx + 1] * a) * b;
  }
  /* something round has been put here: nothing else may come nearer than its rim */
  take(cx, cy, r) {
    const { nx, ny, step, x0, y0, at } = this;
    const far = r + 40;
    const [i0, i1] = [cx - far, cx + far].map((v) => clamp(Math.round((v - x0) / step), 0, nx - 1));
    const [j0, j1] = [cy - far, cy + far].map((v) => clamp(Math.round((v - y0) / step), 0, ny - 1));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const q = j * nx + i,
          must = at[q] + r;
        if (must <= 0) continue;
        const dx = x0 + i * step - cx,
          dy = y0 + j * step - cy,
          d = dx * dx + dy * dy;
        if (d < must * must) at[q] = Math.sqrt(d) - r;
      }
  }
  /* a closed shape has been put here. The nearest it comes is what counts */
  cover(shape, near = 26) {
    const { nx, ny, step, x0, y0, at } = this;
    const [xs, ys] = [shape.map((p) => p[0]), shape.map((p) => p[1])];
    const span = (list, zero, n) => [
      clamp(Math.round((Math.min(...list) - near - zero) / step), 0, n - 1),
      clamp(Math.round((Math.max(...list) + near - zero) / step), 0, n - 1),
    ];
    const [[i0, i1], [j0, j1]] = [span(xs, x0, nx), span(ys, y0, ny)];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const q = j * nx + i;
        if (at[q] < -near) continue;
        const d = away(shape, x0 + i * step, y0 + j * step);
        if (d < at[q]) at[q] = d;
      }
  }
  /* the place with the most room: [x, y, how much] */
  roomiest() {
    const { nx, ny, step, x0, y0, at } = this;
    let q = 0;
    for (let k = 1; k < at.length; k++) if (at[k] > at[q]) q = k;
    const [i, j] = [q % nx, Math.floor(q / nx)];
    // between the dots
    const bend = (a, b, c) => (a + c - 2 * b < -1e-6 ? clamp((a - c) / (2 * (a + c - 2 * b)), -0.5, 0.5) : 0);
    const dx = i > 0 && i < nx - 1 ? bend(at[q - 1], at[q], at[q + 1]) : 0;
    const dy = j > 0 && j < ny - 1 ? bend(at[q - nx], at[q], at[q + nx]) : 0;
    return [x0 + (i + dx) * step, y0 + (j + dy) * step, at[q]];
  }
  /* closed lines along which the depth is `level`, as evenly spaced points `gap` apart */
  lines(level, gap = 3) {
    const { nx, ny, step, x0, y0, at } = this;
    const next = new Map();
    const key = (i, j, side) => (j * nx + i) * 2 + side; // side 0: on the edge to the right, 1: on the edge upwards
    const cross = (a, b) => (level - a) / (b - a);
    const place = new Map();
    const edge = (i, j, side) => {
      const k = key(i, j, side);
      if (!place.has(k)) {
        const a = at[j * nx + i];
        const b = at[side ? (j + 1) * nx + i : j * nx + i + 1];
        const t = cross(a, b);
        place.set(k, [x0 + (i + (side ? 0 : t)) * step, y0 + (j + (side ? t : 0)) * step]);
      }
      return k;
    };
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const q = j * nx + i;
        const c =
          (at[q] > level ? 1 : 0) |
          (at[q + 1] > level ? 2 : 0) |
          (at[q + nx + 1] > level ? 4 : 0) |
          (at[q + nx] > level ? 8 : 0);
        if (!c || c === 15) continue;
        const [b, r, t, l] = [
          () => edge(i, j, 0),
          () => edge(i + 1, j, 1),
          () => edge(i, j + 1, 0),
          () => edge(i, j, 1),
        ];
        // the inside is always on the left
        const go = { 1: [[b, l]], 2: [[r, b]], 3: [[r, l]], 4: [[t, r]], 5: [[b, r], [t, l]], 6: [[t, b]], 7: [[t, l]], 8: [[l, t]], 9: [[b, t]], 10: [[l, b], [r, t]], 11: [[r, t]], 12: [[l, r]], 13: [[b, r]], 14: [[l, b]] }[c]; // prettier-ignore
        for (const [f, g] of go) next.set(f(), g());
      }
    const loops = [];
    while (next.size) {
      const [first] = next.keys();
      const loop = [];
      for (let k = first; next.has(k);) {
        loop.push(place.get(k));
        const to = next.get(k);
        next.delete(k);
        k = to;
      }
      if (loop.length > 8) loops.push(even(smooth(loop, 9), gap));
    }
    return loops.filter((l) => l.length > 6);
  }
}
/* how far a place is from a closed shape; less than nothing: inside it */
export function away(shape, x, y) {
  let [near, inside] = [1e9, false];
  for (let i = 0, k = shape.length - 1; i < shape.length; k = i++) {
    const [[ax, ay], [bx, by]] = [shape[k], shape[i]];
    const [dx, dy, px, py] = [bx - ax, by - ay, x - ax, y - ay];
    const t = clamp((px * dx + py * dy) / (dx * dx + dy * dy || 1));
    near = Math.min(near, (px - dx * t) ** 2 + (py - dy * t) ** 2);
    if (ay > y !== by > y && x < ax + ((y - ay) / dy) * dx) inside = !inside;
  }
  return Math.sqrt(near) * (inside ? -1 : 1);
}
const smooth = (p, times) => {
  let a = p;
  for (let k = 0; k < times; k++)
    a = a.map((v, i) => {
      const [b, c] = [a[(i + a.length - 1) % a.length], a[(i + 1) % a.length]];
      return [(b[0] + 2 * v[0] + c[0]) / 4, (b[1] + 2 * v[1] + c[1]) / 4];
    });
  return a;
};
/* the same line with its points the same distance apart; a loop comes back to its first point */
export function even(p, gap, closed = true) {
  const q = closed ? [...p, p[0]] : p;
  const long = [0];
  for (let i = 1; i < q.length; i++)
    long.push(long[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const all = long.at(-1);
  const n = Math.max(4, Math.round(all / gap));
  const out = [];
  for (let k = 0, i = 1; k <= n; k++) {
    const l = (all * k) / n;
    while (i < q.length - 1 && long[i] < l) i++;
    const t = clamp((l - long[i - 1]) / (long[i] - long[i - 1] || 1));
    out.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]);
  }
  return out;
}
