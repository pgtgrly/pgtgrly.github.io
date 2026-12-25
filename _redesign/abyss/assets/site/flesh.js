// Bodies. Soft animals are sheets that the graphics card folds (see life.js); hard things are built here, point by point.
// Every point carries: place, direction, and four numbers (what it is made of, a number of its own, how far it swings, which limb).
import { clamp, mix, smooth, rng, fbm, noise, smin, smax, egg, bone, nets, TAU } from './kit/shape.js';
export const M = {
  iron: 0,
  horn: 1,
  bone: 3,
  angler: 4,
  tooth: 5,
  eye: 6,
  lure: 7,
  blue: 8,
  white: 9,
  orange: 10,
  dark: 11,
  crab: 12,
  pig: 13,
  whale: 14,
  ivory: 15,
  fan: 16,
  rim: 17,
  chain: 18,
  fin: 19,
  reef: 20,
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
};
export function pile() {
  // a heap of triangles to add to
  const v = [],
    idx = [];
  let n = 0;
  const put = (p, m, u) => {
    v.push(p[0], p[1], p[2], m[0], m[1], m[2], u[0], u[1] ?? 0, u[2] ?? 0, u[3] ?? 0);
    return n++;
  };
  const me = {
    put,
    tri: (a, b, c) => idx.push(a, b, c),
    get n() {
      return n;
    },
    tube(path, r, sides, u, { cap = true, flat = 1 } = {}) {
      const R = typeof r === 'function' ? r : () => r,
        U = typeof u === 'function' ? u : () => u,
        m = path.length;
      let ref = [0, 0, 1],
        first = n;
      for (let i = 0; i < m; i++) {
        const t = V.unit(V.sub(path[Math.min(m - 1, i + 1)], path[Math.max(0, i - 1)]));
        if (Math.abs(t[0] * ref[0] + t[1] * ref[1] + t[2] * ref[2]) > 0.96) ref = [ref[1], ref[2], ref[0]];
        const a = V.unit(V.cross(t, ref)),
          b = V.cross(a, t),
          k = i / (m - 1),
          rr = R(k);
        ref = b;
        for (let j = 0; j < sides; j++) {
          const q = (j / sides) * TAU,
            c = Math.cos(q),
            s = Math.sin(q) * flat,
            d = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s];
          put(V.add(path[i], d, rr), V.unit(d), U(k));
        }
      }
      for (let i = 0; i < m - 1; i++)
        for (let j = 0; j < sides; j++) {
          const a = first + i * sides + j,
            b = first + i * sides + ((j + 1) % sides);
          idx.push(a, b, a + sides, b, b + sides, a + sides);
        }
      if (cap)
        for (const [i, s] of [
          [0, -1],
          [m - 1, 1],
        ]) {
          const t = V.unit(V.sub(path[Math.min(m - 1, i + 1)], path[Math.max(0, i - 1)])),
            c = put(V.add(path[i], t, R(i ? 1 : 0) * 0.5 * s), [t[0] * s, t[1] * s, t[2] * s], U(i ? 1 : 0)),
            o = first + i * sides;
          for (let j = 0; j < sides; j++) idx.push(c, o + j, o + ((j + 1) % sides));
        }
      return me;
    },
    orb(c, r, u, fine = 12, bend) {
      const R = [].concat(r),
        rx = R[0],
        ry = R[1] ?? rx,
        rz = R[2] ?? rx,
        first = n,
        w = fine * 2;
      for (let i = 0; i <= fine; i++)
        for (let j = 0; j <= w; j++) {
          const a = (i / fine) * Math.PI,
            b = (j / w) * TAU,
            d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)],
            k = bend ? bend(d) : 1;
          put(
            [c[0] + d[0] * rx * k, c[1] + d[1] * ry * k, c[2] + d[2] * rz * k],
            V.unit([d[0] / rx, d[1] / ry, d[2] / rz]),
            typeof u === 'function' ? u(d) : u,
          );
        }
      for (let i = 0; i < fine; i++)
        for (let j = 0; j < w; j++) {
          const a = first + i * (w + 1) + j;
          idx.push(a, a + 1, a + w + 1, a + 1, a + w + 2, a + w + 1);
        }
      return me;
    },
    sheet(nu, nv, f, u) {
      const first = n;
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          const a = i / nu,
            b = j / nv,
            p = f(a, b),
            q = f(a + 0.01, b),
            s = f(a, b + 0.01);
          put(p, V.unit(V.cross(V.sub(q, p), V.sub(s, p))), typeof u === 'function' ? u(a, b, p) : u);
        }
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const a = first + i * (nv + 1) + j;
          idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1);
        }
      return me;
    },
    net(f, lo, hi, cell, u) {
      const m = nets(f, lo, hi, cell),
        first = n;
      for (let i = 0; i < m.pos.length; i += 3) {
        const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]];
        put(p, [m.nor[i], m.nor[i + 1], m.nor[i + 2]], typeof u === 'function' ? u(p) : u);
      }
      for (const k of m.idx) idx.push(first + k);
      return me;
    },
    done: () => ({ v: new Float32Array(v), i: new Uint32Array(idx) }),
  };
  return me;
}
// sheets for the soft animals: a point is only where it is on the sheet (across, round) and which part it belongs to
export function sheets(list) {
  const v = [],
    idx = [];
  let n = 0;
  list.forEach(([nu, nv, part, copies = 1]) => {
    for (let c = 0; c < copies; c++) {
      const first = n;
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          v.push(i / nu, j / nv, part, 0, 0, 0, copies > 1 ? c / copies : 0, c, copies, 0);
          n++;
        }
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const a = first + i * (nv + 1) + j;
          idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1);
        }
    }
  });
  return { v: new Float32Array(v), i: new Uint32Array(idx) };
}

const arc = (a, b, c, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      k = 1 - t;
    return [0, 1, 2].map((j) => a[j] * k * k + b[j] * 2 * k * t + c[j] * t * t);
  });
// the studio's bomb, as an old mine: cracked, with a coral asterisk where the spark should be, in front of a round orange sea fan with an ivory rim
export function mine() {
  const p = pile(),
    R = rng(5),
    dents = Array.from({ length: 9 }, () => {
      const a = V.unit([R() - 0.5, R() - 0.5, R() - 0.5]);
      return [...a, 0.05 + R() * 0.05];
    });
  p.orb(
    [0, 0, 0],
    1,
    [M.iron],
    44,
    (d) =>
      1 +
      0.012 * fbm(d[0] * 5, d[1] * 5, d[2] * 5, 3) +
      0.05 * Math.max(0, fbm(d[0] * 2.4 + 7, d[1] * 2.4, d[2] * 2.4, 3) - 0.12) -
      dents.reduce((s, [x, y, z, k]) => {
        const q = 1 - (d[0] * x + d[1] * y + d[2] * z);
        return s + k * Math.exp(-q * q * 900);
      }, 0),
  );
  p.tube(
    Array.from({ length: 49 }, (_, i) => {
      const a = (i / 48) * TAU;
      return [Math.cos(a) * 1.005, -0.02, Math.sin(a) * 1.005];
    }),
    0.035,
    6,
    [M.iron, 0.4],
    { cap: false },
  );
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU;
    p.orb([Math.cos(a) * 1.03, 0.075, Math.sin(a) * 1.03], 0.022, [M.iron, 0.5], 4);
  }
  for (const [a, e] of [
    [200, 48],
    [155, 30],
    [185, -2],
    [150, -34],
    [205, -44],
    [262, 36],
    [255, -22],
    [300, -50],
    [338, -16],
    [350, 22],
    [60, 60],
    [100, 20],
    [20, -40],
    [110, -30],
  ]) {
    const x = (a * Math.PI) / 180,
      y = (e * Math.PI) / 180,
      d = [-Math.cos(y) * Math.sin(x), Math.sin(y), -Math.cos(y) * Math.cos(x)];
    p.tube([V.add([0, 0, 0], d, 0.96), V.add([0, 0, 0], d, 1.05)], 0.115, 10, [M.iron, 0.3]);
    p.tube(
      [V.add([0, 0, 0], d, 1.05), V.add([0, 0, 0], d, 1.14), V.add([0, 0, 0], d, 1.25)],
      (k) => 0.062 - 0.012 * k * k,
      9,
      [M.horn],
    );
    p.orb(V.add([0, 0, 0], d, 1.25), 0.051, [M.horn], 6);
  }
  const d = V.unit([0.57, 0.82, 0.12]),
    up = (k) => V.add([0, 0, 0], d, k);
  p.tube([up(0.93), up(1.0), up(1.18), up(1.2)], (k) => (k < 0.3 ? 0.33 : 0.27), 18, [M.iron, 0.2]);
  p.tube([up(1.12), up(1.22)], 0.3, 18, [M.iron, 0.4]);
  const tip = [1.42, 1.72, 0.22];
  p.tube(
    arc(up(1.2), [0.78, 1.72, 0.16], V.add(tip, [-0.16, 0.02, 0]), 16),
    (k) => 0.045 + 0.008 * Math.sin(k * 60),
    7,
    [M.chain],
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26,
      c = Math.cos(a),
      s = Math.sin(a),
      q = Array.from({ length: 9 }, (_, j) => {
        const k = j / 8;
        return [tip[0] + c * 0.47 * k, tip[1] + s * 0.47 * k, tip[2] + 0.03 * Math.sin(k * 5 + i)];
      });
    p.tube(
      q,
      (k) => 0.06 + 0.034 * smooth(0.35, 1, k) + 0.01 * Math.sin(k * 23 + i),
      9,
      (k) => [M.ivory, k],
    );
    for (let j = 0; j < 7; j++) {
      const k = 0.35 + j * 0.1,
        t = a + (j % 2 ? 1.2 : -1.2);
      p.orb(
        [
          tip[0] + c * 0.47 * k + Math.cos(t) * 0.085,
          tip[1] + s * 0.47 * k + Math.sin(t) * 0.085,
          tip[2] + 0.05,
        ],
        0.03,
        [M.ivory, 1],
        5,
      );
    }
  }
  p.orb(tip, 0.1, [M.ivory, 0.1], 8);
  const from = p.n,
    RR = 1.8,
    seen = new Set(),
    key = (x, y) => Math.round(x / 0.062) + ',' + Math.round(y / 0.062);
  let tips = [[0.12, -1.74, 1.57, 0.036]];
  for (let k = -2; k <= 2; k++) if (k) tips.push([0.12, -1.72, 1.57 - k * 0.3, 0.03]);
  for (let step = 0; step < 60 && tips.length; step++) {
    const next = [];
    for (const [x, y, a, r] of tips) {
      const b = a + (R() - 0.5) * 0.34 + (x - 0.12) * (y < 0 ? -0.03 : 0.02),
        q = [x + Math.cos(b) * 0.075, y + Math.sin(b) * 0.075];
      if (Math.hypot(q[0] - 0.12, q[1] + 0.02) > RR) continue;
      const c = key(q[0], q[1]);
      if (seen.has(c) && step > 6) continue;
      seen.add(c);
      const z = -0.62 + 0.1 * noise(q[0] * 1.2, q[1] * 1.2, 3),
        z0 = -0.62 + 0.1 * noise(x * 1.2, y * 1.2, 3),
        r2 = Math.max(0.0105, r * 0.96);
      p.tube(
        [
          [x, y, z0],
          [q[0], q[1], z],
        ],
        (j) => r + (r2 - r) * j,
        4,
        [M.fan, step / 60, step / 60],
        { cap: false },
      );
      next.push([q[0], q[1], b, r2]);
      if (R() < 0.34) next.push([q[0], q[1], b + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.4), r2 * 0.8]);
    }
    tips = next.slice(0, 260);
  }
  p.sheet(
    9,
    72,
    (a, b) => {
      const x = 0.12 + Math.cos(b * TAU) * (RR + 0.04) * a,
        y = -0.02 + Math.sin(b * TAU) * (RR + 0.04) * a;
      return [x, y, -0.66 + 0.1 * noise(x * 1.2, y * 1.2, 3)];
    },
    (a, b) => [M.fan, -1 - a, 0],
  );
  p.tube(
    Array.from({ length: 81 }, (_, i) => {
      const a = (i / 80) * TAU;
      return [
        0.12 + Math.cos(a) * (RR + 0.06),
        -0.02 + Math.sin(a) * (RR + 0.06),
        -0.6 + 0.03 * Math.sin(a * 7),
      ];
    }),
    (k) => 0.062 + 0.014 * Math.sin(k * 260) * Math.sin(k * 91),
    7,
    (k) => [M.rim, k],
    { cap: false },
  );
  return p.done();
}
export function chain() {
  const p = pile();
  for (let i = 0; i < 40; i++) {
    const y = -0.98 - i * 0.235,
      a = i % 2 ? 0 : Math.PI / 2,
      q = Array.from({ length: 15 }, (_, j) => {
        const t = (j / 14) * TAU,
          x = Math.cos(t) * 0.085,
          h = Math.sin(t) * 0.11 + Math.sign(Math.sin(t)) * 0.045;
        return [Math.cos(a) * x, y + h, Math.sin(a) * x];
      });
    p.tube(q, 0.03, 6, [M.chain, i / 40, 0.02 * i], { cap: false });
  }
  return p.done();
}

// a deep-sea angler: mostly mouth
export function angler() {
  const p = pile(),
    W = (x, y) => clamp(smooth(0.02, 0.34, x) * smooth(0.06, -0.2, y + 0.1 * (x - 0.5)));
  p.net(
    (x, y, z) => {
      const az = Math.abs(z);
      let d = egg(x, y, z, -0.1, 0.06, 0, 1.02, 0.82, 0.66);
      d = smin(d, egg(x, y, z, 0.48, 0.3, 0, 0.56, 0.4, 0.47), 0.22);
      d = smin(d, egg(x, y, z, 0.58, -0.52, 0, 0.66, 0.27, 0.5), 0.16);
      d = smin(d, bone(x, y, z, -0.8, 0.02, 0, -1.75, 0.1, 0, 0.36, 0.1), 0.34);
      d = smin(d, bone(x, y, az, 0.22, 0.7, 0.26, 0.8, 0.56, 0.24, 0.11, 0.05), 0.1);
      d = smin(d, bone(x, y, az, 0.05, -0.05, 0.5, 0.55, 0.1, 0.5, 0.12, 0.05), 0.12);
      d += 0.022 * fbm(x * 4.5, y * 4.5, z * 4.5, 3) + 0.01 * Math.abs(noise(x * 13, y * 13, z * 13));
      const gill = Math.hypot(x + 0.34, y + 0.22, (az - 0.6) * 0.8);
      d = smax(d, -(gill - 0.1), 0.06);
      const mouth = egg(x, y, z, 1.02, -0.12, 0, 0.84, 0.235 + 0.06 * (x - 0.6), 0.445);
      return smax(d, -mouth, 0.07);
    },
    [-2, -1, -0.86],
    [1.45, 1.12, 0.86],
    0.052,
    (q) => [M.angler, 0, W(q[0], q[1]), 0],
  );
  const R = rng(9);
  for (const up of [1, 0])
    for (let i = 0; i < 23; i++) {
      const a = (i / 22 - 0.5) * 2.5,
        x0 = up ? 0.5 : 0.62,
        l = (up ? 0.2 : 0.25) * (0.55 + R() * 0.9) * (Math.abs(a) < 0.9 ? 1.15 : 0.8),
        b = [
          x0 + Math.cos(a) * (up ? 0.47 : 0.54),
          up ? 0.1 + 0.05 * Math.cos(a) : -0.33 - 0.02 * Math.cos(a),
          Math.sin(a) * 0.435,
        ],
        lean = (R() - 0.5) * 0.1,
        q = arc(
          b,
          [b[0] + 0.05, b[1] + (up ? -l : l) * 0.55, b[2] + lean],
          [b[0] - 0.045, b[1] + (up ? -l : l), b[2] * 0.93 + lean],
          6,
        );
      p.tube(
        q,
        (k) => 0.021 * (1 - k * 0.93),
        6,
        (k) => [M.tooth, k, up ? 0 : 1, 0],
        { cap: false },
      );
    }
  for (const s of [1, -1]) {
    p.orb([0.6, 0.555, s * 0.335], 0.095, [M.eye, 0], 10);
    p.sheet(
      6,
      10,
      (a, b) => {
        const t = (b - 0.5) * 1.5;
        return [
          -0.3 - a * 0.42 * Math.cos(t),
          -0.3 + a * 0.36 * Math.sin(t) - a * 0.06,
          s * (0.6 + a * 0.16),
        ];
      },
      (a, b) => [M.fin, b * 9, a * 0.7, 1],
    );
  }
  p.sheet(
    10,
    16,
    (a, b) => {
      const t = (b - 0.5) * 1.7;
      return [
        -1.68 - a * 0.62 * Math.cos(t * 0.8),
        0.1 + (0.1 + a * 0.5) * Math.sin(t) * 1.15,
        0.05 * Math.sin(a * 4),
      ];
    },
    (a, b) => [M.fin, b * 9, 0.4 + a * 0.8, 2],
  );
  p.sheet(
    5,
    9,
    (a, b) => [-0.95 - b * 0.55 - a * 0.16, 0.4 - b * 0.22 + a * 0.34 * Math.sin(b * 2.6 + 0.4), 0],
    (a, b) => [M.fin, b * 6, a * 0.6, 2],
  );
  p.sheet(
    5,
    9,
    (a, b) => [-1.0 - b * 0.5 - a * 0.16, -0.34 + b * 0.24 - a * 0.28 * Math.sin(b * 2.6 + 0.4), 0],
    (a, b) => [M.fin, b * 6, a * 0.6, 2],
  );
  p.tube(
    arc([0.34, 0.8, 0], [0.55, 1.75, 0], [1.5, 1.18, 0], 22),
    (k) => 0.03 * (1 - k * 0.62),
    7,
    (k) => [M.angler, 0.6, 0, k],
  );
  p.orb([1.55, 1.1, 0], [0.105, 0.125, 0.105], [M.lure, 0, 0, 1], 12);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    p.tube(
      arc(
        [1.55 + Math.cos(a) * 0.06, 1.02, Math.sin(a) * 0.06],
        [1.55 + Math.cos(a) * 0.17, 0.92, Math.sin(a) * 0.17],
        [1.55 + Math.cos(a) * 0.1, 0.74 - 0.06 * (i % 3), Math.sin(a) * 0.1],
        6,
      ),
      (k) => 0.011 * (1 - k * 0.7),
      4,
      (k) => [M.lure, k, 0, 1 + k * 0.4],
    );
  }
  for (let i = 0; i < 46; i++) {
    const a = R() * TAU,
      h = R() * 1.5 - 0.7,
      x = -0.9 + R() * 1.3;
    const q = Math.sqrt(Math.max(0, 1 - ((x + 0.1) / 1.02) ** 2)),
      b = [x, 0.06 + Math.sin(a) * 0.8 * q, Math.cos(a) * 0.645 * q];
    if (x > 0.1 && b[1] < 0.3) continue;
    const d = V.unit([x + 0.1, b[1] * 1.5, b[2] * 2]);
    p.tube([b, V.add(b, d, 0.05), V.add(b, [d[0] - 0.5, d[1], d[2]], 0.1)], (k) => 0.018 * (1 - k * 0.9), 4, [
      M.angler,
      1,
    ]);
  }
  return p.done();
}

export function penguin() {
  const p = pile(); // Fizz
  p.orb(
    [0, 0, 0],
    [0.46, 0.62, 0.44],
    (d) => [d[2] > 0.3 && d[1] < 0.4 && Math.abs(d[0]) < 0.66 - Math.max(0, d[1]) * 0.5 ? M.white : M.blue],
    22,
    (d) => 1 + 0.06 * d[1] * -1,
  );
  p.orb(
    [0, 0.56, 0.02],
    [0.36, 0.34, 0.34],
    (d) => [
      d[2] > 0.28 && d[1] < 0.52 - 0.5 * Math.max(0, 0.22 - Math.abs(d[0])) && Math.abs(d[0]) < 0.8
        ? M.white
        : M.blue,
    ],
    20,
  );
  for (const s of [1, -1]) {
    p.orb([s * 0.135, 0.61, 0.29], [0.068, 0.088, 0.05], [M.dark], 9);
    p.orb([s * 0.115, 0.64, 0.335], 0.02, [M.white, 1], 5);
    p.orb([s * 0.49, 0.1, 0], [0.075, 0.36, 0.19], (d) => [M.blue, 0, 0.5 - d[1] * 0.5, s > 0 ? 1 : 2], 12);
    p.orb([s * 0.19, -0.62, 0.16], [0.15, 0.055, 0.22], [M.orange], 9);
  }
  p.orb([0, 0.5, 0.36], [0.095, 0.058, 0.13], [M.orange], 9);
  p.tube(arc([0, 0.86, 0], [0.02, 1.0, 0], [0.1, 1.02, -0.02], 5), (k) => 0.03 * (1 - k * 0.8), 5, [M.blue]);
  return p.done();
}

export function crab() {
  const p = pile();
  p.orb(
    [0, 0, 0],
    [0.3, 0.16, 0.24],
    [M.crab],
    12,
    (d) => 1 + 0.1 * Math.max(0, noise(d[0] * 7, d[1] * 7, d[2] * 7)),
  );
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? 1 : -1,
      k = i % 4,
      a = (k - 1.5) * 0.42,
      c = Math.cos(a),
      z = Math.sin(a),
      q = [
        [s * 0.22 * c, 0.02, z * 0.22],
        [s * 0.62 * c, 0.34, z * 0.75],
        [s * 1.12 * c, 0.3, z * 1.35],
        [s * 1.42 * c, -0.3, z * 1.75],
      ];
    p.tube(
      [
        q[0],
        ...arc(q[0], q[1], q[2], 6).slice(1),
        ...arc(q[2], [s * 1.36 * c, 0.2, z * 1.65], q[3], 6).slice(1),
      ],
      (t) => 0.036 * (1 - t * 0.72),
      5,
      (t) => [M.crab, 0.3 + t * 0.5, t, 1 + i],
    );
  }
  for (const s of [1, -1]) {
    p.tube(
      arc([s * 0.14, 0, 0.2], [s * 0.34, 0.1, 0.5], [s * 0.12, 0.02, 0.66], 6),
      (t) => 0.04 + 0.02 * t,
      6,
      (t) => [M.crab, 0.6, t * 0.4, 9],
    );
    p.orb([s * 0.08, 0.13, 0.22], 0.03, [M.dark], 5);
  }
  return p.done();
}
export function seapig() {
  const p = pile(),
    R = rng(3);
  p.net(
    (x, y, z) => {
      let d = egg(x, y, z, 0, 0, 0, 0.5, 0.24, 0.25) + 0.012 * noise(x * 9, y * 9, z * 9);
      for (let i = 0; i < 5; i++)
        for (const s of [1, -1])
          d = smin(
            d,
            bone(x, y, z, -0.34 + i * 0.17, -0.08, s * 0.14, -0.36 + i * 0.18, -0.36, s * 0.22, 0.06, 0.035),
            0.05,
          );
      d = smin(d, bone(x, y, Math.abs(z), 0.12, 0.18, 0.07, 0.26, 0.52, 0.12, 0.045, 0.012), 0.05);
      d = smin(d, bone(x, y, Math.abs(z), -0.26, 0.16, 0.07, -0.42, 0.44, 0.1, 0.04, 0.012), 0.05);
      return d;
    },
    [-0.62, -0.44, -0.36],
    [0.62, 0.58, 0.36],
    0.034,
    (q) => [
      M.pig,
      0,
      smooth(-0.12, -0.34, q[1]),
      1 + Math.round((q[0] + 0.35) / 0.17) * 2 + (q[2] > 0 ? 1 : 0),
    ],
  );
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 2.4;
    p.tube(
      arc(
        [0.44, -0.08, Math.sin(a) * 0.12],
        [0.6, -0.12, Math.sin(a) * 0.22],
        [0.62, -0.26, Math.sin(a) * 0.24],
        4,
      ),
      0.016,
      4,
      [M.pig, 0.5],
    );
  }
  return p.done();
}

// what is left of a whale: skull towards the left, ribs like the frame of a boat
export function whalefall() {
  const p = pile(),
    R = rng(21);
  const spine = (k) => [
    -1.6 + k * 7.6,
    0.62 + 0.3 * Math.sin(k * 2.6 + 0.3) - k * 0.42,
    -0.1 * Math.sin(k * 3),
  ];
  p.net(
    (x, y, z) => {
      const az = Math.abs(z);
      let d = egg(x, y, z, -2.05, 0.45, 0, 0.62, 0.46, 0.66);
      d = smin(d, bone(x, y, az, -2.05, 0.55, 0.3, -1.95, 0.3, 0.86, 0.22, 0.14), 0.14);
      const t = clamp((-2.3 - x) / 2.6);
      const w = mix(0.52, 0.05, t ** 0.8),
        h = mix(0.2, 0.05, t),
        cy = 0.42 - 0.55 * t * t;
      d = smin(
        d,
        Math.max(Math.abs(y - cy) - h * (1 - 0.5 * (az / (w + 0.01)) ** 2), az - w, -2.3 - 2.6 - x, x + 2.0) -
          0.03,
        0.16,
      );
      d = smax(d, -(Math.hypot(x + 2.18, y - 0.36, az - 0.74) - 0.17), 0.08);
      d = smax(d, -bone(x, y, z, -2.5, 0.72, 0, -3.3, 0.5, 0, 0.1, 0.05), 0.06);
      return d + 0.012 * fbm(x * 5, y * 5, z * 5, 3);
    },
    [-5.1, -0.6, -1.15],
    [-1.25, 1.12, 1.15],
    0.062,
    [M.bone, 0.1],
  );
  for (const s of [1, -1])
    p.tube(
      arc([-1.75, 0.02, s * 0.74], [-3.6, -0.1, s * 1.62], [-5.05, -0.42 + (s > 0 ? 0.05 : 0), s * 0.2], 30),
      (k) => 0.125 - 0.055 * k + 0.03 * Math.sin(k * 3),
      11,
      (k) => [M.bone, k],
    );
  for (let i = 0; i < 26; i++) {
    const k = i / 25,
      c = spine(k),
      r = mix(0.17, 0.07, smooth(0.35, 1, k)),
      t = V.unit(V.sub(spine(k + 0.02), c));
    p.tube(
      [V.add(c, t, -0.095), V.add(c, t, 0), V.add(c, t, 0.095)],
      (q) => r * (1 + 0.14 * Math.abs(q * 2 - 1)),
      11,
      [M.bone, k],
    );
    const h = mix(0.46, 0.1, k) * (1 + 0.1 * R());
    if (k < 0.92) {
      p.tube(
        [V.add(c, [0, r * 0.7, 0]), [c[0] + 0.1, c[1] + h * 0.6, c[2]], [c[0] + 0.16, c[1] + h + r, c[2]]],
        (q) => 0.06 * (1 - q * 0.4),
        6,
        [M.bone, k],
        { flat: 0.45 },
      );
      for (const s of [1, -1])
        p.tube(
          [
            [c[0], c[1], c[2] + s * r * 0.7],
            [c[0] + 0.03, c[1] - 0.02, c[2] + s * (r + h * 0.75)],
          ],
          (q) => 0.055 * (1 - q * 0.35),
          6,
          [M.bone, k],
          { flat: 0.45 },
        );
    }
  }
  for (let i = 0; i < 11; i++)
    for (const s of [1, -1]) {
      const k = 0.035 + i * 0.046,
        c = spine(k),
        L = mix(1.0, 0.72, Math.abs(i - 4) / 7),
        gone = (i === 6 && s > 0) || (i === 9 && s < 0),
        w = 1.18 * L;
      if (gone) {
        p.tube(
          arc([c[0] - 0.3, -0.6, s * 1.5], [c[0] + 0.4, -0.42, s * 2.1], [c[0] + 1.2, -0.62, s * 1.9], 14),
          (q) => 0.062 - 0.02 * q,
          8,
          (q) => [M.bone, q],
        );
        continue;
      }
      const a = [c[0], c[1] - 0.02, c[2] + s * 0.16],
        m1 = [c[0] + 0.06, c[1] + 0.22, s * w * 1.12],
        m2 = [c[0] + 0.3 + 0.12 * R(), -0.62, s * w * (0.8 + R() * 0.12)];
      const up = arc(a, m1, [c[0] + 0.14, c[1] - 0.52, s * w * 1.06], 12),
        dn = arc([c[0] + 0.14, c[1] - 0.52, s * w * 1.06], [c[0] + 0.2, c[1] - 1.05, s * w * 1.0], m2, 10);
      p.tube(
        [...up, ...dn.slice(1)],
        (q) => 0.082 * (1 - 0.42 * q) * (1 + 0.12 * Math.sin(q * 9 + i)),
        9,
        (q) => [M.bone, q],
        { flat: 0.72 },
      );
    }
  return p.done();
}
export const spineAt = (k) => [
  -1.6 + k * 7.6,
  0.62 + 0.3 * Math.sin(k * 2.6 + 0.3) - k * 0.42,
  -0.1 * Math.sin(k * 3),
];

// something very large that was there all the time
export function giant() {
  const p = pile();
  p.net(
    (x, y, z) => {
      const az = Math.abs(z);
      let d = egg(x, y, z, 1.6, 0, 0, 5.2, 1.55, 1.45);
      d = smin(d, bone(x, y, z, 2.2, 0.25, 0, 6.1, 0.35, 0, 1.45, 1.25), 0.8);
      d = smin(d, bone(x, y, z, -2.6, 0.1, 0, -8.2, 0.35, 0, 1.05, 0.2), 0.9);
      d = smin(d, bone(x, y, z, 2.2, -1.42, 0, 5.8, -1.05, 0, 0.16, 0.1), 0.16);
      d = smin(d, egg(x, y, z, -3.6, 1.05, 0, 0.8, 0.3, 0.22), 0.3);
      const f = Math.max(
        Math.abs(y - 0.36 - 0.02 * az) - 0.1,
        Math.hypot(x + 8.4 + az * 0.34, az * 0.55) - 0.95,
      );
      d = smin(d, f, 0.25);
      d = smin(d, bone(x, y, az, 1.7, -1.1, 1.2, 0.7, -1.75, 2.0, 0.34, 0.12), 0.25);
      d +=
        0.03 * fbm(x * 1.6, y * 2.2, z * 2.2, 3) +
        (x > 1 ? 0.022 * Math.sin(y * 7 + noise(x, y * 2, z) * 4) * smooth(5, 0, x) : 0);
      return smax(d, -(Math.hypot(x - 1.55, y + 0.55, az - 1.33) - 0.16), 0.1);
    },
    [-9.6, -2.3, -2.6],
    [7.7, 1.9, 2.6],
    0.2,
    [M.whale],
  );
  for (const s of [1, -1]) p.orb([1.55, -0.55, s * 1.24], 0.15, [M.eye, 1], 10);
  return p.done();
}
export function knob() {
  const p = pile();
  p.orb(
    [0, 0, 0],
    1,
    [M.reef],
    9,
    (d) => 1 + 0.3 * noise(d[0] * 2.2, d[1] * 2.2, d[2] * 2.2) + 0.12 * noise(d[0] * 6, d[1] * 6, d[2] * 6),
  );
  return p.done();
}
// the ledge, its edge, the wall and the floor under it. at(x, z) says how high the ground is
export function ground(top, low, edge) {
  const p = pile(),
    lump = (x, y, z) => 0.34 * fbm(x * 0.3, y * 0.3, z * 0.3, 4) + 0.1 * noise(x * 1.3, y * 1.3, z * 1.3),
    up = (x, z) => top + lump(x, 0, z) + 0.05 * (edge - z) * 0.5 - 0.3 * smooth(edge - 1.1, edge, z),
    foot = edge - 6,
    down = (x, z) => low + lump(x, 40, z) - 0.05 * (z - foot) + 1.2 * smooth(foot + 2.2, foot, z),
    nx = 130,
    na = 250,
    id = () => [M.reef];
  const point = (a, b) => {
    const x = (b - 0.5) * 34;
    if (a < 0.46) {
      const z = -24 + (a / 0.46) ** 0.75 * (24 + edge);
      return [x, up(x, z), z];
    }
    if (a < 0.74) {
      const k = (a - 0.46) / 0.28,
        y = mix(up(x, edge), down(x, foot), k),
        w = Math.sin(k * Math.PI);
      return [
        x,
        y,
        edge -
          6 * smooth(0.22, 1, k) +
          w * (0.35 + 1.5 * fbm(x * 0.28, y * 0.34, 7, 4) + 0.35 * noise(x * 0.9, y * 1.1, 3)) -
          0.1 * w,
      ];
    }
    const z = foot + ((a - 0.74) / 0.26) ** 1.3 * 17;
    return [x, down(x, z), z];
  };
  p.sheet(na, nx, point, id);
  return {
    geo: p.done(),
    up,
    down,
    wall: (x, y) => {
      const k = clamp((up(x, edge) - y) / (up(x, edge) - down(x, foot)));
      return point(0.46 + k * 0.28, x / 34 + 0.5);
    },
  };
}
