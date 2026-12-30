/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes from distance functions. A distance function says how far a point is from a surface; "nets" walks a grid
// and stitches a mesh where the sign flips. The ants' bodies and the whole nest are made this way.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, z) {
  // value noise, -1 to 1
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z);
  x -= X;
  y -= Y;
  z -= Z;
  const u = x * x * (3 - 2 * x),
    v = y * y * (3 - 2 * y),
    w = z * z * (3 - 2 * z);
  const a = mix(
      mix(hash(X, Y, Z), hash(X + 1, Y, Z), u),
      mix(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u),
      v,
    ),
    b = mix(
      mix(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u),
      mix(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u),
      v,
    );
  return mix(a, b, w) * 2 - 1;
}
// A survey samples the same x values along every row. Cache the two
// neighbouring lattice rows until the scan crosses an integer z. Use
// doubles and the same interpolation order as noise(), including its
// last multiply. The only rounding belongs in the final height grid.
function plane(xs, y) {
  const Y = Math.floor(y);
  y -= Y;
  const v = y * y * (3 - 2 * y);
  const ix = Int32Array.from(xs, Math.floor);
  const blend = xs.map((x, i) => {
    const t = x - ix[i];
    return t * t * (3 - 2 * t);
  });
  let at = -Infinity,
    a = new Float64Array(xs.length),
    b = new Float64Array(xs.length);
  function line(row, z) {
    for (let i = 0; i < row.length; i++) {
      const x = ix[i],
        u = blend[i];
      row[i] = mix(
        mix(hash(x, Y, z), hash(x + 1, Y, z), u),
        mix(hash(x, Y + 1, z), hash(x + 1, Y + 1, z), u),
        v,
      );
    }
  }
  return (z, out, gain) => {
    const Z = Math.floor(z);
    if (at !== Z) {
      if (Z === at + 1) [a, b] = [b, a];
      else line(a, Z);
      line(b, Z + 1);
      at = Z;
    }
    z -= Z;
    const w = z * z * (3 - 2 * z);
    for (let i = 0; i < out.length; i++) out[i] += gain * (mix(a[i], b[i], w) * 2 - 1);
  };
}

// With one layer this is a row of noise. Additional layers follow fbm().
export function surveyLine(xs, y, layers = 1) {
  const passes = [],
    heights = new Float64Array(xs.length);
  for (let i = 0; i < layers; i++) {
    passes.push(plane(xs, y));
    xs = xs.map((x) => x * 2.03 + 11.3);
    y = y * 2.03 + 5.7;
  }
  return (z) => {
    heights.fill(0);
    let gain = layers === 1 ? 1 : 0.5;
    for (const pass of passes) {
      pass(z, heights, gain);
      gain *= 0.5;
      z = z * 2.03 + 7.1;
    }
    return heights;
  };
}

export const fbm = (x, y, z, n = 4) => {
  let s = 0,
    a = 0.5;
  for (let i = 0; i < n; i++) {
    s += a * noise(x, y, z);
    a *= 0.5;
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 5.7;
    z = z * 2.03 + 7.1;
  }
  return s;
};

export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);
// Math.hypot does the same and takes twenty times as long
export const hypot = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
export const ball = (x, y, z, cx, cy, cz, r) => hypot(x - cx, y - cy, z - cz) - r;
export function egg(x, y, z, cx, cy, cz, a, b, c) {
  // ellipsoid
  x -= cx;
  y -= cy;
  z -= cz;
  const k0 = hypot(x / a, y / b, z / c),
    k1 = hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
export function bone(x, y, z, ax, ay, az, bx, by, bz, ra, rb) {
  // a capsule that tapers
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - mix(ra, rb, t);
}

// Naive surface nets. Returns { pos, nor, idx, grid }; "grid" can be sampled later by anything that walks on the surface.
export function nets(f, min, max, cell, { keep = false, grad = cell * 0.5 } = {}) {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1,
    ny = Math.ceil((max[1] - min[1]) / cell) + 1,
    nz = Math.ceil((max[2] - min[2]) / cell) + 1,
    g = new Float32Array(nx * ny * nz);
  for (let k = 0, n = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) g[n++] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
  return { ...stitch(g, nx, ny, nz, min, cell, f, grad), grid: keep ? { g, nx, ny, nz, min, cell } : null };
}
const EDGE = [];
for (let i = 0; i < 8; i++)
  for (let b = 0; b < 3; b++) {
    const j = i ^ (1 << b);
    if (i < j) EDGE.push([i, j]);
  }
export function stitch(g, nx, ny, nz, min, cell, f, grad) {
  const pos = [],
    idx = [],
    at = new Int32Array(nx * ny * nz).fill(-1),
    sx = 1,
    sy = nx,
    sz = nx * ny,
    off = Array.from({ length: 8 }, (_, i) => (i & 1) * sx + ((i >> 1) & 1) * sy + ((i >> 2) & 1) * sz);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const n = i + j * sy + k * sz;
        let m = 0;
        for (let c = 0; c < 8; c++) if (g[n + off[c]] < 0) m |= 1 << c;
        if (m === 0 || m === 255) continue;
        let X = 0,
          Y = 0,
          Z = 0,
          q = 0;
        for (const [a, b] of EDGE) {
          if (((m >> a) & 1) === ((m >> b) & 1)) continue;
          const va = g[n + off[a]],
            t = va / (va - g[n + off[b]]);
          X += (a & 1) + t * ((b & 1) - (a & 1));
          Y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          Z += (a >> 2) + t * ((b >> 2) - (a >> 2));
          q++;
        }
        at[n] = pos.length / 3;
        pos.push(min[0] + (i + X / q) * cell, min[1] + (j + Y / q) * cell, min[2] + (k + Z / q) * cell);
      }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const n = i + j * sy + k * sz,
          s = g[n] < 0;
        if (s !== g[n + sx] < 0) quad(at[n - sy - sz], at[n - sz], at[n], at[n - sy], !s);
        if (s !== g[n + sy] < 0) quad(at[n - sx - sz], at[n - sx], at[n], at[n - sz], !s);
        if (s !== g[n + sz] < 0) quad(at[n - sx - sy], at[n - sy], at[n], at[n - sx], !s);
      }
  const P = new Float32Array(pos),
    N = new Float32Array(pos.length),
    e = grad;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i],
      y = P[i + 1],
      z = P[i + 2];
    let a = f(x + e, y, z) - f(x - e, y, z),
      b = f(x, y + e, z) - f(x, y - e, z),
      c = f(x, y, z + e) - f(x, y, z - e);
    const l = hypot(a, b, c) || 1;
    N[i] = a / l;
    N[i + 1] = b / l;
    N[i + 2] = c / l;
  }
  return { pos: P, nor: N, idx: new Uint32Array(idx) };
}
// Read a kept grid between its points, and its slope: enough for an ant to stand on any wall.
export function sampler({ g, nx, ny, nz, min, cell }) {
  const at = (x, y, z) => {
    x = clamp((x - min[0]) / cell, 0, nx - 1.001);
    y = clamp((y - min[1]) / cell, 0, ny - 1.001);
    z = clamp((z - min[2]) / cell, 0, nz - 1.001);
    const i = x | 0,
      j = y | 0,
      k = z | 0,
      u = x - i,
      v = y - j,
      w = z - k,
      n = i + j * nx + k * nx * ny,
      a = nx,
      b = nx * ny;
    return mix(
      mix(mix(g[n], g[n + 1], u), mix(g[n + a], g[n + a + 1], u), v),
      mix(mix(g[n + b], g[n + b + 1], u), mix(g[n + a + b], g[n + a + b + 1], u), v),
      w,
    );
  };
  const h = cell * 0.6;
  return {
    at,
    slope(x, y, z, o) {
      const a = at(x + h, y, z) - at(x - h, y, z),
        b = at(x, y + h, z) - at(x, y - h, z),
        c = at(x, y, z + h) - at(x, y, z - h),
        l = hypot(a, b, c) || 1;
      o.x = a / l;
      o.y = b / l;
      o.z = c / l;
      return o;
    },
  };
}
