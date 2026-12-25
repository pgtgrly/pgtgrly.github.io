// The figures, sculpted from distance functions: every pose is its own solid piece of plaster, a little further on than the one before.
// Runs in a worker, so the page never waits for the sculptor.
import { nets, mix, smooth, TAU } from './kit/shape.js';

const S = Math.sin,
  C = Math.cos,
  wrap = (v) => ((v % 1) + 1) % 1;
// b: a tapering capsule. e: an egg. [kind, colour, how softly it joins, how flat it is from the side, numbers]
const b = (c, k, a, z, ra, rb, flat = 1) => ['b', c, k, flat, ...a, ...z, ra, rb],
  e = (c, k, p, r, flat = 1) => ['e', c, k, flat, ...p, ...r];
const far = (p, x, y, z) => {
  const zz = (z - p[6]) * p[3] + p[6];
  if (p[0] === 'e') {
    const X = x - p[4],
      Y = y - p[5],
      Z = zz - p[6],
      a = p[7],
      q = p[8],
      c = p[9],
      k0 = Math.sqrt((X * X) / (a * a) + (Y * Y) / (q * q) + (Z * Z) / (c * c)),
      k1 = Math.sqrt((X * X) / a ** 4 + (Y * Y) / q ** 4 + (Z * Z) / c ** 4);
    return k1 < 1e-9 ? -Math.min(a, q, c) : (k0 * (k0 - 1)) / k1;
  }
  const dx = p[7] - p[4],
    dy = p[8] - p[5],
    dz = p[9] - p[6],
    X = x - p[4],
    Y = y - p[5],
    Z = zz - p[6];
  let t = (X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz + 1e-9);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const u = X - dx * t,
    v = Y - dy * t,
    w = Z - dz * t;
  return Math.sqrt(u * u + v * v + w * w) - p[10] - (p[11] - p[10]) * t;
};
function solid(parts, cell, paint) {
  const lo = [9, 9, 9],
    hi = [-9, -9, -9];
  for (const p of parts) {
    const r =
      p[0] === 'e'
        ? [p[7], p[8], p[9]]
        : [Math.max(p[10], p[11]), Math.max(p[10], p[11]), Math.max(p[10], p[11]) / p[3]];
    for (let i = 0; i < 3; i++) {
      const a = p[4 + i],
        q = p[0] === 'e' ? a : p[7 + i];
      lo[i] = Math.min(lo[i], Math.min(a, q) - r[i]);
      hi[i] = Math.max(hi[i], Math.max(a, q) + r[i]);
    }
  }
  const f = (x, y, z) => {
      let d = 9;
      for (const p of parts) {
        const v = far(p, x, y, z),
          k = p[2];
        if (k && Math.abs(d - v) < k) {
          const h = (k - Math.abs(d - v)) / k;
          d = Math.min(d, v) - h * h * k * 0.25;
        } else if (v < d) d = v;
      }
      return d;
    },
    m = nets(
      f,
      lo.map((v) => v - cell * 2),
      hi.map((v) => v + cell * 2.5),
      cell,
    ),
    n = m.pos.length / 3,
    col = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = m.pos[i * 3],
      y = m.pos[i * 3 + 1],
      z = m.pos[i * 3 + 2];
    let d = 9,
      c = 0;
    for (const p of parts) {
      const v = far(p, x, y, z) - (p[2] ? 0 : 0.004);
      if (v < d) {
        d = v;
        c = p[1];
      }
    }
    col[i] = paint ? paint(c, x, y, z) : c;
  }
  return { pos: m.pos, nor: m.nor, idx: m.idx, col };
}
// where a two-part limb bends so that its end is at the foot. way: which side the joint goes to
function joint(ax, ay, cx, cy, l1, l2, way) {
  let dx = cx - ax,
    dy = cy - ay,
    L = Math.hypot(dx, dy),
    m = (l1 + l2) * 0.995;
  if (L > m) {
    dx *= m / L;
    dy *= m / L;
    L = m;
  }
  const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * way;
  return [ax + (dx / L) * k - (dy / L) * h, ay + (dy / L) * k + (dx / L) * h, ax + dx, ay + dy];
}

const MAKE = {
  // a full gallop: hind, hind, fore, fore, then nothing on the ground at all
  horse(ph, cell) {
    const T = TAU * ph,
      up = 0.06 + 0.07 * S(T - 2.1),
      tip = 0.12 * S(T + 0.9),
      P = (x, y) => [x * C(tip) - (y - 0.98) * S(tip), 0.98 + up + x * S(tip) + (y - 0.98) * C(tip), 0],
      z = (p, d) => [p[0], p[1], d],
      nk = 0.78 - 0.17 * S(T + 0.6),
      w = P(0.34, 1.1),
      poll = [w[0] + 0.6 * C(nk), w[1] + 0.6 * S(nk), 0],
      hd = -0.62 - 0.2 * S(T + 0.6),
      nose = [poll[0] + 0.36 * C(hd), poll[1] + 0.36 * S(hd), 0],
      L = [];
    L.push(
      b(0, 0.1, P(-0.36, 1.03), P(0.02, 0.97), 0.25, 0.235),
      b(0, 0.1, P(0.02, 0.97), P(0.36, 1.02), 0.235, 0.255),
      b(0, 0.1, w, poll, 0.2, 0.1),
      b(0, 0.06, poll, nose, 0.115, 0.062),
      b(
        0,
        0.03,
        [poll[0] - 0.03, poll[1] + 0.06, 0.05],
        [poll[0] - 0.05, poll[1] + 0.19, 0.06],
        0.035,
        0.012,
      ),
      b(
        0,
        0.03,
        [poll[0] - 0.03, poll[1] + 0.06, -0.05],
        [poll[0] - 0.05, poll[1] + 0.19, -0.06],
        0.035,
        0.012,
      ),
    );
    const m0 = [w[0] - 0.13, w[1] + 0.16, 0];
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        a = [mix(m0[0], poll[0] - 0.05, t), mix(m0[1], poll[1] + 0.09, t), 0];
      L.push(
        b(
          1,
          0.03,
          a,
          [a[0] - 0.15 - 0.03 * S(T + i), a[1] + 0.03 + 0.04 * S(T * 1 + i * 1.3), 0],
          0.055,
          0.02,
          1.3,
        ),
      );
    }
    let t0 = P(-0.58, 1.14);
    for (let i = 0; i < 4; i++) {
      const a = 2.75 + 0.35 * S(T - i * 0.8) + i * 0.12,
        n = [t0[0] + 0.19 * C(a), t0[1] + 0.19 * S(a) * 0.6 - 0.02 * i, 0.02 * S(T + i)];
      L.push(b(1, 0.04, t0, n, 0.062 - i * 0.005, 0.066 - i * 0.016, 1.2));
      t0 = n;
    }
    [
      [0, 0.36],
      [0.1, -0.36],
      [0.33, 1.36],
      [0.45, -1.36],
    ].forEach(([o, id]) => {
      const fore = Math.abs(id) > 1,
        side = Math.sign(id),
        H = fore ? P(0.36, 0.9) : P(-0.42, 0.98),
        q = wrap(ph - o);
      let x, y;
      if (q < 0.26) {
        x = mix(0.37, -0.4, q / 0.26);
        y = 0;
      } else {
        const s = (q - 0.26) / 0.74,
          r = smooth(0, 1, s);
        x = mix(-0.4, 0.37, r) + (fore ? 0.1 * S(s * Math.PI) : -0.04 * S(s * Math.PI));
        y = (fore ? 0.46 : 0.36) * Math.pow(S(s * Math.PI), 0.85);
      }
      const g = q < 0.26 ? 1 : 0,
        [jx, jy, fx, fy] = joint(
          H[0],
          H[1],
          H[0] + x,
          0.13 + y + (g ? 0 : up * 0.5),
          fore ? 0.4 : 0.46,
          fore ? 0.42 : 0.44,
          fore ? 1 : -1,
        ),
        Z = side * 0.105,
        bendy = g ? 0 : 0.5 * S(q * Math.PI);
      L.push(
        b(0, 0.07, z(H, Z * 0.8), [jx, jy, Z], fore ? 0.125 : 0.165, 0.056),
        b(0, 0.03, [jx, jy, Z], [fx, fy, Z], 0.055, 0.036),
        b(1, 0.015, [fx, fy, Z], [fx + 0.05 - bendy * 0.13, fy - 0.075 - bendy * 0.01, Z], 0.042, 0.058),
      );
    });
    const c = P(-0.02, 1.1),
      e0 = [poll[0] + 0.1 * C(hd) - 0.02, poll[1] + 0.1 * S(hd) + 0.04];
    L.push(
      b(3, 0, [e0[0], e0[1], 0.083], [e0[0] + 0.001, e0[1], 0.083], 0.019, 0.019),
      b(3, 0, [e0[0], e0[1], -0.083], [e0[0] + 0.001, e0[1], -0.083], 0.019, 0.019),
    );
    return solid(L, cell, (k, x, y, zz) =>
      k === 0 &&
      Math.abs((x - c[0]) * C(tip) + (y - c[1]) * S(tip)) < 0.2 &&
      y > c[1] - 0.14 &&
      Math.abs(zz) < 0.3
        ? 2
        : k,
    );
  },
  runner(ph, cell) {
    const T = TAU * ph,
      up = 0.05 * Math.abs(S(T)) + 0.02,
      hip = [0, 0.68 + up, 0],
      neck = [0.13, 1.13 + up, 0],
      hd = [0.2, 1.34 + up, 0],
      L = [
        b(1, 0.06, hip, neck, 0.13, 0.145),
        b(0, 0.03, neck, hd, 0.06, 0.06),
        e(0, 0.03, hd, [0.125, 0.145, 0.12]),
        b(3, 0.03, [hd[0] - 0.06, hd[1] + 0.07, 0], [hd[0] + 0.03, hd[1] + 0.11, 0], 0.1, 0.07),
        b(0, 0.02, [hd[0] + 0.11, hd[1] - 0.01, 0], [hd[0] + 0.14, hd[1] - 0.015, 0], 0.028, 0.02),
      ];
    for (const s of [1, -1]) {
      const q = wrap(ph + (s > 0 ? 0 : 0.5));
      let x, y;
      if (q < 0.32) {
        x = mix(0.26, -0.34, q / 0.32);
        y = 0;
      } else {
        const r = (q - 0.32) / 0.68;
        x = mix(-0.34, 0.26, smooth(0, 1, r)) + 0.16 * S(r * Math.PI);
        y = 0.42 * Math.pow(S(r * Math.PI), 0.8) * (1.1 - 0.4 * r);
      }
      const [jx, jy, fx, fy] = joint(hip[0], hip[1], x, 0.07 + y, 0.35, 0.36, 1),
        Z = s * 0.075,
        a = -Math.atan2(fx - jx, jy - fy);
      L.push(
        b(2, 0.04, [hip[0], hip[1], Z], [mix(hip[0], jx, 0.62), mix(hip[1], jy, 0.62), Z], 0.105, 0.08),
        b(0, 0.02, [hip[0], hip[1], Z], [jx, jy, Z], 0.08, 0.056),
        b(0, 0.02, [jx, jy, Z], [fx, fy, Z], 0.056, 0.036),
        b(
          1,
          0.015,
          [fx - 0.02, fy - 0.015, Z],
          [fx + 0.13 * C(-a * 0.6), fy - 0.02 + 0.13 * S(-a * 0.6), Z],
          0.046,
          0.038,
        ),
      );
      const sw = -0.95 * C(TAU * (q - 0.02)),
        sh = [neck[0] - 0.01, neck[1] - 0.05, s * 0.15],
        el = [sh[0] + 0.24 * S(sw), sh[1] - 0.24 * C(sw), s * 0.2],
        fw = sw + 1.45;
      L.push(
        b(
          1,
          0.03,
          sh,
          [mix(sh[0], el[0], 0.5), mix(sh[1], el[1], 0.5), mix(sh[2], el[2], 0.5)],
          0.062,
          0.055,
        ),
        b(0, 0.02, sh, el, 0.048, 0.042),
        b(0, 0.02, el, [el[0] + 0.22 * S(fw), el[1] - 0.22 * C(fw), s * 0.15], 0.042, 0.04),
      );
    }
    return solid(L, cell);
  },
  // out of the water, through the hoop, and in again
  fish(ph, cell) {
    const at = (t) => {
        const x = mix(-1.02, 1.02, t);
        return [x, -0.42 + 1.74 * (1 - x * x * 0.94)];
      },
      L = [],
      n = 9,
      len = 0.4,
      head = mix(-0.1, 1.32, ph),
      R = [0.07, 0.125, 0.165, 0.18, 0.17, 0.145, 0.11, 0.07, 0.045],
      pt = (i) => {
        const t = head - (len * i) / (n - 1),
          p = at(t);
        return [p[0], p[1], 0.07 * S(i * 0.75 - ph * TAU * 2) * (i / n)];
      };
    for (let i = 1; i < n; i++)
      L.push(b(i === 3 || i === 6 ? 1 : 0, 0.05, pt(i - 1), pt(i), R[i - 1], R[i], 1.45));
    const t0 = pt(n - 1),
      t1 = pt(n - 2),
      d = Math.atan2(t0[1] - t1[1], t0[0] - t1[0]),
      f = 0.3;
    for (const s of [0.62, -0.62])
      L.push(b(2, 0.02, t0, [t0[0] + f * C(d + s), t0[1] + f * S(d + s), t0[2] + 0.05], 0.04, 0.055, 3));
    L.push(b(2, 0.02, t0, [t0[0] + 0.13 * C(d), t0[1] + 0.13 * S(d), t0[2]], 0.04, 0.05, 3));
    const m = pt(3),
      up = d - Math.PI / 2,
      u = [C(up), S(up)],
      g = u[1] > 0 ? 1 : -1;
    L.push(
      b(
        2,
        0.02,
        [m[0] + u[0] * g * 0.1, m[1] + u[1] * g * 0.1, m[2]],
        [m[0] + u[0] * g * 0.3 + 0.09 * C(d), m[1] + u[1] * g * 0.3 + 0.09 * S(d), m[2]],
        0.09,
        0.035,
        3,
      ),
    );
    for (const s of [1, -1])
      L.push(
        b(
          2,
          0.015,
          [m[0], m[1] - 0.04, m[2] + s * 0.1],
          [m[0] + 0.14 * C(d) - u[0] * g * 0.1, m[1] + 0.14 * S(d) - u[1] * g * 0.1, m[2] + s * 0.23],
          0.05,
          0.03,
          1.2,
        ),
      );
    const h = pt(1);
    for (const s of [1, -1])
      L.push(
        b(
          4,
          0,
          [h[0], h[1] + 0.035, h[2] + s * 0.086],
          [h[0] + 0.001, h[1] + 0.035, h[2] + s * 0.086],
          0.034,
          0.034,
        ),
        b(
          3,
          0,
          [h[0] + 0.008, h[1] + 0.037, h[2] + s * 0.108],
          [h[0] + 0.009, h[1] + 0.037, h[2] + s * 0.108],
          0.019,
          0.019,
        ),
      );
    const wet = (x0, age) => {
      if (age <= 0 || age >= 1) return;
      const r = 0.1 + 0.3 * age,
        H = 0.5 * S(age * Math.PI);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.3,
          q = 1 + 0.35 * S(i * 2.4),
          x = x0 + r * C(a),
          z = r * S(a) * 0.8;
        L.push(
          b(
            4,
            0.03,
            [x0 + r * 0.7 * C(a), 0, r * 0.56 * S(a)],
            [x, H * q * 0.55, z],
            0.06 * (1.1 - age),
            0.018,
          ),
        );
        const y = H * q * 0.55 + 0.09 + 0.1 * age;
        L.push(
          b(
            4,
            0.02,
            [x * 1.02, y, z * 1.02],
            [x * 1.02, y + 0.01, z * 1.02],
            0.03 * (1.2 - age),
            0.03 * (1.2 - age),
          ),
        );
      }
    };
    wet(-0.96, (ph + 0.04) / 0.4);
    wet(0.96, (ph - 0.72) / 0.4);
    wet(0.96, (ph + 0.28) / 0.4);
    return solid(
      L.filter((p) => p[0] === 'e' || Math.max(p[5], p[8]) > -0.3),
      cell,
    );
  },
  // Fizz: v is how far the flippers are up, l how far over it leans
  penguin(v, cell, l = 0) {
    const L = [
      e(0, 0.05, [0, 0.42, 0], [0.27, 0.36, 0.25]),
      e(0, 0.08, [l * 0.12, 0.8, 0.02], [0.21, 0.2, 0.2]),
      e(4, 0.02, [0, 0.4, 0.1], [0.2, 0.29, 0.18]),
      e(4, 0.01, [l * 0.12 - 0.075, 0.8, 0.12], [0.075, 0.1, 0.1]),
      e(4, 0.01, [l * 0.12 + 0.075, 0.8, 0.12], [0.075, 0.1, 0.1]),
      b(2, 0, [l * 0.12, 0.745, 0.19], [l * 0.13, 0.73, 0.31], 0.05, 0.018, 0.8),
      b(3, 0, [l * 0.12 - 0.075, 0.82, 0.213], [l * 0.12 - 0.074, 0.82, 0.213], 0.026, 0.026),
      b(3, 0, [l * 0.12 + 0.075, 0.82, 0.213], [l * 0.12 + 0.076, 0.82, 0.213], 0.026, 0.026),
      b(0, 0.03, [l * 0.12, 0.98, 0.0], [l * 0.12 + 0.05, 1.07, -0.03], 0.035, 0.012),
    ];
    for (const s of [1, -1]) {
      const a = mix(-1.15, 1.0, v);
      L.push(
        b(0, 0.03, [s * 0.22, 0.6, 0], [s * (0.22 + 0.3 * C(a)), 0.6 + 0.3 * S(a), 0.05], 0.075, 0.035, 1.4),
        e(2, 0, [s * 0.12, 0.045, 0.12], [0.095, 0.045, 0.15]),
      );
    }
    return solid(L, cell);
  },
  duck(_, cell) {
    return solid(
      [
        e(0, 0.06, [0, 0.2, 0], [0.27, 0.17, 0.18]),
        b(0, 0.06, [-0.18, 0.24, 0], [-0.33, 0.38, 0], 0.09, 0.03),
        b(0, 0.05, [0.13, 0.28, 0], [0.19, 0.45, 0], 0.09, 0.08),
        e(0, 0.03, [0.2, 0.5, 0], [0.12, 0.115, 0.11]),
        b(1, 0, [0.28, 0.49, 0], [0.41, 0.47, 0], 0.045, 0.03, 0.8),
        b(2, 0, [0.255, 0.54, 0.083], [0.256, 0.54, 0.083], 0.02, 0.02),
        b(2, 0, [0.255, 0.54, -0.083], [0.256, 0.54, -0.083], 0.02, 0.02),
        e(0, 0.02, [-0.03, 0.24, 0.15], [0.16, 0.09, 0.05]),
        e(0, 0.02, [-0.03, 0.24, -0.15], [0.16, 0.09, 0.05]),
      ],
      cell,
    );
  },
  // smoke, t from 0 to 1
  puff(t, cell) {
    const L = [],
      n = 11;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        y = 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y),
        R = 0.3 + 0.34 * t,
        s = (0.3 - 0.2 * t) * (0.75 + 0.35 * S(i * 3.1));
      L.push(e(i % 3 ? 0 : 1, 0.08, [R * r * C(a), 0.55 + R * y * 0.8 + t * 0.5, R * r * S(a)], [s, s, s]));
    }
    return solid(L, cell);
  },
};
export const sculpt = (name, args) => MAKE[name](...args);
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  self.onmessage = ({ data: { id, name, args } }) => {
    const m = sculpt(name, args);
    self.postMessage({ id, m }, [m.pos.buffer, m.nor.buffer, m.idx.buffer, m.col.buffer]);
  };
