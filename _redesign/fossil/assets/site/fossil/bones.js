/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that lies in the ground, sculpted from distance functions and curves. +y runs along a bone, +z points up out of the trench.
import * as T from '../kit/three.min.js';
import {
  clamp,
  mix,
  smooth,
  smin,
  smax,
  egg,
  bone as cap,
  ball as orb,
  fbm,
  rng,
  TAU,
} from '../kit/shape.js';
import { geo, at, join, blob, paint, pipe } from '../kit/geo.js';

// what a surface is made of, read by the shader in look.js
export const K = {
  plain: 0,
  bone: 1,
  rust: 2,
  wood: 3,
  amber: 4,
  hair: 5,
  string: 6,
  enamel: 7,
  shell: 8,
  steel: 9,
  cloth: 10,
  carbon: 11,
  rubber: 12,
};
const PI = Math.PI;

// a tube through f(t) whose thickness is r(t, a)
export function tube(f, r, n, m, { flat = 1, up = [0, 0, 1] } = {}) {
  const P = [],
    I = [],
    a = new T.Vector3(),
    b = new T.Vector3(),
    t = new T.Vector3(),
    U = new T.Vector3(...up),
    s = new T.Vector3(),
    u = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      p = f(k);
    a.set(...f(Math.min(1, k + 0.002)));
    b.set(...f(Math.max(0, k - 0.002)));
    t.subVectors(a, b).normalize();
    s.crossVectors(t, U).normalize();
    u.crossVectors(s, t);
    for (let j = 0; j <= m; j++) {
      const q = (j / m) * TAU,
        R = r(k, q),
        c = Math.cos(q) * R,
        d = Math.sin(q) * R * flat;
      P.push(p[0] + s.x * c + u.x * d, p[1] + s.y * c + u.y * d, p[2] + s.z * c + u.z * d);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const o = i * (m + 1) + j,
        q = o + m + 1;
      I.push(o, o + 1, q, o + 1, q + 1, q);
    }
  const g = geo(P, null, I);
  const N = g.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const A = i * (m + 1),
      B = A + m,
      x = N.getX(A) + N.getX(B),
      y = N.getY(A) + N.getY(B),
      z = N.getZ(A) + N.getZ(B),
      l = Math.hypot(x, y, z) || 1;
    N.setXYZ(A, x / l, y / l, z / l);
    N.setXYZ(B, x / l, y / l, z / l);
  }
  return g;
}
// low things that only need a top: f(x, y) is the height, below zero there is nothing
export function relief(w, h, n, f) {
  const m = Math.round((n * h) / w),
    P = [],
    I = [],
    z = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * w,
        y = (j / m - 0.5) * h,
        v = f(x, y);
      z.push(v);
      P.push(x, y, Math.max(v, -0.5));
    }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      if (z[a] <= 0 && z[a + 1] <= 0 && z[b] <= 0 && z[b + 1] <= 0) continue;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return geo(P, null, I);
}

// a long bone from 0 to len: a shaft with a slight bow, a round head set to one side, two knuckles at the foot
export function long(len, r, seed = 1, cell = r / 4.4) {
  const o = rng(seed * 71),
    bow = (o() - 0.5) * r * 0.55,
    side = o() < 0.5 ? -1 : 1,
    thin = 0.56 + o() * 0.07;
  const f = (x, y, z) => {
    const t = clamp(y / len),
      c = bow * Math.sin(PI * t),
      rr = r * (thin + 0.3 * Math.pow(Math.abs(2 * t - 1), 2.6)),
      yy = Math.max(-y + r * 0.7, y - (len - r * 0.7), 0);
    let d = Math.hypot(x - c, z * 1.08, yy) - rr;
    d = smin(d, orb(x, y, z, side * r * 0.56, len - r * 0.34, r * 0.06, r * 0.7), r * 0.42);
    d = smin(d, egg(x, y, z, -side * r * 0.5, len - r * 0.66, 0, r * 0.52, r * 0.72, r * 0.5), r * 0.4);
    d = smin(d, egg(x, y, z, r * 0.5, r * 0.42, 0, r * 0.56, r * 0.74, r * 0.66), r * 0.34);
    d = smin(d, egg(x, y, z, -r * 0.5, r * 0.42, 0, r * 0.56, r * 0.74, r * 0.66), r * 0.34);
    d = smax(d, -cap(x, y, z, 0, -r * 0.5, r * 0.62, 0, r * 0.9, r * 0.5, r * 0.2, r * 0.12), r * 0.2);
    return d + fbm((x * 0.9) / r, (y * 0.5) / r, (z * 0.9) / r + seed * 9, 3) * r * 0.07;
  };
  return blob(f, [-r * 1.5, -r * 0.7, -r * 0.95], [r * 1.5, len + r * 0.7, r * 0.95], cell);
}
// one vertebra from above, about 2 across and a little under 1 long
const verts = new Map();
export function vertebra(cell = 0.078) {
  if (verts.has(cell)) return verts.get(cell).clone();
  const f = (x, y, z) => {
    const X = Math.abs(x);
    let d = Math.hypot(x, z * 1.05) - (0.36 + 0.5 * y * y);
    d = smax(d, Math.abs(y) - 0.37, 0.1);
    d = smin(d, cap(X, y, z, 0.2, 0.08, 0.08, 0.92, -0.2, 0.02, 0.21, 0.1), 0.16);
    d = smin(d, cap(X, y, z, 0.24, 0.34, 0.26, 0.32, -0.44, 0.28, 0.13, 0.1), 0.1);
    d = smin(d, cap(x, y, z, 0, 0.22, 0.4, 0, -0.34, 0.62, 0.1, 0.075), 0.12);
    return smax(d, -egg(X, y, z, 0.27, -0.1, 0.42, 0.1, 0.13, 0.16), 0.08);
  };
  const g = blob(f, [-1.1, -0.62, -0.5], [1.1, 0.52, 0.78], cell);
  verts.set(cell, g);
  return g.clone();
}
// ribs and other curved thin bones
export const rib = (pts, r, n = 18, m = 7) =>
  pipe(pts, (t) => r * (1.15 - 0.75 * t) * (1 + 0.25 * Math.exp(-t * 14)), m, n);

// a skull seen from above, snout along +y, one long
export function skull(teeth = true, cell = 0.0165) {
  const f = (x, y, z) => {
    const X = Math.abs(x);
    let d = egg(x, y, z, 0, 0, 0, 0.19, 0.2, 0.12);
    d = smin(d, cap(x, y, z * 1.25, 0, 0.12, 0.01, 0, 0.72, -0.02, 0.15, 0.055), 0.08);
    d = smin(d, cap(X, y, z, 0.1, 0.2, 0, 0.23, -0.13, -0.02, 0.05, 0.062), 0.05);
    d = smin(d, cap(x, y, z, 0, 0.2, 0.1, 0, 0.6, 0.045, 0.03, 0.02), 0.05);
    d = smin(d, egg(x, y, z, 0, 0.75, -0.02, 0.075, 0.05, 0.045), 0.03);
    d = smin(d, orb(x, y, z, 0, -0.21, -0.01, 0.05), 0.05);
    d = smax(d, -egg(X, y, z, 0.105, 0.19, 0.1, 0.052, 0.078, 0.13), 0.03);
    d = smax(d, -egg(X, y, z, 0.14, -0.02, 0.1, 0.045, 0.085, 0.12), 0.03);
    d = smax(d, -egg(X, y, z, 0.07, 0.39, 0.08, 0.022, 0.07, 0.08), 0.02);
    d = smax(d, -egg(X, y, z, 0.032, 0.745, 0.04, 0.014, 0.02, 0.04), 0.012);
    return d;
  };
  const g = [blob(f, [-0.34, -0.3, -0.16], [0.34, 0.84, 0.17], cell)];
  if (teeth)
    for (const s of [-1, 1])
      for (let i = 0; i < 13; i++) {
        const t = i / 12,
          y = 0.3 + t * 0.46,
          w = mix(0.135, 0.062, t) * (1 - 0.1 * Math.sin(t * 3));
        const c = new T.ConeGeometry(0.0125, 0.062 * (1 - 0.3 * t), 6, 1);
        g.push(at(c, s * (w + 0.022), y, -0.02, 0, 0, s * (-PI / 2 - 0.35), 1));
      }
  return join(g);
}
// a lower jaw, wide open: the letter V
export function mandible(w, h, r, cell = r / 4.2) {
  const arm = (s) => {
      const A = [(s * w) / 2, h - r * 0.3, r * 0.1],
        B = [s * w * 0.27, h * 0.46, 0],
        C = [s * r * 0.32, r * 0.5, -r * 0.05],
        P = (t) =>
          [0, 1, 2].map((i) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * (B[i] + s * 0) + t * t * C[i]);
      return P;
    },
    out = [];
  for (const s of [-1, 1]) {
    const P = arm(s);
    const f = (x, y, z) => {
      let d = 1e9;
      for (let i = 0; i < 14; i++) {
        const a = P(i / 14),
          b = P((i + 1) / 14),
          ra = r * mix(0.98, 0.66, i / 14),
          rb = r * mix(0.98, 0.66, (i + 1) / 14);
        d = Math.min(d, cap(x, y, z * 1.15, a[0], a[1], a[2], b[0], b[1], b[2], ra * 0.8, rb * 0.8));
      }
      d = smin(
        d,
        egg(x, y, z, s * (w / 2 + r * 0.1), h + r * 0.05, r * 0.1, r * 0.95, r * 0.55, r * 0.62),
        r * 0.4,
      );
      d = smax(d, -egg(x, y, z, s * w * 0.4, h * 0.76, r * 0.7, r * 0.24, r * 1.3, r * 0.5), r * 0.2);
      return d + fbm((x * 0.8) / r, (y * 0.5) / r, z / r + s * 5, 3) * r * 0.06;
    };
    out.push(
      blob(
        f,
        [Math.min((s * w) / 2 + s * r * 1.4, s * r * -0.9), -r * 0.6, -r],
        [Math.max((s * w) / 2 + s * r * 1.4, s * r * -0.9), h + r * 0.8, r],
        cell,
      ),
    );
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = 0.3 + (i / n) * 0.66,
        p = P(t),
        q = P(t + 0.01),
        a = Math.atan2(q[1] - p[1], q[0] - p[0]),
        l = r * (1.02 - (0.34 * Math.abs(i - 5)) / 5) * (i % 3 === 1 ? 1.25 : 1);
      out.push(
        at(
          new T.ConeGeometry(r * 0.235, l, 8, 3).translate(0, l * 0.5, 0),
          p[0],
          p[1],
          r * 0.5,
          0.82,
          0,
          a + (s < 0 ? 0 : PI),
          1,
        ),
      );
    }
  }
  return out;
}
// a coiled shell with ribs
export function ammonite(R, { turns = 3.4, ribs = 34, open = 0.3, sides = 14 } = {}) {
  const b = 0.2,
    end = turns * TAU,
    rho = (t) => R * 0.7 * Math.exp(-b * (1 - t) * end * 0.8),
    f = (t) => {
      const a = t * end,
        q = rho(t);
      return [Math.cos(a) * q, Math.sin(a) * q, R * 0.02 + q * 0.05];
    };
  return tube(
    f,
    (t, q) => {
      const k = rho(t) * 0.43,
        a = t * end;
      return (
        k *
        (1 +
          (0.085 * Math.sin(((a * ribs) / TAU) * (1.6 - 0.6 * t)) + 0.03 * Math.sin(a * 1.6)) *
            (0.45 + 0.55 * Math.abs(Math.sin(q)))) *
        smooth(0, 0.02, t)
      );
    },
    460,
    sides,
    { flat: 0.92 },
  );
}
// an ammonite that grew out of its coil: the second G
export function hook(pts, r, ribs = 60) {
  const c = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(p[0], p[1], 0)),
      false,
      'centripetal',
    ),
    L = c.getLength();
  return tube(
    (t) => {
      const p = c.getPointAt(clamp(t, 0, 1));
      return [p.x, p.y, r * 0.15];
    },
    (t, q) => {
      const grow = 0.34 + 0.76 * Math.pow(smooth(-0.05, 1.05, t), 0.8),
        lip = 1 + 0.16 * smooth(0.965, 0.995, t);
      return (
        r *
        grow *
        lip *
        (1 + 0.1 * Math.sin(t * ribs * TAU * (1.15 - 0.3 * t)) * (t < 0.95 ? 1 : 0.2)) *
        smooth(0, 0.012, t)
      );
    },
    Math.round(L / 1.7),
    18,
    { flat: 0.95 },
  );
}

/* ---- old sea and old forest ---- */
export const trilobite = (s) => {
  const seg = 13;
  return relief(s, s * 1.45, 92, (x, y) => {
    x /= s;
    y /= s;
    const w = 0.47 * Math.sqrt(Math.max(0, 1 - (y / 0.71) ** 2)) * (y > 0.3 ? 1.02 : 1);
    if (w <= 0 || Math.abs(x) > w) return -1;
    const e = 1 - Math.abs(x) / w,
      X = Math.abs(x),
      edge = smooth(0, 0.25, e);
    if (y > 0.34) {
      let z = 0.1 * edge + 0.1 * Math.sqrt(Math.max(0, 1 - (x / 0.17) ** 2 - ((y - 0.47) / 0.2) ** 2));
      z += 0.075 * Math.sqrt(Math.max(0, 1 - ((X - 0.24) / 0.062) ** 2 - ((y - 0.43) / 0.09) ** 2));
      return s * (z + 0.012 * Math.sin(y * 70) * (X < 0.15 ? 1 : 0));
    }
    const ax = 0.15 * (1 - 0.35 * (0.34 - y)),
      lobe = X < ax ? 0.085 * Math.sqrt(1 - (X / ax) ** 2) : 0,
      p = y < -0.44 ? 0 : 1,
      wave = Math.cos(((y + X * 0.28) * seg * TAU) / 0.8);
    return (
      s *
      (0.05 * edge +
        0.06 * Math.sin(PI * clamp((w - X) / Math.max(0.01, w - ax))) * (X >= ax ? 1 : 0) +
        lobe +
        p * 0.016 * wave * edge +
        (1 - p) * 0.008 * Math.sin(X * 90))
    );
  });
};
export const lampshell = (s) =>
  relief(s, s * 0.92, 92, (x, y) => {
    x /= s;
    y = y / s + 0.4;
    const a = Math.atan2(x, y),
      r = Math.hypot(x, y),
      R = 0.84 * Math.pow(Math.max(0, Math.cos(a * 1.02)), 0.32) * (1 + 0.02 * Math.cos(a * 26));
    if (r > R || Math.abs(a) > 1.45) return -1;
    const t = r / R;
    return (
      s *
        (0.2 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6))) * smooth(0, 0.22, t + 0.1) +
          0.02 * Math.cos(a * 26) * smooth(0.12, 0.5, t) * (1 - 0.6 * smooth(0.9, 1, t)) +
          0.006 * Math.sin(t * 46)) +
      s * 0.02
    );
  });
export const urchin = (s) =>
  relief(s, s, 92, (x, y) => {
    x /= s;
    y /= s;
    const r = Math.hypot(x, y),
      a = Math.atan2(y, x),
      R = 0.47 * (1 + 0.02 * Math.cos(5 * a));
    if (r > R) return -1;
    const t = r / R,
      c = Math.cos(5 * a - PI / 2),
      petal =
        smooth(0.78, 0.95, Math.pow(Math.max(0, c), 2) + 0.2) * smooth(0.08, 0.2, t) * smooth(0.86, 0.66, t),
      dots = Math.sin(r * 150) * Math.cos(a * 60) * 0.003;
    return (
      s *
      (0.17 * Math.sqrt(1 - Math.pow(t, 2.4)) -
        0.012 * petal * (1 + 0.6 * Math.sin(r * 170)) +
        dots -
        0.02 * smooth(0.09, 0.02, t))
    );
  });
export const sharkTooth = (s) =>
  relief(s * 0.9, s, 80, (x, y) => {
    x /= s;
    y /= s;
    const root = y > 0.16,
      w = root
        ? 0.42 * Math.sqrt(Math.max(0, 1 - ((y - 0.24) / 0.25) ** 2)) * (1 - 0.25 * smooth(0.3, 0.46, y))
        : 0.37 * Math.pow(clamp((y + 0.5) / 0.66), 0.72);
    if (Math.abs(x) > w || y > 0.46 - 0.16 * Math.exp(-((x / 0.14) ** 2))) return -1;
    const e = clamp((w - Math.abs(x)) / 0.2);
    return (
      s * (0.13 * Math.pow(e, 0.55) * (root ? 1.08 : 0.92) + (root ? 0.012 * fbm(x * 14, y * 14, 2) : 0)) +
      0.4
    );
  });
// a frond pressed flat: a thin stem and two rows of leaflets, each with its own small leaflets
export function fern(L, seed = 1) {
  const o = rng(seed * 13),
    P = [],
    I = [],
    bend = (o() - 0.5) * 0.8,
    mid = (t) => {
      const a = bend * t * t;
      return [Math.sin(a) * L * t, Math.cos(a) * L * t, a * 1.6];
    };
  const leaf = (x, y, a, l, w, z) => {
    const n = P.length / 3,
      c = Math.cos(a),
      s = Math.sin(a),
      q = [
        [0, 0],
        [0.18, 0.8],
        [0.5, 1],
        [0.8, 0.7],
        [1, 0],
        [0.8, -0.7],
        [0.5, -1],
        [0.18, -0.8],
      ];
    P.push(x + c * l * 0.45, y + s * l * 0.45, z + 1);
    for (const [u, v] of q) {
      const X = u * l,
        Y = v * w;
      P.push(x + c * X - s * Y, y + s * X + c * Y, z);
    }
    for (let i = 0; i < 8; i++) I.push(n, n + 1 + ((i + 1) % 8), n + 1 + i);
  };
  const n = 19;
  for (let i = 1; i < n; i++) {
    const t = i / n,
      [x, y, a] = mid(t),
      len = L * 0.33 * Math.pow(Math.sin(PI * Math.pow(t, 0.62)), 0.85) * (1 - 0.3 * t);
    for (const s of [-1, 1]) {
      const b = PI / 2 - a + s * (1.02 + (o() - 0.5) * 0.1 - 0.25 * t),
        m = Math.max(3, Math.round(len / (L * 0.0135)));
      for (let k = 0; k < m; k++) {
        const u = (k + 0.5) / m,
          X = x + Math.cos(b) * len * u,
          Y = y + Math.sin(b) * len * u,
          w = L * 0.0205 * (1.05 - u * 0.8);
        for (const e of [-1, 1]) leaf(X, Y, b + e * 1.12, w, w * 0.27, 0.8);
      }
    }
  }
  const g = geo(P, null, I);
  return join([
    paint(g, '#121214', K.carbon, 0.6),
    paint(
      pipe(
        [0, 0.25, 0.5, 0.75, 1].map((t) => {
          const p = mid(t);
          return [p[0], p[1], 1.2];
        }),
        (t) => Math.min(1.8, L * 0.0085) * (1.1 - t * 0.9),
        5,
        26,
      ),
      '#161618',
      K.carbon,
      0.55,
    ),
  ]);
}
// a fish pressed flat, head to the right
export function fish(L, tone = '#3a2a1d') {
  const g = [],
    y0 = (t) => L * 0.02 * Math.sin(t * 5),
    half = (t) => L * 0.15 * Math.pow(Math.sin(PI * clamp(0.08 + t * 0.9)), 0.8);
  const n = 34;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      x = L * (0.26 - t * 0.66),
      k = L * 0.0125 * (1.15 - t * 0.55);
    g.push(at(vertebra(), x, y0(t), 3, 0, 0, PI / 2, [k * 1.05, L * 0.019, k * 1.2]));
    if (i < n - 2)
      for (const s of [-1, 1]) {
        const h = half(t) * (s > 0 ? 0.95 : 1);
        g.push(
          rib(
            [
              [x, y0(t) + s * k * 0.4, 3],
              [x - L * 0.03, y0(t) + s * h * 0.55, 2.6],
              [x - L * 0.075, y0(t) + s * h, 1.6],
            ],
            L * 0.0032,
            7,
            4,
          ),
        );
      }
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const k = i / 12,
        a = PI + s * (0.08 + k * 0.72),
        l = L * (0.13 + 0.1 * k);
      g.push(
        rib(
          [
            [-L * 0.39, y0(1), 2.4],
            [-L * 0.39 + Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.46, 2],
            [-L * 0.39 + Math.cos(a + s * 0.1) * l, Math.sin(a + s * 0.1) * l, 1.4],
          ],
          L * 0.0028,
          6,
          4,
        ),
      );
    }
  for (let i = 0; i < 12; i++) {
    const x = L * (0.08 - i * 0.018),
      l = L * (0.1 - 0.005 * i);
    g.push(
      rib(
        [
          [x, half(0.28 + i * 0.02) * 0.9, 2],
          [x - L * 0.03, half(0.3) + l * 0.6, 1.8],
          [x - L * 0.06, half(0.3) + l, 1.4],
        ],
        L * 0.0028,
        6,
        4,
      ),
    );
  }
  for (let i = 0; i < 8; i++) {
    const x = L * (0.1 - i * 0.012);
    g.push(
      rib(
        [
          [x, -half(0.25) * 0.85, 2],
          [x - L * 0.05, -half(0.3) - L * 0.05 + i * 2, 1.6],
          [x - L * 0.09, -half(0.3) - L * 0.07 + i * 3, 1.3],
        ],
        L * 0.0028,
        6,
        4,
      ),
    );
  }
  const head = relief(L * 0.3, L * 0.3, 70, (x, y) => {
    x = x / L + 0.04;
    y /= L;
    const w = 0.118 * Math.pow(clamp((0.19 - x) / 0.19), 0.55) * (1 - 0.1 * smooth(-0.02, -0.12, x));
    if (Math.abs(y) > w || x < -0.11 - 0.035 * Math.cos(y * 22)) return -1;
    const e = clamp((w - Math.abs(y)) / 0.04),
      eye = Math.hypot(x - 0.075, y - 0.022);
    return (
      L *
        (0.02 * Math.pow(e, 0.5) -
          0.016 * smooth(0.024, 0.017, eye) +
          0.007 * smooth(0.034, 0.028, eye) * smooth(0.02, 0.026, eye) +
          0.003 * Math.sin((x + y * y * 9) * 170) * (x < 0.02 ? 1 : 0)) +
      0.5
    );
  });
  g.push(at(head, L * 0.3, y0(0), 1));
  return paint(join(g), tone, K.bone, 0.22);
}
