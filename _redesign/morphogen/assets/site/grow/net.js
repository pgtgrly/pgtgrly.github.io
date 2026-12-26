/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Meshes: one carved out of a distance function, and one that is a long tube.

/* ---------- a mesh from a distance function, looking only near the surface ---------- */
export function carve(f, lo, hi, cell, keep) {
  const B = 4,
    C = B + 1,
    nx = Math.ceil((hi[0] - lo[0]) / cell / B),
    ny = Math.ceil((hi[1] - lo[1]) / cell / B),
    nz = Math.ceil((hi[2] - lo[2]) / cell / B),
    at = new Int32Array(nx * ny * nz).fill(-1),
    blocks = [],
    near = cell * B * 0.5 * 1.7321 * 1.35;
  for (let k = 0; k < nz; k += 2)
    for (let j = 0; j < ny; j += 2)
      for (let i = 0; i < nx; i += 2) {
        // two at a time first
        if (
          Math.abs(f(lo[0] + (i + 1) * B * cell, lo[1] + (j + 1) * B * cell, lo[2] + (k + 1) * B * cell)) >
          near * 2
        )
          continue;
        for (let c = 0; c < 8; c++) {
          const a = i + (c & 1),
            b = j + ((c >> 1) & 1),
            d = k + (c >> 2);
          if (a >= nx || b >= ny || d >= nz) continue;
          if (
            keep &&
            !keep(lo[0] + (a + 0.5) * B * cell, lo[1] + (b + 0.5) * B * cell, lo[2] + (d + 0.5) * B * cell)
          )
            continue;
          if (
            Math.abs(
              f(lo[0] + (a + 0.5) * B * cell, lo[1] + (b + 0.5) * B * cell, lo[2] + (d + 0.5) * B * cell),
            ) > near
          )
            continue;
          const g = new Float32Array(C * C * C);
          let n = 0,
            m = 0;
          for (let z = 0; z < C; z++)
            for (let y = 0; y < C; y++)
              for (let x = 0; x < C; x++) {
                const q = f(
                  lo[0] + (a * B + x) * cell,
                  lo[1] + (b * B + y) * cell,
                  lo[2] + (d * B + z) * cell,
                );
                g[n++] = q;
                if (q < 0) m++;
              }
          if (!m || m === n) continue;
          at[a + b * nx + d * nx * ny] = blocks.length;
          blocks.push({ a, b, d, g, v: new Int32Array(B * B * B).fill(-1) });
        }
      }
  const P = [],
    I = [],
    off = Array.from({ length: 8 }, (_, i) => (i & 1) + ((i >> 1) & 1) * C + ((i >> 2) & 1) * C * C),
    E = [];
  for (let i = 0; i < 8; i++)
    for (let b = 0; b < 3; b++) {
      const j = i ^ (1 << b);
      if (i < j) E.push([i, j]);
    }
  for (const q of blocks)
    for (let z = 0; z < B; z++)
      for (let y = 0; y < B; y++)
        for (let x = 0; x < B; x++) {
          const n = x + y * C + z * C * C,
            g = q.g;
          let m = 0;
          for (let c = 0; c < 8; c++) if (g[n + off[c]] < 0) m |= 1 << c;
          if (!m || m === 255) continue;
          let X = 0,
            Y = 0,
            Z = 0,
            h = 0;
          for (const [a, b] of E) {
            if (((m >> a) & 1) === ((m >> b) & 1)) continue;
            const va = g[n + off[a]],
              t = va / (va - g[n + off[b]]);
            X += (a & 1) + t * ((b & 1) - (a & 1));
            Y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
            Z += (a >> 2) + t * ((b >> 2) - (a >> 2));
            h++;
          }
          q.v[x + y * B + z * B * B] = P.length / 3;
          P.push(
            lo[0] + (q.a * B + x + X / h) * cell,
            lo[1] + (q.b * B + y + Y / h) * cell,
            lo[2] + (q.d * B + z + Z / h) * cell,
          );
        }
  const id = (x, y, z) => {
    if (x < 0 || y < 0 || z < 0) return -1;
    const a = x >> 2,
      b = y >> 2,
      d = z >> 2;
    if (a >= nx || b >= ny || d >= nz) return -1;
    const k = at[a + b * nx + d * nx * ny];
    return k < 0 ? -1 : blocks[k].v[(x & 3) + (y & 3) * B + (z & 3) * B * B];
  };
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d);
  };
  for (const q of blocks)
    for (let z = 0; z < B; z++)
      for (let y = 0; y < B; y++)
        for (let x = 0; x < B; x++) {
          const n = x + y * C + z * C * C,
            g = q.g,
            s = g[n] < 0,
            i = q.a * B + x,
            j = q.b * B + y,
            k = q.d * B + z;
          if (s !== g[n + 1] < 0)
            quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !s);
          if (s !== g[n + C] < 0)
            quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !s);
          if (s !== g[n + C * C] < 0)
            quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !s);
        }
  return { P: new Float32Array(P), I: new Uint32Array(I) };
}

// a straight tube, ring after ring, as wide and as high as it should be at each place
export function tube({ L, n, m, w, h, bump }) {
  const P = new Float32Array(n * m * 3),
    I = new Uint32Array((n - 1) * m * 6);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1),
      a = w(s),
      b = h(s);
    for (let j = 0; j < m; j++) {
      const t = (j / m) * Math.PI * 2,
        q = (i * m + j) * 3,
        e = bump(s, t);
      P[q] = s;
      P[q + 1] = Math.cos(t) * a * e;
      P[q + 2] = Math.sin(t) * b * e;
      if (i < n - 1) {
        const A = i * m + j,
          B = i * m + ((j + 1) % m);
        I.set([A, A + m, B + m, A, B + m, B], k);
        k += 6;
      }
    }
  }
  return { P, I };
}
export const roundTube =
  ({ w, h, bump }) =>
  (x, y, z) => {
    const s = Math.max(0, x),
      k = bump(s, Math.atan2(z / h(s), y / w(s))),
      a = w(s) * k,
      b = h(s) * k;
    return (Math.hypot(y / a, z / b) - 1) * Math.min(a, b);
  };
