/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Statues and people, modelled from lumps: each part is a distance to a simple solid, neighbours flow into each other, and a skin is drawn round the whole.
import * as T from './kit/three.min.js';

// Math.hypot does the same and takes twenty times as long
const hypot = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
/* ---- lumps: each gives a function (x, y, z) => how far away its skin is ---- */
export const egg =
  (cx, cy, cz, a, b = a, c = a) =>
  (x, y, z) => {
    const [p, q, r] = [(x - cx) / a, (y - cy) / b, (z - cz) / c];
    const k0 = hypot(p, q, r);
    const k1 = hypot(p / a, q / b, r / c);
    return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
  };
// a limb from one point to another, thick at one end and thin at the other
export const limb = ([ax, ay, az], [bx, by, bz], r0, r1 = r0) => {
  const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
  const n = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / n));
    return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - r0 - (r1 - r0) * t;
  };
};
export const block = (cx, cy, cz, a, b, c, round = 0.01, tilt = 0) => {
  const [co, si] = [Math.cos(tilt), Math.sin(tilt)];
  return (x, y, z) => {
    const [u, v] = [y - cy, z - cz];
    const p = Math.abs(x - cx) - a + round;
    const q = Math.abs(u * co + v * si) - b + round;
    const r = Math.abs(v * co - u * si) - c + round;
    return (
      hypot(Math.max(p, 0), Math.max(q, 0), Math.max(r, 0)) + Math.min(Math.max(p, q, r), 0) - round
    );
  };
};
export const both = (make) => {
  const [a, b] = [make(-1), make(1)];
  return (x, y, z) => Math.min(a(x, y, z), b(x, y, z));
};
export const without = (a, b) => (x, y, z) => Math.max(a(x, y, z), -b(x, y, z));

/* parts: [distance, how softly it joins the rest, its colour]. The skin is drawn on a grid of `cell` metres. */
export function sculpt(parts, { min, max, cell = 0.015 }) {
  const f = (x, y, z) => {
    let d = 9;
    for (const [p, k] of parts) {
      const e = p(x, y, z);
      if (k > 0) {
        const h = Math.max(k - Math.abs(d - e), 0) / k;
        d = Math.min(d, e) - h * h * k * 0.25;
      } else d = Math.min(d, e);
    }
    return d;
  };
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell / 4) * 4 + 1);
  const v = new Float32Array(nx * ny * nz).fill(1);
  const at = (i, j, k) => (k * ny + j) * nx + i;
  // look at blocks of four first: most of them are nowhere near the skin
  const far = cell * 4 * 0.87 + cell * 2;
  for (let k = 0; k < nz - 1; k += 4)
    for (let j = 0; j < ny - 1; j += 4)
      for (let i = 0; i < nx - 1; i += 4) {
        const d = f(min[0] + (i + 2) * cell, min[1] + (j + 2) * cell, min[2] + (k + 2) * cell);
        const skip = Math.abs(d) > far;
        for (let c = k; c <= k + 4; c++)
          for (let b = j; b <= j + 4; b++)
            for (let a = i; a <= i + 4; a++) {
              const n = at(a, b, c);
              if (!skip) v[n] = f(min[0] + a * cell, min[1] + b * cell, min[2] + c * cell);
              else if (v[n] === 1) v[n] = d;
            }
      }
  const pos = [];
  const idx = [];
  const id = new Int32Array(nx * ny * nz).fill(-1);
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => [q & 1, (q >> 1) & 1, q >> 2]);
  const edges = [];
  for (let a = 0; a < 8; a++)
    for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) edges.push([a, b]);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const d = corner.map(([a, b, c]) => v[at(i + a, j + b, k + c)]);
        const inside = d.reduce((n, e) => n + (e < 0), 0);
        if (!inside || inside === 8) continue;
        const p = [0, 0, 0];
        let n = 0;
        for (const [a, b] of edges)
          if (d[a] < 0 !== d[b] < 0) {
            const t = d[a] / (d[a] - d[b]);
            for (let q = 0; q < 3; q++) p[q] += corner[a][q] + (corner[b][q] - corner[a][q]) * t;
            n++;
          }
        id[at(i, j, k)] = pos.length / 3;
        pos.push(
          min[0] + (i + p[0] / n) * cell,
          min[1] + (j + p[1] / n) * cell,
          min[2] + (k + p[2] / n) * cell,
        );
      }
  const quad = (a, b, c, d, turn) => {
    if (Math.min(a, b, c, d) < 0) return;
    if (turn) idx.push(a, b, c, a, c, d);
    else idx.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = v[at(i, j, k)] < 0;
        if (s !== v[at(i + 1, j, k)] < 0)
          quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
        if (s !== v[at(i, j + 1, k)] < 0)
          quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
        if (s !== v[at(i, j, k + 1)] < 0)
          quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
      }
  const count = pos.length / 3;
  const nor = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const e = cell * 0.4;
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const n = [
      f(x + e, y, z) - f(x - e, y, z),
      f(x, y + e, z) - f(x, y - e, z),
      f(x, y, z + e) - f(x, y, z - e),
    ];
    const l = hypot(...n) || 1;
    let best = 9;
    let tone = parts[0][2];
    for (const [p, , c] of parts) {
      const d = p(x, y, z);
      if (d < best) [best, tone] = [d, c];
    }
    for (let q = 0; q < 3; q++) {
      nor[i * 3 + q] = n[q] / l;
      col[i * 3 + q] = tone[q];
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/* several shapes in one */
export function merge(list) {
  const out = new T.BufferGeometry();
  const at = { position: [], normal: [], color: [] };
  const idx = [];
  let n = 0;
  for (const g of list) {
    for (const k of Object.keys(at)) for (const x of g.getAttribute(k).array) at[k].push(x);
    const count = g.getAttribute('position').count;
    for (const i of g.index ? g.index.array : Array.from({ length: count }, (_, q) => q)) idx.push(i + n);
    n += count;
  }
  for (const [k, a] of Object.entries(at)) out.setAttribute(k, new T.Float32BufferAttribute(a, 3));
  out.setIndex(idx);
  return out;
}
export const tint = (g, tone) => {
  const n = g.getAttribute('position').count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(tone, i * 3);
  g.setAttribute('color', new T.BufferAttribute(a, 3));
  return g;
};
/* a cut stone: a box with its lower back left corner at x, y, z */
export const stone = (x, y, z, w, h, d, tone) =>
  tint(new T.BoxGeometry(w, h, d).translate(x + w / 2, y + h / 2, z + d / 2), tone);
