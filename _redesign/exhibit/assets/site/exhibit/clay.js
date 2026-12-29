/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Modelling: soft bodies are put together from blended lumps, then a skin of small squares is pulled over them.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  TAU = Math.PI * 2;
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (x, y, z) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, z) {
  // smooth, 0 to 1
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z);
  x -= X;
  y -= Y;
  z -= Z;
  x = x * x * (3 - 2 * x);
  y = y * y * (3 - 2 * y);
  z = z * z * (3 - 2 * z);
  const a = hash(X, Y, Z),
    b = hash(X + 1, Y, Z),
    c = hash(X, Y + 1, Z),
    d = hash(X + 1, Y + 1, Z),
    e = hash(X, Y, Z + 1),
    f = hash(X + 1, Y, Z + 1),
    g = hash(X, Y + 1, Z + 1),
    h = hash(X + 1, Y + 1, Z + 1),
    p = a + (b - a) * x,
    q = c + (d - c) * x,
    r = e + (f - e) * x,
    s = g + (h - g) * x,
    u = p + (q - p) * y,
    v = r + (s - r) * y;
  return u + (v - u) * z;
}
export const fbm = (x, y, z) =>
  noise(x, y, z) * 0.57 +
  noise(x * 2.1 + 5, y * 2.1 + 9, z * 2.1 + 3) * 0.28 +
  noise(x * 4.3 + 1, y * 4.3 + 7, z * 4.3 + 2) * 0.15;
export const unit = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const turnXYZ = (x = 0, y = 0, z = 0) => {
  const a = Math.cos(x),
    b = Math.sin(x),
    c = Math.cos(y),
    d = Math.sin(y),
    e = Math.cos(z),
    f = Math.sin(z);
  return [
    c * e,
    a * f + b * d * e,
    b * f - a * d * e,
    -c * f,
    a * e - b * d * f,
    b * e + a * d * f,
    d,
    -b * c,
    a * c,
  ];
}; // three columns
export function curve(pts, n) {
  // a smooth line through points of any size
  const out = [],
    m = pts.length - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[i],
      c = pts[i + 1],
      d = pts[Math.min(m, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        b.map(
          (v, k) =>
            0.5 *
            (2 * v +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t2 +
              (3 * v - a[k] - 3 * c[k] + d[k]) * t3),
        ),
      );
    }
  }
  out.push([...pts[m]]);
  return out;
}

// a body: lumps added and taken away, each held by a bone
export class Body {
  constructor(k = 0.03) {
    this.k = k;
    this.p = [];
    this.after = null;
  }
  egg(c, r, o = {}) {
    const m = o.turn ? turnXYZ(...o.turn) : [1, 0, 0, 0, 1, 0, 0, 0, 1];
    this.p.push({ kind: 0, c, r, m, k: o.k ?? this.k, cut: !!o.cut, bone: o.bone | 0, tag: o.tag | 0 });
    return this;
  }
  limb(pts, o = {}) {
    // points are [x, y, z, thickness]
    const l = o.fine ? curve(pts, o.fine) : pts;
    for (let i = 0; i + 1 < l.length; i++) {
      const a = l[i],
        b = l[i + 1],
        y = sub(b, a),
        h = Math.hypot(...y);
      if (h < 1e-6) continue;
      const Y = unit(y),
        flatDir = o.across || (Math.abs(Y[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]),
        X = unit(cross(Y, flatDir)),
        Z = cross(X, Y);
      this.p.push({
        kind: 1,
        c: a,
        h,
        ra: a[3],
        rb: b[3],
        flat: o.flat ?? 1,
        m: [...X, ...Y, ...Z],
        k: i ? Math.min(o.k ?? this.k, 0.5 * Math.min(a[3], b[3]) + 0.004) : (o.k ?? this.k),
        cut: !!o.cut,
        bone:
          (o.bones
            ? o.bones[Math.min(o.bones.length - 1, Math.floor((i / (l.length - 1)) * o.bones.length))]
            : o.bone) | 0,
        tag: o.tag | 0,
      });
    }
    return this;
  }
  trunk(rows, o = {}) {
    // a coat or a pear: [height, half width, half depth, forward], smooth between
    const l = curve(rows, 8),
      y0 = l[0][0],
      y1 = l[l.length - 1][0];
    this.p.push({
      kind: 2,
      l,
      y0,
      y1,
      pow: o.pow ?? 2.3,
      k: o.k ?? this.k,
      cut: false,
      bone: o.bone | 0,
      bones: o.bones,
      tag: o.tag | 0,
    });
    return this;
  }
  one(p, x, y, z) {
    if (p.kind === 2) {
      const l = p.l,
        n = l.length - 1;
      let i = 0,
        lo = 0,
        hi = n;
      const yy = clamp(y, p.y0, p.y1);
      while (hi - lo > 1) {
        i = (lo + hi) >> 1;
        if (l[i][0] <= yy) lo = i;
        else hi = i;
      }
      const a = l[lo],
        b = l[hi],
        t = (yy - a[0]) / (b[0] - a[0] || 1),
        w = mix(a[1], b[1], t),
        d = mix(a[2], b[2], t),
        f = mix(a[3], b[3], t),
        q = p.pow,
        e = Math.pow(Math.pow(Math.abs(x) / w, q) + Math.pow(Math.abs(z - f) / d, q), 1 / q);
      let s =
        (e - 1) * Math.min(w, d) * (e > 1 ? Math.min(1.5, 0.6 + (0.4 * Math.max(w, d)) / Math.min(w, d)) : 1);
      const over = Math.abs(y - yy);
      return over > 0 ? Math.hypot(Math.max(0, s), over) : s;
    }
    const c = p.c,
      m = p.m,
      X = x - c[0],
      Y = y - c[1],
      Z = z - c[2],
      a = m[0] * X + m[1] * Y + m[2] * Z,
      b = m[3] * X + m[4] * Y + m[5] * Z,
      e = m[6] * X + m[7] * Y + m[8] * Z;
    if (p.kind === 0) {
      const r = p.r,
        u = a / r[0],
        v = b / r[1],
        w = e / r[2],
        k0 = Math.sqrt(u * u + v * v + w * w);
      if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]);
      const u2 = u / r[0],
        v2 = v / r[1],
        w2 = w / r[2];
      return (k0 * (k0 - 1)) / Math.sqrt(u2 * u2 + v2 * v2 + w2 * w2);
    }
    const t = clamp(b / p.h),
      g = b - t * p.h,
      f = e / p.flat;
    return (
      (Math.sqrt(a * a + g * g + f * f) - (p.ra + (p.rb - p.ra) * t)) * Math.min(1, 0.35 + 0.65 * p.flat)
    );
  }
  // Enclose each piece in a sphere. Outside it, distance grows at
  // least at the ratio of the shortest axis to the longest. An
  // entire piece beyond the current surface and blend radius cannot
  // affect this sample. The trunk has no simple bound and always runs.
  bounds() {
    const limits = new Float64Array(this.p.length * 5);
    for (let i = 0; i < this.p.length; i++) {
      const p = this.p[i],
        k = i * 5;
      if (p.kind === 2) {
        limits[k + 3] = Infinity;
        continue;
      }
      const h = p.kind === 1 ? p.h * 0.5 : 0;
      for (let j = 0; j < 3; j++) limits[k + j] = p.c[j] + p.m[3 + j] * h;
      if (p.kind === 1) {
        const spread = Math.max(1, p.flat);
        limits[k + 3] = h + Math.max(p.ra, p.rb) * spread + 1e-7;
        limits[k + 4] = spread / Math.min(1, 0.35 + 0.65 * p.flat);
      } else {
        const r = Math.max(...p.r);
        limits[k + 3] = r + 1e-7;
        limits[k + 4] = r / Math.min(...p.r);
      }
    }
    return (this.limits = limits);
  }
  beyond(j, x, y, z, d) {
    const a = this.limits,
      k = 5 * j;
    const dx = x - a[k],
      dy = y - a[k + 1],
      dz = z - a[k + 2];
    const radius = a[k + 3] + Math.max(0, d) * a[k + 4];
    return dx * dx + dy * dy + dz * dz > radius * radius;
  }
  at(x, y, z) {
    if (!this.limits || this.limits.length !== 5 * this.p.length) this.bounds();
    let d = 1e3;
    for (let i = 0; i < this.p.length; i++) {
      const p = this.p[i];
      if (this.beyond(i, x, y, z, (p.cut ? -d : d) + p.k)) continue;
      const e = this.one(p, x, y, z),
        k = p.k;
      if (p.cut) {
        const f = -e,
          h = Math.max(0, k - Math.abs(d - f));
        d = Math.max(d, f) + (h * h) / (4 * k);
      } else {
        const h = Math.max(0, k - Math.abs(d - e));
        d = Math.min(d, e) - (h * h) / (4 * k);
      }
    }
    return this.after ? this.after(x, y, z, d) : d;
  }
  // which bones hold this point, and how firmly
  held(x, y, z, soft) {
    let lo = 1e9;
    const w = new Map();
    if (!this.limits || this.limits.length !== 5 * this.p.length) this.bounds();
    for (let i = 0; i < this.p.length; i++) {
      const p = this.p[i];
      if (!p.cut) {
        p.e = this.beyond(i, x, y, z, lo + soft * 4.61) ? Infinity : this.one(p, x, y, z);
        if (p.e < lo) lo = p.e;
      }
    }
    for (const p of this.p)
      if (!p.cut) {
        let v = Math.exp(-(p.e - lo) / soft);
        if (v < 0.01) continue;
        if (p.bones) {
          // a trunk hands over from bone to bone as it rises: [[height, bone], …]
          const b = p.bones;
          let i = 0;
          while (i < b.length - 1 && y > b[i + 1][0]) i++;
          if (i === b.length - 1 || y <= b[0][0]) w.set(b[i][1], (w.get(b[i][1]) || 0) + v);
          else {
            const t = smooth(b[i][0], b[i + 1][0], y);
            w.set(b[i][1], (w.get(b[i][1]) || 0) + v * (1 - t));
            w.set(b[i + 1][1], (w.get(b[i + 1][1]) || 0) + v * t);
          }
        } else w.set(p.bone, (w.get(p.bone) || 0) + v);
      }
    return [...w].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }
  near(x, y, z) {
    let lo = 1e9,
      t = 0;
    for (const p of this.p)
      if (!p.cut) {
        const e = this.one(p, x, y, z);
        if (e < lo) {
          lo = e;
          t = p.tag;
        }
      }
    return t;
  }
}

// pull a skin over a body. `paint(x, y, z, n, ao)` gives [r, g, b, gloss, thin, fuzz, cloth]; `shade(x, y, z)` is everything that can keep light away
export function skin(body, box, cell, paint, o = {}) {
  const [x0, y0, z0, x1, y1, z1] = box,
    nx = Math.ceil((x1 - x0) / cell) + 1,
    ny = Math.ceil((y1 - y0) / cell) + 1,
    nz = Math.ceil((z1 - z0) / cell) + 1,
    G = new Float32Array(nx * ny * nz).fill(1),
    B = 6,
    half = B * cell * 0.87 * 1.35,
    live = [],
    d = (x, y, z) => body.at(x, y, z);
  const ID = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B)
      for (let i = 0; i < nx; i += B) {
        const c = d(x0 + (i + B / 2) * cell, y0 + (j + B / 2) * cell, z0 + (k + B / 2) * cell),
          e = Math.min(nz, k + B),
          f = Math.min(ny, j + B),
          g = Math.min(nx, i + B);
        if (Math.abs(c) > half) {
          if (c < 0)
            for (let c_ = k; c_ < e; c_++) for (let b = j; b < f; b++) G.fill(-1, ID(i, b, c_), ID(g, b, c_));
          continue;
        }
        live.push([i, j, k]);
        for (let c_ = k; c_ < e; c_++)
          for (let b = j; b < f; b++)
            for (let a = i; a < g; a++) G[ID(a, b, c_)] = d(x0 + a * cell, y0 + b * cell, z0 + c_ * cell);
      }
  const at = new Map(),
    P = [],
    tri = [],
    OFF = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1],
    EDGE = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];
  const each = (f) => {
    for (const [i, j, k] of live)
      for (let c = Math.max(0, k - 1); c < Math.min(nz - 1, k + B); c++)
        for (let b = Math.max(0, j - 1); b < Math.min(ny - 1, j + B); b++)
          for (let a = Math.max(0, i - 1); a < Math.min(nx - 1, i + B); a++) f(a, b, c, ID(a, b, c));
  };
  each((i, j, k, id) => {
    if (at.has(id)) return;
    let m = 0;
    for (let q = 0; q < 8; q++) if (G[id + OFF[q]] < 0) m |= 1 << q;
    if (m === 0 || m === 255) return;
    let sx = 0,
      sy = 0,
      sz = 0,
      n = 0;
    for (const [a, b] of EDGE)
      if (((m >> a) & 1) !== ((m >> b) & 1)) {
        const u = G[id + OFF[a]],
          v = G[id + OFF[b]],
          t = u / (u - v);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t;
        sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
        sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
        n++;
      }
    at.set(id, P.length / 3);
    P.push(x0 + (i + sx / n) * cell, y0 + (j + sy / n) * cell, z0 + (k + sz / n) * cell);
  });
  const quad = (a, b, c, e, flip) => {
    if (a === undefined || b === undefined || c === undefined || e === undefined) return;
    if (flip) tri.push(a, c, b, a, e, c);
    else tri.push(a, b, c, a, c, e);
  };
  for (const id of at.keys()) {
    const s = G[id] < 0,
      i = id % nx,
      j = Math.floor(id / nx) % ny,
      k = Math.floor(id / nx / ny);
    if (j && k && s !== G[id + 1] < 0)
      quad(at.get(id), at.get(id - nx), at.get(id - nx - nx * ny), at.get(id - nx * ny), s);
    if (i && k && s !== G[id + nx] < 0)
      quad(at.get(id), at.get(id - nx * ny), at.get(id - nx * ny - 1), at.get(id - 1), s);
    if (i && j && s !== G[id + nx * ny] < 0)
      quad(at.get(id), at.get(id - 1), at.get(id - 1 - nx), at.get(id - nx), s);
  }
  const n = P.length / 3,
    V = new ArrayBuffer(n * 32),
    F = new Float32Array(V),
    C = new Uint8Array(V),
    I = new Int8Array(V),
    e = cell * 0.55,
    shade = o.shade || d,
    soft = o.soft || 0.03;
  for (let q = 0; q < n; q++) {
    let x = P[q * 3],
      y = P[q * 3 + 1],
      z = P[q * 3 + 2];
    const a = d(x + e, y - e, z - e),
      b = d(x - e, y - e, z + e),
      c = d(x - e, y + e, z - e),
      f = d(x + e, y + e, z + e);
    let N = unit([a - b - c + f, -a - b + c + f, -a + b - c + f]);
    const s = (a + b + c + f) / 4;
    x -= N[0] * s * 0.8;
    y -= N[1] * s * 0.8;
    z -= N[2] * s * 0.8;
    let ao = 0;
    for (const [h, w] of o.reach || [
      [0.02, 0.8],
      [0.06, 0.9],
      [0.15, 0.8],
    ])
      ao += (Math.max(0, h - shade(x + N[0] * h, y + N[1] * h, z + N[2] * h)) / h) * w;
    ao = Math.exp(-ao * 1.15);
    const L = paint(x, y, z, N, ao),
      w = body.held(x, y, z, soft),
      O = q * 32;
    if (L[8]) N = L[8];
    F[q * 8] = x;
    F[q * 8 + 1] = y;
    F[q * 8 + 2] = z;
    I[O + 12] = N[0] * 127;
    I[O + 13] = N[1] * 127;
    I[O + 14] = N[2] * 127;
    I[O + 15] = ao * 127;
    for (let r = 0; r < 4; r++) C[O + 16 + r] = clamp(L[r]) * 255;
    let sum = 0;
    for (const u of w) sum += u[1];
    let left = 255;
    for (let r = 0; r < 4; r++) {
      const v = w[r] ? (r === w.length - 1 ? left : Math.min(left, Math.round((w[r][1] / sum) * 255))) : 0;
      left -= v;
      C[O + 20 + r] = v;
      C[O + 24 + r] = w[r] ? w[r][0] : 0;
    }
    C[O + 28] = clamp(L[4] ?? 0) * 255;
    C[O + 29] = clamp(L[5] ?? 0) * 255;
    C[O + 30] = L[6] | 0;
    C[O + 31] = clamp(L[7] ?? 0) * 255;
  }
  return { v: V, i: new Uint32Array(tri), n };
}
