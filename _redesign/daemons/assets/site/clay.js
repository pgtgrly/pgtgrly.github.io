/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Figures the way they were made then: model it, light it, photograph it from every side, cut it to the palette, clean up the edges.
   A figure is a list of lumps. x is its right, y is where it looks, z is up; one unit is one pixel. */
import { R } from './pal.js';
const { hypot, min, max, abs, cos, sin, sqrt, round, floor } = Math;
export const turn = (yaw = 0, pitch = 0, roll = 0) => {
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    d = sin(pitch),
    e = cos(roll),
    f = sin(roll);
  return [
    a * e - b * d * f,
    -b * c,
    a * f + b * d * e,
    b * e + a * d * f,
    a * c,
    b * f - a * d * e,
    -c * f,
    d,
    c * e,
  ];
};
export class Clay {
  constructor() {
    this.p = [];
  }
  put(kind, o, mat, soft = 0) {
    this.p.push({ kind, mat, soft, cut: false, ...o });
    return this;
  }
  // an egg: middle, three radii, how it is turned
  egg(c, r, mat, soft = 0, rot = null) {
    return this.put(
      0,
      { c, r: typeof r === 'number' ? [r, r, r] : r, rot, R: max(...[].concat(r)) },
      mat,
      soft,
    );
  }
  // a limb: from a to b, thick to thin
  limb(a, b, ra, rb, mat, soft = 0) {
    const m = a.map((v, i) => (v + b[i]) / 2);
    return this.put(
      1,
      { c: m, a, b, ra, rb, R: hypot(...a.map((v, i) => v - b[i])) / 2 + max(ra, rb) },
      mat,
      soft,
    );
  }
  // several in a row
  limbs(pts, rs, mat, soft = 0) {
    for (let i = 0; i + 1 < pts.length; i++)
      this.limb(pts[i], pts[i + 1], rs[i], rs[i + 1], mat, i ? max(soft, rs[i] * 0.5) : soft);
    return this;
  }
  box(c, h, e, mat, rot = null, soft = 0) {
    return this.put(2, { c, h, e, rot, R: hypot(...h) }, mat, soft);
  }
  ring(c, R1, r, mat, rot = null, soft = 0) {
    return this.put(3, { c, q: R1, r1: r, rot, R: R1 + r }, mat, soft);
  }
  // a hole of that shape
  cut(kind, ...a) {
    this[kind](...a);
    this.p[this.p.length - 1].cut = true;
    return this;
  }
  // the same again on the other side
  both(f) {
    for (const s of [-1, 1]) f(s);
    return this;
  }
}
// The software camera visits each piece many times per pixel. Turn the
// modeller's different records into one shape and measure each limb once.
function prepare(p) {
  // Keep the same scalar fields for eggs, boxes, limbs and rings.
  // For a limb the origin is A and (u,v,w) points to B. Otherwise
  // the origin is the centre and (u,v,w) are the radii or half-spans.
  const limb = p.kind === 1,
    x = limb ? p.a[0] : p.c[0],
    y = limb ? p.a[1] : p.c[1],
    z = limb ? p.a[2] : p.c[2],
    radii = p.r || p.h,
    u = limb ? p.b[0] - x : radii ? radii[0] : p.q,
    v = limb ? p.b[1] - y : radii ? radii[1] : p.r1,
    w = limb ? p.b[2] - z : radii ? radii[2] : 0;
  return {
    kind: p.kind,
    mat: p.mat,
    cut: p.cut,
    soft: p.soft,
    rot: p.rot || null,
    x,
    y,
    z,
    u,
    v,
    w,
    edge: p.e || 0,
    base: p.ra || 0,
    change: limb ? p.rb - p.ra : 0,
    square: u * u + v * v + w * w || 1,
  };
}
function dist(p, x, y, z) {
  let X = x - p.x,
    Y = y - p.y,
    Z = z - p.z;
  const m = p.rot;
  if (m) {
    const a = m[0] * X + m[3] * Y + m[6] * Z,
      b = m[1] * X + m[4] * Y + m[7] * Z;
    Z = m[2] * X + m[5] * Y + m[8] * Z;
    X = a;
    Y = b;
  }
  const { u, v, w } = p;
  switch (p.kind) {
    case 0: {
      const a = X / u,
        b = Y / v,
        c = Z / w,
        k = sqrt(a * a + b * b + c * c);
      if (k < 1e-4) return -min(u, v, w);
      const q = sqrt((a / u) ** 2 + (b / v) ** 2 + (c / w) ** 2);
      return (k * (k - 1)) / q;
    }
    case 1: {
      const t = max(0, min(1, (X * u + Y * v + Z * w) / p.square));
      const a = X - u * t,
        b = Y - v * t,
        c = Z - w * t;
      return sqrt(a * a + b * b + c * c) - (p.base + p.change * t);
    }
    case 2: {
      const e = p.edge,
        a = abs(X) - u + e,
        b = abs(Y) - v + e,
        c = abs(Z) - w + e;
      return sqrt(max(a, 0) ** 2 + max(b, 0) ** 2 + max(c, 0) ** 2) + min(max(a, b, c), 0) - e;
    }
    default: {
      const q = sqrt(X * X + Z * Z) - u;
      return sqrt(q * q + Y * Y) - v;
    }
  }
}
let mat = null; // what the last measured point is made of
function field(L, x, y, z) {
  let d = 1e6,
    m = null,
    near = 1e6;
  for (let i = 0; i < L.length; i++) {
    const p = L[i];
    const q = dist(p, x, y, z);
    if (p.cut) {
      if (-q > d) {
        d = -q;
        m = p.mat;
      }
      continue;
    }
    if (q < near) {
      near = q;
      m = p.mat;
    }
    const k = p.soft;
    if (k > 0) {
      const h = max(k - abs(d - q), 0) / k;
      d = min(d, q) - h * h * k * 0.25;
    } else d = min(d, q);
  }
  mat = m;
  return d;
}
// paper tape: dark lines where it is wound, and holes that follow the winding
const punched = (x, y, z) => {
  const a = Math.atan2(x, y) * 5,
    q = z + a * 0.55,
    r = ((q % 5.2) + 5.2) % 5.2;
  return r < 0.7 ? -0.42 : abs(r - 2.9) < 0.7 && abs(((((a * 1.5) % 1) + 1) % 1) - 0.5) < 0.24 ? -0.6 : 0;
};
/* photograph it. yaw: how far the figure has turned; up: how far the camera looks down on it */
const KEY = [-0.48, -0.55, 0.68],
  RIM = [0.72, 0.5, 0.46];
export const lens = ({ yaw = 0, up = 0.1, key = KEY, rim = RIM } = {}) => {
  // the camera's own right, up and towards, in the figure's space; and both lamps
  const cy = cos(yaw),
    sy = sin(yaw),
    cu = cos(up),
    su = sin(up),
    Rx = [-cy, sy, 0],
    V = [sy * cu, cy * cu, su],
    U = [-sy * su, -cy * su, cu],
    to = (a) => {
      const q = [0, 1, 2].map((i) => Rx[i] * a[0] + V[i] * -a[1] + U[i] * a[2]),
        n = hypot(...q);
      return q.map((v) => v / n);
    };
  return { Rx, V, U, Lk: to(key), Lr: to(rim) };
};
export function shoot(
  clay,
  {
    yaw = 0,
    up = 0.1,
    size = 1,
    w = 96,
    h = 96,
    ox = w / 2,
    oy = h - 6,
    k = 1,
    key = KEY,
    rim = RIM,
    line = 0.3,
    ambient = 0.17,
    trim = true,
    shadow = true,
    compact = false,
  } = {},
) {
  const { Rx, V, U, Lk, Lr } = lens({ yaw, up, key, rim });
  const pieces = clay.p.map(prepare);
  const P = clay.p.map((p, i) => {
    const c = p.c;
    return {
      p: pieces[i],
      x: (c[0] * Rx[0] + c[1] * Rx[1] + c[2] * Rx[2]) * size + ox,
      y: oy - (c[0] * U[0] + c[1] * U[1] + c[2] * U[2]) * size,
      r: (p.R + p.soft) * size + 1.5,
    };
  });
  const hx = Lk[0] + V[0],
    hy = Lk[1] + V[1],
    hz = Lk[2] + V[2],
    hn = hypot(hx, hy, hz);
  const M = new Array(w * h).fill(null),
    T = new Float32Array(w * h),
    Z = new Float32Array(w * h).fill(-1e9),
    B = 8,
    far = 160,
    ms = new Array(4),
    // The low-power software path lights the centre of each sprite
    // pixel once. Keep occlusion, shadows and the final outline pass.
    SS = compact
      ? [[0.5, 0.5]]
      : [
          [0.25, 0.25],
          [0.75, 0.25],
          [0.25, 0.75],
          [0.75, 0.75],
        ];
  for (let by = 0; by < h; by += B)
    for (let bx = 0; bx < w; bx += B) {
      const L = [];
      for (const q of P) {
        const dx = max(bx - q.x, 0, q.x - bx - B),
          dy = max(by - q.y, 0, q.y - by - B);
        if (dx * dx + dy * dy < q.r * q.r) L.push(q.p);
      }
      if (!L.some((p) => !p.cut)) continue;
      for (let y = by; y < min(h, by + B); y++)
        for (let x = bx; x < min(w, bx + B); x++) {
          let n = 0,
            t = 0,
            z0 = 0,
            occ = -1,
            sh = 1;

          for (const [sx, sy2] of SS) {
            const X = (x + sx - ox) / size,
              Y = (oy - y - sy2) / size,
              ax = Rx[0] * X + U[0] * Y,
              ay = Rx[1] * X + U[1] * Y,
              az = Rx[2] * X + U[2] * Y;
            let s = -far,
              d = 0,
              hit = false;
            for (let i = 0; i < 64; i++) {
              d = field(L, ax - V[0] * s, ay - V[1] * s, az - V[2] * s);
              if (d < 0.06) {
                hit = true;
                break;
              }
              s += d * 0.92;
              if (s > far) break;
            }
            if (!hit) continue;
            const px = ax - V[0] * s,
              py = ay - V[1] * s,
              pz = az - V[2] * s,
              m = mat,
              e = 0.35;
            let a = field(L, px + e, py, pz) - field(L, px - e, py, pz),
              b = field(L, px, py + e, pz) - field(L, px, py - e, pz),
              c = field(L, px, py, pz + e) - field(L, px, py, pz - e);
            const q = hypot(a, b, c) || 1;
            a /= q;
            b /= q;
            c /= q;
            if (m.bump) {
              const [q, A] = m.bump,
                X = px * q,
                Y = py * q,
                Z = pz * q;
              a += noise3(X, Y, Z) * A;
              b += noise3(Y, Z, X) * A;
              c += noise3(Z, X, Y) * A;
            }
            ms[n++] = m;
            z0 -= s;
            if (m.lit) {
              continue;
            }
            if (occ < 0) {
              occ = 0;
              for (const r of [1.6, 4, 8])
                occ += max(0, r - field(L, px + a * r, py + b * r, pz + c * r)) / r;
              occ = max(0, 1 - occ * 0.42);
              if (shadow && a * Lk[0] + b * Lk[1] + c * Lk[2] > 0) {
                let st = 1.5;
                for (let i = 0; i < 8 && st < 36; i++) {
                  const g = field(
                    pieces,
                    px + a * 0.5 + Lk[0] * st,
                    py + b * 0.5 + Lk[1] * st,
                    pz + c * 0.5 + Lk[2] * st,
                  );
                  if (g < 0.15) {
                    sh = 0.22;
                    break;
                  }
                  st += max(1.2, g);
                }
              }
            }
            const lk = max(0, a * Lk[0] + b * Lk[1] + c * Lk[2]) * sh;
            const lr =
                max(0, a * Lr[0] + b * Lr[1] + c * Lr[2]) * (1 - max(0, a * V[0] + b * V[1] + c * V[2])),
              sp = max(0, (a * hx + b * hy + c * hz) / hn) ** (m.tight || 22) * (m.shine || 0);
            t +=
              ((ambient + 0.12 * c) * occ + lk * 0.62 + lr * 0.4) * (m.k || 1) +
              sp +
              (m.t || 0) +
              (m.blot ? noise3(px * m.blot[0], py * m.blot[0], pz * m.blot[0]) * m.blot[1] : 0) +
              (m.holes ? punched(px, py, pz) : 0);
          }
          if (n < (compact ? 1 : 2)) continue;
          const i = y * w + x;
          let best = ms[0],
            bc = 0,
            shaded = 0;
          for (let j = 0; j < n; j++) {
            const m = ms[j];
            if (!m.lit) shaded++;
            let c = 0;
            for (let a = 0; a < n; a++) if (ms[a] === m) c++;
            if (c > bc) {
              bc = c;
              best = m;
            }
          }
          M[i] = best;
          T[i] = t / max(1, shaded);
          Z[i] = z0 / n;
        }
    }
  return clean(M, T, Z, { w, h, ox, oy, line, k, trim });
}
/* clean up: a dark edge on the side away from the lamp, a line where one part stands in front of another, then the palette */
export function clean(M, T, Z, { w, h, ox, oy, line = 0.3, k = 1, trim = true }) {
  const d = new Uint8Array(w * h);
  let x0 = w,
    x1 = 0,
    y0 = h,
    y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        m = M[i];
      if (!m) continue;
      x0 = min(x0, x);
      x1 = max(x1, x);
      y0 = min(y0, y);
      y1 = max(y1, y);
      if (m.lit) {
        d[x * h + y] = m.lit;
        continue;
      }
      let t = T[i];
      const left = x && M[i - 1],
        right = x + 1 < w && M[i + 1],
        up = y && M[i - w],
        down = y + 1 < h && M[i + w],
        out = (right ? 0 : 1) + (down ? 0 : 1) + (left ? 0 : 0.55) + (up ? 0 : 0.3);
      t -= out * line * 0.5;
      if (
        (right && Z[i + 1] - Z[i] > 5) ||
        (left && Z[i - 1] - Z[i] > 5) ||
        (down && Z[i + w] - Z[i] > 5) ||
        (up && Z[i - w] - Z[i] > 5)
      )
        t -= line * 0.55;
      const v = t * k * 15 + (m.lo || 0),
        q = max(m.min ?? 1, min(m.max ?? 15, round(v)));
      d[x * h + y] = R[m.ramp] + q;
    }
  if (!trim || x1 < x0) return { w, h, ox, oy, d };
  if (x0 === 0 && y0 === 0 && x1 === w - 1 && y1 === h - 1) return { w, h, ox, oy, d };
  const W = x1 - x0 + 1,
    H = y1 - y0 + 1,
    o = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) {
    const start = (x + x0) * h + y0;
    o.set(d.subarray(start, start + H), x * H);
  }
  return { w: W, h: H, ox: ox - x0, oy: oy - y0, d: o };
}
// all eight sides; the far ones of an even-sided figure are the near ones in the mirror
export function round8(clay, o = {}, even = false) {
  const L = [];
  for (let i = 0; i < 8; i++) {
    const j = even && i > 4 ? 8 - i : i;
    L.push(
      j === i
        ? { img: shoot(clay, { ...o, yaw: (i * Math.PI) / 4 }), flip: false }
        : { img: L[j].img, flip: true },
    );
  }
  return L;
}
// smooth noise in a block of space, for skin and rust
const cell = (x, y, z) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - 0.5;
};
export const noise3 = (x, y, z) => {
  const a = floor(x),
    b = floor(y),
    c = floor(z),
    f = x - a,
    g = y - b,
    h = z - c,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    w = h * h * (3 - 2 * h),
    l = (p, q, t) => p + (q - p) * t;
  return l(
    l(l(cell(a, b, c), cell(a + 1, b, c), u), l(cell(a, b + 1, c), cell(a + 1, b + 1, c), u), v),
    l(
      l(cell(a, b, c + 1), cell(a + 1, b, c + 1), u),
      l(cell(a, b + 1, c + 1), cell(a + 1, b + 1, c + 1), u),
      v,
    ),
    w,
  );
};
