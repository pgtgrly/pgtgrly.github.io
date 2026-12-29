/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From a list of parts to one shape for the graphics card: long edges cut short, so that water can bend them, and soft shade worked out beforehand.
import * as T from '../kit/three.min.js';
import { clamp } from '../kit/shape.js';

const LONG = 0.2; // no edge longer than this: a straight line has to be able to look bent
const N = 26; // cells along the box the shade is worked out in
const cell = (v) => clamp(Math.floor(((v + 1.05) / 2.1) * N), 0, N - 1);

// cut every edge that is too long in the middle. Two triangles that share an edge make the same cut, so no gaps open.
function refine(P, I, more) {
  for (let round = 0; round < 5; round++) {
    const cuts = new Map();
    const middle = (a, b) => {
      // The great majority of neighbours already fit. Neither remember
      // them in the edge table nor take a square root for the comparison.
      const x = P[a * 3] - P[b * 3],
        y = P[a * 3 + 1] - P[b * 3 + 1],
        z = P[a * 3 + 2] - P[b * 3 + 2];
      if (x * x + y * y + z * z < LONG * LONG - 1e-12 || Math.hypot(x, y, z) <= LONG) return -1;
      const key = a < b ? a * 1e6 + b : b * 1e6 + a;
      if (cuts.has(key)) return cuts.get(key);
      const at = more(a, b);
      cuts.set(key, at);
      return at;
    };
    let out;
    for (let k = 0; k < I.length; k += 3) {
      const [a, b, c] = [I[k], I[k + 1], I[k + 2]];
      const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
      const n = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!n) {
        out?.push(a, b, c);
        continue;
      }
      out ??= I.slice(0, k);
      if (n === 3) out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else if (n === 1) {
        if (ab >= 0) out.push(a, ab, c, ab, b, c);
        else if (bc >= 0) out.push(b, bc, a, bc, c, a);
        else out.push(c, ca, b, ca, a, b);
      } else if (ab < 0) out.push(c, ca, bc, ca, a, bc, a, b, bc);
      else if (bc < 0) out.push(a, ab, ca, ab, b, ca, b, c, ca);
      else out.push(b, bc, ab, bc, c, ab, c, a, ab);
    }
    if (!out) break;
    I = out;
  }
  return I;
}

// how open the sky is over every corner: a coarse grid says where something is, and a few short walks out of the corner ask it
const WAYS = [];
for (let i = 0; i < 12; i++) {
  const [y, a] = [1 - (i + 0.5) / 13, i * 2.39996];
  const r = Math.sqrt(1 - y * y);
  WAYS.push([Math.cos(a) * r, y, Math.sin(a) * r]);
}
function shade(P, Nn, I) {
  const full = new Uint8Array(N * N * N);
  const mark = (x, y, z) => (full[(cell(y) * N + cell(z)) * N + cell(x)] = 1);
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3];
    mark(
      (P[a] + P[b] + P[c]) / 3,
      (P[a + 1] + P[b + 1] + P[c + 1]) / 3,
      (P[a + 2] + P[b + 2] + P[c + 2]) / 3,
    );
    mark(P[a], P[a + 1], P[a + 2]);
  }
  const count = P.length / 3;
  const open = new Uint8Array(count);
  const step = 2.1 / N;
  for (let k = 0; k < count; k++) {
    const x = P[k * 3],
      y = P[k * 3 + 1],
      z = P[k * 3 + 2];
    const nx = Nn[k * 3],
      ny = Nn[k * 3 + 1],
      nz = Nn[k * 3 + 2];
    const sx = x + nx * step * 0.8,
      sy = y + ny * step * 0.8,
      sz = z + nz * step * 0.8;
    let sum = 0;
    for (let i = 0; i < WAYS.length; i++) {
      const ray = WAYS[i];
      const dx = ray[0] + nx * 1.1,
        dy = ray[1] * 0.6 + ny * 1.1,
        dz = ray[2] + nz * 1.1;
      const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const ux = dx / l,
        uy = dy / l,
        uz = dz / l;
      let seen = 1;
      for (let j = 1; j < 7; j++) {
        const d = step * (0.75 + j * 0.9);
        const u = sx + ux * d,
          v = sy + uy * d,
          w = sz + uz * d;
        if (Math.abs(u) > 1.04 || Math.abs(v) > 1.04 || Math.abs(w) > 1.04) break;
        // Already inside the sampling cube, no clamping is necessary.
        const a = Math.floor(((v + 1.05) / 2.1) * N),
          b = Math.floor(((w + 1.05) / 2.1) * N),
          c = Math.floor(((u + 1.05) / 2.1) * N);
        if (full[(a * N + b) * N + c]) {
          seen = j / 8;
          break;
        }
      }
      sum += seen;
    }
    open[k] = 255 * (0.16 + 0.84 * (sum / WAYS.length) ** 1.25);
  }
  return { open, full };
}

// the highest thing under every spot, for the snow to come to rest on
function tops(full) {
  const out = new Float32Array(N * N).fill(-0.5);
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++)
      for (let y = N - 1; y >= 0; y--)
        if (full[(y * N + z) * N + x]) {
          out[z * N + x] = ((y + 0.6) / N) * 2.1 - 1.05;
          break;
        }
  return (x, z) => out[cell(z) * N + cell(x)];
}

export function bake(tiny) {
  const { p, n, c, m } = tiny;
  const half = (list, size, a, b) => {
    for (let k = 0; k < size; k++) list.push((list[a * size + k] + list[b * size + k]) / 2);
  };
  const I = refine(p, tiny.i, (a, b) => {
    half(p, 3, a, b);
    half(n, 3, a, b);
    half(c, 4, a, b);
    half(m, 3, a, b);
    return p.length / 3 - 1;
  });
  const count = p.length / 3;
  const { open, full } = shade(p, n, I);
  const [N8, C8, M8] = [new Int8Array(count * 4), new Uint8Array(count * 4), new Uint8Array(count * 4)];
  for (let k = 0; k < count; k++) {
    const x = n[k * 3],
      y = n[k * 3 + 1],
      z = n[k * 3 + 2];
    const l = Math.hypot(x, y, z) || 1;
    for (let j = 0; j < 3; j++) {
      N8[k * 4 + j] = Math.round((n[k * 3 + j] / l) * 127);
      C8[k * 4 + j] = Math.round(Math.sqrt(clamp(c[k * 4 + j])) * 255);
      M8[k * 4 + j] = Math.round(clamp(m[k * 3 + j]) * 255);
    }
    C8[k * 4 + 3] = Math.round(clamp(c[k * 4 + 3] / 4) * 255);
    M8[k * 4 + 3] = open[k];
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('normal', new T.BufferAttribute(N8, 4, true));
  g.setAttribute('ink', new T.BufferAttribute(C8, 4, true));
  g.setAttribute('stuff', new T.BufferAttribute(M8, 4, true));
  g.setIndex(new T.BufferAttribute(count > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(), 1);
  return { shape: g, top: tops(full) };
}
