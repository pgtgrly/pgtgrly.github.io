/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of a volume: a mesh laid where the numbers in a grid go from below nought to above it. Buffers are kept and used again.
const EDGES = [];
for (let i = 0; i < 8; i++) for (let b = 0; b < 3; b++) if (!(i & (1 << b))) EDGES.push([i, i | (1 << b)]);

// which edges are cut for each of the 256 ways the corners can lie
const CUTS = Array.from({ length: 256 }, (_, m) =>
  Uint8Array.from(EDGES.flatMap(([a, b], e) => (((m >> a) & 1) !== ((m >> b) & 1) ? [e] : []))),
);
const A = Uint8Array.from(EDGES, (e) => e[0]);
const B = Uint8Array.from(EDGES, (e) => e[1]);

let pos = new Float32Array(3 * 40000);
let idx = new Uint32Array(6 * 80000);
let at = new Int32Array(0);
const more = (list, need) => {
  if (list.length >= need) return list;
  const big = new list.constructor(Math.max(need, list.length * 2));
  big.set(list);
  return big;
};

// g: the numbers, x first, then y, then z. top: nothing to look for above this row. Gives { pos, nor, idx }, new arrays of the right length
export function skin({ g, nx, ny, nz, min, cell }, top = ny) {
  const sy = nx;
  const sz = nx * ny;
  const off = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  if (at.length < g.length) at = new Int32Array(g.length);
  const high = Math.min(ny - 1, top);
  let n = 0;
  let q = 0;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < high; j++) {
      let c = j * sy + k * sz;
      for (let i = 0; i < nx - 1; i++, c++) {
        let m = 0;
        for (let o = 0; o < 8; o++) if (g[c + off[o]] < 0) m |= 1 << o;
        if (m === 0 || m === 255) {
          at[c] = -1;
          continue;
        }
        const cuts = CUTS[m];
        let [x, y, z] = [0, 0, 0];
        for (let e = 0; e < cuts.length; e++) {
          const a = A[cuts[e]];
          const b = B[cuts[e]];
          const va = g[c + off[a]];
          const t = va / (va - g[c + off[b]]);
          x += (a & 1) + t * ((b & 1) - (a & 1));
          y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          z += (a >> 2) + t * ((b >> 2) - (a >> 2));
        }
        if (n * 3 + 3 > pos.length) pos = more(pos, n * 3 + 3);
        pos[n * 3] = i + x / cuts.length;
        pos[n * 3 + 1] = j + y / cuts.length;
        pos[n * 3 + 2] = k + z / cuts.length;
        at[c] = n++;
      }
      at[c] = -1;
    }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (q + 6 > idx.length) idx = more(idx, q + 6);
    idx[q++] = a;
    idx[q++] = flip ? c : b;
    idx[q++] = flip ? b : c;
    idx[q++] = a;
    idx[q++] = flip ? d : c;
    idx[q++] = flip ? c : d;
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < high; j++) {
      let c = 1 + j * sy + k * sz;
      for (let i = 1; i < nx - 1; i++, c++) {
        const s = g[c] < 0;
        if (s !== g[c + 1] < 0) quad(at[c - sy - sz], at[c - sz], at[c], at[c - sy], !s);
        if (s !== g[c + sy] < 0) quad(at[c - 1 - sz], at[c - 1], at[c], at[c - sz], !s);
        if (s !== g[c + sz] < 0) quad(at[c - 1 - sy], at[c - sy], at[c], at[c - 1], !s);
      }
    }
  const P = new Float32Array(n * 3);
  const N = new Float32Array(n * 3);
  const read = (x, y, z) => {
    x = Math.max(0, Math.min(nx - 1.001, x));
    y = Math.max(0, Math.min(ny - 1.001, y));
    z = Math.max(0, Math.min(nz - 1.001, z));
    const [i, j, k] = [x | 0, y | 0, z | 0];
    const [u, v, w] = [x - i, y - j, z - k];
    const c = i + j * sy + k * sz;
    const p = (g[c] * (1 - u) + g[c + 1] * u) * (1 - v) + (g[c + sy] * (1 - u) + g[c + sy + 1] * u) * v;
    const d = c + sz;
    const r = (g[d] * (1 - u) + g[d + 1] * u) * (1 - v) + (g[d + sy] * (1 - u) + g[d + sy + 1] * u) * v;
    return p * (1 - w) + r * w;
  };
  for (let i = 0; i < n * 3; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    const a = read(x + 0.9, y, z) - read(x - 0.9, y, z);
    const b = read(x, y + 0.9, z) - read(x, y - 0.9, z);
    const c = read(x, y, z + 0.9) - read(x, y, z - 0.9);
    const l = Math.hypot(a, b, c) || 1;
    N[i] = a / l;
    N[i + 1] = b / l;
    N[i + 2] = c / l;
    P[i] = min[0] + x * cell;
    P[i + 1] = min[1] + y * cell;
    P[i + 2] = min[2] + z * cell;
  }
  return { pos: P, nor: N, idx: idx.slice(0, q) };
}
