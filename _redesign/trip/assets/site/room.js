// The room and what is in it, in metres. Everything is cut finely enough to bend.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { V, at, ball, can, ring, turn, pipe, geo, sheet, blob, join, paint } from './kit/geo.js';
import { bomb } from './kit/studio.js';
import { field, cut, half } from './type.js';
import { HW, HT, ZB, ZF, WIN } from './light.js';

const steps = (len, r, max) => {
  const n = Math.max(1, Math.round((len - 2 * r) / max)),
    a = [0];
  for (let i = 0; i <= n; i++) a.push(r + ((len - 2 * r) * i) / n);
  a.push(len);
  return a.map((v) => v - len / 2);
};
// a block with worn edges and enough cuts to bend; uv is in metres, v along the longest side
export function brick(w, h, d, r = 0.008, max = 0.16) {
  const P = [],
    N = [],
    U = [],
    I = [],
    S = [steps(w, r, max), steps(h, r, max), steps(d, r, max)],
    H = [w / 2 - r, h / 2 - r, d / 2 - r],
    long = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
  for (let ax = 0; ax < 3; ax++)
    for (const sg of [-1, 1]) {
      const a = (ax + 1) % 3,
        b = (ax + 2) % 3,
        A = S[a],
        B = S[b],
        o = P.length / 3,
        half = [w, h, d][ax] / 2;
      for (const vb of B)
        for (const va of A) {
          const p = [0, 0, 0];
          p[ax] = sg * half;
          p[a] = va;
          p[b] = vb;
          const q = p.map((v, i) => clamp(v, -H[i], H[i])),
            n = p.map((v, i) => v - q[i]),
            l = Math.hypot(...n) || 1;
          P.push(...q.map((v, i) => v + (n[i] / l) * r));
          N.push(...n.map((v) => v / l));
          const v = long === ax ? vb : p[long],
            u = p[[0, 1, 2].find((i) => i !== long && i !== ax) ?? a];
          U.push(u, v);
        }
      const na = A.length,
        nb = B.length;
      for (let j = 0; j < nb - 1; j++)
        for (let i = 0; i < na - 1; i++) {
          const s = o + j * na + i;
          sg > 0
            ? I.push(s, s + 1, s + na, s + 1, s + na + 1, s + na)
            : I.push(s, s + na, s + 1, s + 1, s + na, s + na + 1);
        }
    }
  return geo(P, N, I, U);
}
const between = (x0, x1, y0, y1, z0, z1, r, max) =>
  brick(x1 - x0, y1 - y0, z1 - z0, r, max).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const flat = (g, n) => {
  const a = g.attributes.normal;
  for (let i = 0; i < a.count; i++) a.setXYZ(i, ...n);
  return g;
};

/* Where things stand. A narrow screen gets a narrower room full of the same things. */
export const PLAN = (tall) =>
  tall
    ? {
        shelf: 0.7,
        sx: [-0.98, 0.98],
        rows: [
          ['PRANAV', -1.03, 2.74, 0.338, 0.86, 0.006],
          ['GARG', -1.03, 1.86, 0.512, 0.86, 0.004],
        ],
        table: [-0.3, -0.62],
        chair: [0.8, -1.02, -0.62],
        pot: [1.32, -2.02],
        rug: [0.12, -0.55, 1.12, 0.84],
        block: -0.44,
        pitch: 0.165,
        lamp: 0.46,
        radio: -0.8,
        books: 5,
      }
    : {
        shelf: 0.92,
        sx: [-1.12, 1.22],
        rows: [
          ['PRANAV', -2.05, 2.72, 0.668, 0.68, 0.018],
          ['GARG', -2.05, 2.02, 1.012, 0.68, 0.018],
        ],
        table: [-0.42, -0.72],
        chair: [1.02, -1.0, -0.62],
        pot: [1.86, -1.98],
        rug: [0.24, -0.74, 1.2, 0.8],
        block: -0.34,
        pitch: 0.172,
        lamp: 0.74,
        radio: -0.8,
        books: 1.08,
      };

export function furnish(tall) {
  const plan = PLAN(tall),
    M = { plain: [], wood: [], gloss: [] },
    things = {},
    add = (name, mat, g) => ((things[name] ||= {})[mat] ||= []).push(g),
    room = (mat, g) => add('room', mat, g);
  const CREAM = '#e9e2cf',
    WHITE = '#efe9da',
    BRASS = '#b98a3e';
  // the lettering decides where the lines on the wall run, so it comes first
  const F = field(plan.rows, { x0: -2.9, x1: 2.9, y0: 0.4, y1: 3.1, k: 150 }),
    xs = plan.rows[0][1] - 0.06,
    xe = xs + (tall ? 2.2 : 4.25),
    skin = cut(F, { x0: xs, x1: xe, y0: 1 - (tall ? 0.06 : -0.2), y1: 2.8 }, tall ? 0.0115 : 0.0145);
  {
    // puffed letters, like enamel: the height follows how far in you are
    const { P, I } = skin,
      n = P.length / 3,
      Q = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      U = new Float32Array(n * 2),
      up = (d) => {
        const t = clamp(d / 0.062);
        return 0.01 + 0.034 * Math.sqrt(1 - (1 - t) ** 2);
      },
      e = 0.007,
      S = [],
      SN = [],
      SU = [],
      SI = [];
    for (let i = 0; i < n; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        d = P[i * 3 + 2],
        h = (v) => up(Math.max(0, v));
      Q[i * 3] = x;
      Q[i * 3 + 1] = y;
      Q[i * 3 + 2] = ZB + up(d);
      let gx = (h(F.at(x + e, y)) - h(F.at(x - e, y))) / (2 * e),
        gy = (h(F.at(x, y + e)) - h(F.at(x, y - e))) / (2 * e);
      const l = Math.hypot(gx, gy, 1);
      N[i * 3] = -gx / l;
      N[i * 3 + 1] = -gy / l;
      N[i * 3 + 2] = 1 / l;
      U[i * 2] = x;
      U[i * 2 + 1] = y;
    }
    add('name', 'letter', geo(Q, N, I, U));
    const seen = new Map();
    for (let i = 0; i < I.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const a = I[i + k],
          b = I[i + ((k + 1) % 3)],
          key = Math.min(a, b) * 1e6 + Math.max(a, b);
        seen.has(key) ? seen.set(key, null) : seen.set(key, [a, b]);
      }
    for (const s of seen.values()) {
      if (!s) continue;
      const [a, b] = s,
        ax = P[a * 3],
        ay = P[a * 3 + 1],
        bx = P[b * 3],
        by = P[b * 3 + 1],
        l = Math.hypot(bx - ax, by - ay) || 1,
        nx = (by - ay) / l,
        ny = -(bx - ax) / l,
        o = S.length / 3;
      S.push(ax, ay, ZB, bx, by, ZB, bx, by, ZB + 0.01, ax, ay, ZB + 0.01);
      for (let q = 0; q < 4; q++) SN.push(nx, ny, 0);
      SU.push(ax, ay, bx, by, bx, by, ax, ay);
      SI.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    add('name', 'letter', geo(S, SN, SI, SU));
  }
  /* walls: uv is the place on one long unrolled sheet of paper, so the lines run round the corners */
  room(
    'wall',
    flat(
      sheet(104, 64, (u, v) => [mix(-HW, HW, u), v * HT, ZB]),
      [0, 0, 1],
    ),
  );
  {
    const g = things.room.wall[0],
      p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
  }
  const side = (sg, holes) => {
    const zs = [ZB, ZF, ...holes.flatMap((w) => [w.z0, w.z1])].sort((a, b) => a - b),
      ys = [0, HT, ...(holes.length ? [holes[0].y0, holes[0].y1] : [])].sort((a, b) => a - b),
      cuts = (L, m) =>
        L.slice(1)
          .flatMap((b, i) => {
            const n = Math.max(1, Math.round((b - L[i]) / m));
            return Array.from({ length: n }, (_, k) => mix(L[i], b, k / n));
          })
          .concat(L.at(-1)),
      Z = cuts(zs, 0.075),
      Y = cuts(ys, 0.06),
      P = [],
      N = [],
      U = [],
      I = [];
    for (const y of Y)
      for (const z of Z) {
        P.push(sg * HW, y, z);
        N.push(-sg, 0, 0);
        U.push(sg * (HW + z - ZB), y);
      }
    for (let j = 0; j < Y.length - 1; j++)
      for (let i = 0; i < Z.length - 1; i++) {
        const z = (Z[i] + Z[i + 1]) / 2,
          y = (Y[j] + Y[j + 1]) / 2;
        if (holes.some((w) => z > w.z0 && z < w.z1 && y > w.y0 && y < w.y1)) continue;
        const s = j * Z.length + i,
          n = Z.length;
        sg < 0
          ? I.push(s, s + n, s + 1, s + 1, s + n, s + n + 1)
          : I.push(s, s + 1, s + n, s + 1, s + n + 1, s + n);
      }
    return geo(P, N, I, U);
  };
  room('wall', side(-1, WIN));
  room('wall', side(1, []));
  room(
    'ceil',
    flat(
      sheet(56, 70, (u, v) => [mix(-HW, HW, u), HT, mix(ZB, ZF, v)]),
      [0, -1, 0],
    ),
  );
  {
    const g = flat(
        sheet(96, 116, (u, v) => [mix(-HW, HW, u), 0, mix(ZB, ZF, v)]),
        [0, 1, 0],
      ),
      p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
    room('floor', g);
  }
  // skirting, and the moulding under the ceiling
  for (const [y, h, d] of [
    [0, 0.13, 0.018],
    [HT - 0.075, 0.075, 0.055],
  ]) {
    const p = (g, c = WHITE) => room('plain', paint(g, c, 0.45));
    p(between(-HW, HW, y, y + h, ZB, ZB + d, 0.006, 0.1));
    p(between(-HW, -HW + d, y, y + h, ZB, ZF, 0.006, 0.1));
    p(between(HW - d, HW, y, y + h, ZB, ZF, 0.006, 0.1));
  }
  for (const w of WIN) {
    const X = -HW,
      o = 0.16,
      p = (g) => room('plain', paint(g, WHITE, 0.4)),
      y0 = w.y0,
      y1 = w.y1,
      z0 = w.z0,
      z1 = w.z1;
    p(between(X - o, X + 0.022, y0 - 0.07, y0, z0 - 0.08, z1 + 0.08, 0.006));
    p(between(X - o, X + 0.022, y1, y1 + 0.08, z0 - 0.08, z1 + 0.08, 0.006));
    p(between(X - o, X + 0.022, y0, y1, z0 - 0.08, z0, 0.006));
    p(between(X - o, X + 0.022, y0, y1, z1, z1 + 0.08, 0.006));
    p(between(X - 0.05, X + 0.07, y0 - 0.03, y0 + 0.005, z0 - 0.13, z1 + 0.13, 0.01)); // sill
    for (const f of [1 / 4, 3 / 4])
      p(between(X - 0.11, X - 0.08, y0, y1, mix(z0, z1, f) - 0.013, mix(z0, z1, f) + 0.013, 0.004));
    for (const f of [1 / 3, 2 / 3])
      p(between(X - 0.11, X - 0.08, mix(y0, y1, f) - 0.014, mix(y0, y1, f) + 0.014, z0, z1, 0.004));
    p(between(X - 0.12, X - 0.07, y0, y1, (z0 + z1) / 2 - 0.022, (z0 + z1) / 2 + 0.022, 0.004));
    const rod = can(0.013, 0.013, z1 - z0 + 1.0, 12, false);
    room(
      'gloss',
      paint(
        at(rod, X + 0.1, y1 + 0.16, clamp((z0 + z1) / 2, ZB + (z1 - z0 + 1) / 2 + 0.02, 9), Math.PI / 2),
        BRASS,
        0.3,
        1,
      ),
    );
    for (const s of [-1, 1])
      room(
        'gloss',
        paint(
          at(
            ball(0.026, 16, 12),
            X + 0.1,
            y1 + 0.16,
            clamp((z0 + z1) / 2, ZB + (z1 - z0 + 1) / 2 + 0.02, 9) + (s * (z1 - z0 + 1.0)) / 2,
          ),
          BRASS,
          0.3,
          1,
        ),
      );
  }
  // curtains: flat here, hung in folds by the material. aM: where the panel starts and ends, and a number of its own
  const hang = (z0, z1, seed, nx, ny) => {
      const g = flat(
          sheet(nx, ny, (u, v) => [-HW + 0.1, mix(0.03, WIN[0].y1 + 0.155, v), mix(z1, z0, u)]),
          [1, 0, 0],
        ),
        n = g.attributes.position.count,
        a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([z0, z1, seed], i * 3);
      g.setAttribute('aM', new T.BufferAttribute(a, 3));
      return g;
    },
    cloth = [
      [-2.36, -1.66],
      [-0.98, -0.1],
    ];
  add('curtain', 'curtain', hang(...cloth[0], 1, 120, 150));
  add('curtain', 'curtain', hang(...cloth[1], 2, 150, 150));
  add('curtain', 'curtain', hang(-0.02, 0.52, 3, 60, 60));
  add('curtain', 'curtain', hang(1.18, 1.8, 4, 60, 60));
  room(
    'out',
    flat(
      sheet(30, 30, (u, v) => [-HW - 1.1, mix(-0.6, 4, v), mix(3.4, -4.6, u)]),
      [1, 0, 0],
    ),
  );
  {
    const [cx, cz, a, b] = plan.rug,
      g = sheet(90, 64, (u, v) => {
        const x = (u - 0.5) * 2,
          z = (v - 0.5) * 2,
          e = Math.max(Math.abs(x), Math.abs(z));
        return [cx + x * a, 0.013 * (1 - smooth(0.985, 1, e)) + 0.001, cz + z * b];
      });
    add('rug', 'rug', g);
  }

  /* the armchair */
  {
    const [cx, cz, yaw] = plan.chair,
      rb = (x, y, z, a, b, c, r) => {
        const X = Math.abs(x) - a + r,
          Y = Math.abs(y) - b + r,
          Z = Math.abs(z) - c + r;
        return (
          Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r
        );
      },
      sm = (a, b, k) => {
        const h = Math.max(k - Math.abs(a - b), 0) / k;
        return Math.min(a, b) - h * h * k * 0.25;
      };
    const f = (x, y, z) => {
      const zb = z + (y - 0.4) * 0.2 + x * x * -0.1;
      let d = rb(x, y - 0.27, z - 0.02, 0.4, 0.1, 0.37, 0.09);
      d = sm(
        d,
        rb(x, y - 0.43 + (x * x + (z - 0.08) ** 2) * 0.16, z - 0.09, 0.295, 0.085, 0.335, 0.08),
        0.012,
      );
      d = sm(d, rb(x, y - 0.64, zb + 0.3, 0.41, 0.33, 0.115, 0.112), 0.02);
      d = sm(
        d,
        rb(Math.abs(x) - 0.395, y - 0.42 + Math.max(0, z) * 0.1, z - 0.03, 0.108, 0.205, 0.385, 0.105),
        0.02,
      );
      for (const s of [-0.17, 0.17]) {
        const b = Math.hypot(x - s, y - 0.7, zb + 0.175);
        d += 0.028 * Math.exp(-b * b * 420);
      }
      return d;
    };
    const g = blob(f, [-0.54, 0.13, -0.58], [0.54, 1.02, 0.47], 0.024),
      p = g.attributes.position,
      uv = new Float32Array(p.count * 2);
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const mat = new T.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i);
      uv[i * 2 + 1] = p.getY(i) - p.getZ(i);
    }
    add('chair', 'cloth', g.applyMatrix4(mat));
    for (const x of [-0.33, 0.33])
      for (const z of [-0.28, 0.33])
        add('chair', 'wood', at(can(0.026, 0.015, 0.2, 14), x * 1.03, 0.1, z * 1.03).applyMatrix4(mat));
    for (const s of [-0.17, 0.17])
      add(
        'chair',
        'gloss',
        paint(
          at(ball(0.02, 14, 10), s, 0.7, -0.178 + 0.0, 0, 0, 0, [1, 1, 0.6]),
          '#a4571c',
          0.6,
        ).applyMatrix4(mat),
      );
    plan.chairM = mat;
  }
  /* the low table, with tea on it */
  const [tx, tz] = plan.table,
    TH = 0.43;
  {
    const top = turn(
        [
          [0, TH],
          [0.12, TH],
          [0.24, TH],
          [0.36, TH],
          [0.445, TH],
          [0.458, TH - 0.008],
          [0.46, TH - 0.02],
          [0.45, TH - 0.036],
          [0.42, TH - 0.042],
          [0.2, TH - 0.042],
          [0, TH - 0.042],
        ],
        72,
      ),
      p = top.attributes.position,
      uv = top.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
    add('table', 'wood', top.translate(tx, 0, tz));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      add(
        'table',
        'wood',
        pipe(
          [
            V(tx + Math.cos(a) * 0.22, TH - 0.04, tz + Math.sin(a) * 0.22),
            V(tx + Math.cos(a) * 0.3, 0.2, tz + Math.sin(a) * 0.3),
            V(tx + Math.cos(a) * 0.37, 0, tz + Math.sin(a) * 0.37),
          ],
          (t) => 0.024 - 0.009 * t,
          12,
          10,
        ),
      );
    }
    const cx = tx + 0.24,
      cz = tz + 0.1,
      C = (g, c, r = 0.16) => add('cup', 'gloss', paint(g.translate(cx, TH, cz), c, r));
    C(
      turn(
        [
          [0, 0.004],
          [0.04, 0.004],
          [0.066, 0.011],
          [0.078, 0.018],
          [0.079, 0.021],
          [0.066, 0.015],
          [0.04, 0.009],
          [0, 0.009],
        ],
        48,
      ),
      '#e7ddc6',
    );
    C(
      turn(
        [
          [0, 0.012],
          [0.02, 0.012],
          [0.024, 0.016],
          [0.036, 0.03],
          [0.044, 0.052],
          [0.046, 0.072],
          [0.0445, 0.073],
          [0.042, 0.052],
          [0.034, 0.032],
          [0.02, 0.02],
          [0, 0.019],
        ],
        48,
      ),
      '#e7ddc6',
    );
    C(
      turn(
        [
          [0.0472, 0.06],
          [0.0476, 0.064],
          [0.0466, 0.0675],
        ],
        48,
      ),
      '#c2591c',
    );
    C(
      pipe(
        [V(0.044, 0.061, 0), V(0.066, 0.062, 0), V(0.07, 0.046, 0), V(0.056, 0.033, 0), V(0.038, 0.034, 0)],
        0.0045,
        8,
        24,
      ),
      '#e7ddc6',
    );
    add(
      'cup',
      'tea',
      flat(
        sheet(12, 12, (u, v) => {
          const r = u * 0.0436,
            a = v * TAU;
          return [cx + Math.cos(a) * r, TH + 0.061, cz + Math.sin(a) * r];
        }),
        [0, 1, 0],
      ),
    );
  }
  /* the shelf and what lives on it */
  const SH = plan.shelf,
    SZ = ZB + 0.13;
  {
    const [a, b] = plan.sx;
    add('shelf', 'wood', between(a, b, SH - 0.03, SH, ZB, ZB + 0.26, 0.006, 0.08));
    for (const x of [mix(a, b, 0.16), mix(a, b, 0.84)]) {
      add(
        'shelf',
        'gloss',
        paint(between(x - 0.012, x + 0.012, SH - 0.17, SH - 0.03, ZB, ZB + 0.018, 0.003), BRASS, 0.35, 1),
      );
      add(
        'shelf',
        'gloss',
        paint(between(x - 0.012, x + 0.012, SH - 0.042, SH - 0.03, ZB, ZB + 0.22, 0.003), BRASS, 0.35, 1),
      );
    }
    const x = plan.radio,
      W = (g) => g.translate(x, SH, SZ);
    add('radio', 'wood', W(between(-0.155, 0.155, 0.012, 0.2, -0.07, 0.06, 0.022, 0.05)));
    add(
      'radio',
      'gloss',
      paint(W(between(-0.143, 0.143, 0.024, 0.188, 0.055, 0.064, 0.004, 0.05)), '#d9cba6', 0.5),
    );
    for (const s of [-0.1, 0.1])
      add(
        'radio',
        'gloss',
        paint(W(between(s - 0.02, s + 0.02, 0, 0.014, -0.05, 0.04, 0.004)), '#3a2a20', 0.6),
      );
    const gr = [];
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++)
        if (Math.hypot(i - 4, j - 4) < 4.4)
          gr.push(
            at(
              can(0.0042, 0.0042, 0.003, 7),
              -0.068 + (i - 4) * 0.0135,
              0.106 + (j - 4) * 0.0135,
              0.0655,
              Math.PI / 2,
            ),
          );
    add('radio', 'gloss', paint(W(join(gr)), '#96805a', 0.8));
    add('radio', 'gloss', paint(W(at(ring(0.064, 0.0035, 40, 8), -0.068, 0.106, 0.065)), BRASS, 0.3, 1));
    add(
      'radio',
      'gloss',
      paint(W(at(can(0.036, 0.038, 0.008, 32), 0.074, 0.125, 0.068, Math.PI / 2)), '#f2c25a', 0.3, 0, 0.55),
    );
    add('radio', 'gloss', paint(W(at(can(0.003, 0.003, 0.03, 6), 0.074, 0.135, 0.074)), '#b3361b', 0.5));
    for (const s of [0.05, 0.098])
      add(
        'radio',
        'gloss',
        paint(W(at(can(0.013, 0.014, 0.018, 20), s, 0.058, 0.072, Math.PI / 2)), BRASS, 0.28, 1),
      );
    {
      const cx = tall ? -0.585 : -0.53,
        r = 0.062,
        cy = SH + r + 0.016,
        g = (m, c, ro = 0.4, me = 0, gl = 0) =>
          add('clock', 'gloss', paint(m.translate(cx, cy, SZ), c, ro, me, gl));
      g(at(can(r, r, 0.05, 40), 0, 0, 0, Math.PI / 2), '#b8431c', 0.3);
      g(at(can(r * 0.9, r * 0.9, 0.002, 40), 0, 0, 0.0262, Math.PI / 2), '#f3ead3', 0.6);
      g(at(ring(r * 0.93, 0.006, 40, 8), 0, 0, 0.026), BRASS, 0.3, 1);
      for (const s of [-1, 1]) {
        g(at(can(0.005, 0.003, 0.03, 8), s * 0.036, -0.06, 0, 0, 0, s * 0.5), BRASS, 0.3, 1);
        g(at(ball(0.021, 16, 10), s * 0.034, 0.062, 0, 0, 0, 0, [1, 0.75, 1]), BRASS, 0.3, 1);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g(
          at(
            brick(i % 3 ? 0.002 : 0.004, 0.008, 0.001, 0.0004),
            Math.sin(a) * r * 0.74,
            Math.cos(a) * r * 0.74,
            0.0275,
            0,
            0,
            -a,
          ),
          '#2a1c14',
          0.6,
        );
      }
      plan.clock = [cx, cy, SZ + 0.029];
      const hand = (w, l, z) => paint(brick(w, l, 0.0015, 0.0005).translate(0, l * 0.38, z), '#2a1c14', 0.5);
      things.hour = { gloss: [hand(0.005, 0.034, 0)], solo: true };
      things.min = { gloss: [hand(0.0035, 0.05, 0.0014)], solo: true };
      things.sec = {
        gloss: [paint(brick(0.0016, 0.056, 0.001, 0.0004).translate(0, 0.016, 0.0028), '#c23a16', 0.5)],
        solo: true,
      };
    }
    let bx = plan.books;
    if (bx < 2)
      [
        [0.03, 0.2, '#6b2c1d'],
        [0.022, 0.175, '#c9922e'],
        [0.036, 0.215, '#2f5a50'],
        [0.026, 0.19, '#a8481f'],
      ].forEach(([w, h, c], i) => {
        const g = between(-w / 2, w / 2, 0, h, -0.075, 0.065, 0.004, 0.05);
        if (i === 3) at(g, 0.035, 0, 0, 0, 0, 0.16);
        g.translate(bx, SH, SZ);
        add('books', 'gloss', paint(g, c, 0.7));
        bx += w + 0.002;
      });
    // the lamp; Fizz the penguin turns up in the same spot
    const lx = plan.lamp,
      L = (g) => g.translate(lx, SH, SZ);
    add(
      'lamp',
      'gloss',
      paint(
        L(
          turn(
            [
              [0, 0],
              [0.05, 0],
              [0.053, 0.006],
              [0.05, 0.014],
              [0.036, 0.022],
              [0.05, 0.05],
              [0.056, 0.078],
              [0.046, 0.108],
              [0.022, 0.128],
              [0.013, 0.14],
              [0.012, 0.17],
              [0, 0.172],
            ],
            40,
          ),
        ),
        '#1f6a66',
        0.12,
      ),
    );
    add('lamp', 'gloss', paint(L(can(0.005, 0.005, 0.06, 10).translate(0, 0.19, 0)), BRASS, 0.3, 1));
    add(
      'lamp',
      'shade',
      L(
        turn(
          [
            [0.118, 0.19],
            [0.112, 0.22],
            [0.103, 0.27],
            [0.094, 0.32],
            [0.087, 0.35],
            [0.0855, 0.35],
            [0.0925, 0.32],
            [0.1015, 0.27],
            [0.1105, 0.22],
            [0.1165, 0.19],
            [0.118, 0.19],
          ],
          56,
        ),
      ),
    );
    plan.lampAt = [lx, SH + 0.26, SZ];
  }
  {
    // the bomb, on the table
    const b = bomb({ fine: 1 }),
      s = 0.105,
      j = (g, c, r, m = 0, gl = 0) => paint(g, c, r, m, gl),
      bx = tx - 0.16,
      bz = tz + 0.02,
      put = (g) =>
        g
          .rotateY(-0.25)
          .scale(s, s, s)
          .translate(bx, TH + s * 0.985, bz);
    things.bomb = {
      gloss: [
        put(j(b.body, '#15161a', 0.16)),
        put(j(b.cap, '#22242a', 0.28, 0.3)),
        put(j(b.fuse, '#c9b48b', 0.9)),
        put(j(b.crack, '#f4f0e6', 0.6, 0, 0.18)),
      ],
      solo: true,
    };
    const e = b.end
      .clone()
      .applyAxisAngle(V(0, 1, 0), -0.25)
      .multiplyScalar(s);
    plan.spark = [bx + e.x, TH + s * 0.985 + e.y, bz + e.z];
    b.star.translate(-b.end.x, -b.end.y, -b.end.z);
    things.star = { gloss: [paint(b.star.scale(s, s, s), '#ff6a24', 0.5, 0, 1.6)], solo: true };
    plan.bomb = [bx, TH + s, bz];
  }
  {
    // five rounded tiles in golden and white, letters in navy; the letters come from the same alphabet as the name
    const w = plan.pitch * 0.885;
    plan.tile = w;
    const g = brick(w, w, w * 0.8, w * 0.16, 0.05),
      p = g.attributes.position,
      uv = g.attributes.uv,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, n.getZ(i) > 0.55 ? p.getX(i) / w + 0.5 : -9, p.getY(i) / w + 0.5);
    [...'CATER'].forEach((l, i) => {
      const h = g.clone(),
        a = h.attributes.uv;
      for (let k = 0; k < a.count; k++) if (a.getX(k) > -5) a.setX(k, clamp(a.getX(k), 0.02, 0.98) + i);
      things['tile' + i] = { tile: [h], solo: true };
    });
    plan.tileAt = (i) => [plan.block + i * plan.pitch, SH + w / 2, SZ + 0.02, i % 2 ? 0.06 : -0.05];
  }
  {
    // Fizz
    const E = (r, x, y, z, s, c, ro = 0.45, rx = 0, rz = 0) =>
        paint(at(ball(r, 28, 20), x, y, z, rx, 0, rz, s), c, ro),
      B = '#2f86d6',
      g = [];
    g.push(
      E(0.09, 0, 0.1, 0, [1, 1.16, 0.94], B),
      E(0.075, 0, 0.19, 0.004, [1.02, 0.96, 0.96], B),
      E(0.076, 0, 0.088, 0.024, [0.92, 1.1, 0.92], '#f6fbff'),
      E(0.056, -0.026, 0.184, 0.034, [0.72, 0.84, 0.74], '#f6fbff'),
      E(0.056, 0.026, 0.184, 0.034, [0.72, 0.84, 0.74], '#f6fbff'),
      paint(at(new T.ConeGeometry(0.019, 0.042, 20), 0, 0.176, 0.092, Math.PI / 2 + 0.1), '#f7a820', 0.4),
      E(0.026, -0.04, 0.006, 0.045, [1.2, 0.5, 1.6], '#f7a820'),
      E(0.026, 0.04, 0.006, 0.045, [1.2, 0.5, 1.6], '#f7a820'),
      E(0.04, -0.094, 0.108, 0.004, [0.38, 1.35, 0.72], B, 0.45, 0, -0.42),
      E(0.04, 0.098, 0.118, 0.004, [0.38, 1.35, 0.72], B, 0.45, 0, 0.75),
    );
    for (const s of [-1, 1]) {
      g.push(
        E(0.0115, s * 0.027, 0.2, 0.0735, [1, 1.2, 0.5], '#14223f', 0.1),
        E(0.0036, s * 0.027 + 0.003, 0.2045, 0.0795, 1, '#ffffff', 0.2),
      );
    }
    things.fizz = { gloss: g, solo: true };
  }
  /* the plant: a few stems in a pot, and every vine it could ever grow */
  const [px, pz] = plan.pot,
    r = rng(11),
    leaves = [],
    stems = [],
    LF = (p, d, up, s, birth) => leaves.push({ p, d, up, s, birth, seed: r() });
  {
    add(
      'pot',
      'gloss',
      paint(
        turn(
          [
            [0, 0],
            [0.11, 0],
            [0.125, 0.01],
            [0.15, 0.16],
            [0.172, 0.27],
            [0.176, 0.3],
            [0.168, 0.305],
            [0.158, 0.3],
            [0.15, 0.275],
            [0, 0.27],
          ],
          56,
        ).translate(px, 0, pz),
        '#b5512a',
        0.62,
      ),
    );
    add(
      'pot',
      'gloss',
      paint(
        turn(
          [
            [0, 0.275],
            [0.08, 0.278],
            [0.152, 0.27],
          ],
          30,
        ).translate(px, 0, pz),
        '#2a1c13',
        0.95,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.4,
        h = 0.72 + (i % 4) * 0.13 - (tall ? 0.16 : 0),
        o = 0.1 + 0.2 * r(),
        P = [
          V(px + Math.cos(a) * 0.04, 0.26, pz + Math.sin(a) * 0.04),
          V(px + Math.cos(a) * o * 0.45, 0.26 + h * 0.5, pz + Math.sin(a) * o * 0.4),
          V(px + Math.cos(a) * o, 0.26 + h * 0.86, pz + Math.sin(a) * o * 0.7),
        ];
      stems.push([P, 0.008, 0]);
      LF(P[2], V(Math.cos(a) * 0.9, 0.25, Math.sin(a) * 0.7 + 0.35), V(0, 1, 0.1), 0.3 + 0.08 * r(), -1);
      if (i % 2 === 0)
        LF(
          P[1].clone().lerp(P[2], 0.45),
          V(Math.cos(a + 2) * 0.9, 0.3, Math.sin(a + 2) * 0.6 + 0.4),
          V(0, 1, 0.1),
          0.24,
          -1,
        );
    }
  }
  const vine = (pts, b0, b1, side, gap = 0.105, size = 0.19) => {
    const P = pts.map((p) => V(...p)),
      c = new T.CatmullRomCurve3(P, false, 'centripetal'),
      n = Math.max(3, Math.floor(c.getLength() / gap));
    stems.push([P, 0.0075, b0, b1]);
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        q = c.getPointAt(t),
        d = c.getTangentAt(t),
        s = i % 2 ? 1 : -1,
        x = V().crossVectors(side, d).multiplyScalar(s),
        dir = d
          .clone()
          .multiplyScalar(0.55)
          .add(x)
          .addScaledVector(side, 0.28 + 0.2 * r());
      LF(
        q.addScaledVector(side, 0.012),
        dir,
        side,
        size * (0.75 + 0.5 * r()) * (1 - 0.35 * t),
        mix(b0, b1, t),
      );
    }
  };
  {
    const B = V(0, 0, 1),
      Rw = V(-1, 0, 0),
      C = V(0, -1, 0),
      z = ZB + 0.03,
      xr = tall ? 1.25 : 2.12,
      x0 = tall ? -1.15 : -2.2,
      by = tall ? 0.92 : 1.16;
    const Rx = HW - 0.03;
    vine(
      [
        [px, 0.35, pz],
        [px + 0.1, 0.9, z + 0.08],
        [xr, 1.5, z],
        [xr - 0.05, 2.2, z],
        [xr - 0.3, 2.72, z],
        [mix(xr, x0, 0.35), 2.77, z],
        [mix(xr, x0, 0.7), 2.76, z],
        [x0, 2.72, z],
      ],
      0.28,
      0.8,
      B,
    );
    vine(
      [
        [px, 0.35, pz],
        [px - 0.15, 0.9, z + 0.07],
        [mix(xr, x0, 0.22), by + 0.1, z],
        [mix(xr, x0, 0.42), by + 0.12, z],
        [mix(xr, x0, 0.62), by + 0.1, z],
        [mix(xr, x0, 0.8), by + 0.14, z],
        [x0 + 0.05, by + 0.2, z],
        [x0, 1.9, z],
      ],
      0.34,
      0.86,
      B,
      0.12,
      0.15,
    );
    vine(
      [
        [px, 0.35, pz],
        [Rx, 0.9, pz + 0.1],
        [Rx, 1.1, pz + 0.7],
        [Rx, 1.0, pz + 1.3],
        [Rx, 1.25, pz + 1.9],
        [Rx, 1.0, pz + 2.5],
        [Rx, 1.3, pz + 3.2],
      ],
      0.3,
      0.86,
      Rw,
      0.1,
      0.24,
    );
    vine(
      [
        [xr, 1.6, z],
        [Rx, 2.0, ZB + 0.3],
        [Rx, 2.4, ZB + 0.9],
        [Rx, 2.3, ZB + 1.6],
        [Rx, 2.5, ZB + 2.3],
        [Rx, 2.2, ZB + 3],
      ],
      0.42,
      0.92,
      Rw,
      0.11,
      0.24,
    );
    vine(
      [
        [xr - 0.3, 2.72, z + 0.02],
        [xr - 0.5, HT - 0.02, ZB + 0.4],
        [xr - 0.9, HT - 0.02, ZB + 0.9],
        [xr - 1.2, HT - 0.02, ZB + 1.6],
        [xr - 1.0, HT - 0.02, ZB + 2.3],
        [xr - 1.6, HT - 0.02, ZB + 3.0],
      ],
      0.5,
      0.95,
      C,
      0.1,
      0.26,
    );
    vine(
      [
        [x0, 2.72, z + 0.02],
        [-HW + 0.3, HT - 0.02, ZB + 0.5],
        [-HW + 0.8, HT - 0.02, ZB + 1.1],
        [-HW + 0.5, HT - 0.02, ZB + 1.9],
        [-HW + 1.1, HT - 0.02, ZB + 2.7],
      ],
      0.62,
      0.98,
      C,
      0.1,
      0.26,
    );
    vine(
      [
        [px, 0.3, pz],
        [px - 0.2, 0.03, pz + 0.35],
        [px - 0.55, 0.03, pz + 0.75],
        [px - 0.5, 0.03, pz + 1.3],
        [px - 1.0, 0.03, pz + 1.75],
        [px - 0.9, 0.03, pz + 2.4],
      ],
      0.36,
      0.92,
      V(0, 1, 0),
      0.1,
      0.2,
    );
  }
  for (const [P, w, b0, b1] of stems) {
    const g = pipe(P, (t) => w * (1 - 0.5 * t), 7, Math.max(10, P.length * 9));
    if (b1 === undefined) {
      const a = g.attributes.uv;
      for (let i = 0; i < a.count; i++) a.setY(i, -1);
    } else {
      const a = g.attributes.uv;
      for (let i = 0; i < a.count; i++) a.setY(i, mix(b0, b1, a.getY(i)));
    }
    add('plant', 'stem', g);
  }
  // one leaf, a metre long: broad, pointed, folded a little along the middle, and drooping
  const leaf = sheet(8, 13, (u, v) => {
    const x = u * 2 - 1,
      w = 0.36 * Math.sin(Math.PI * Math.pow(v, 0.62)) * (1 - 0.25 * v) + 0.004,
      d = x * w;
    return [d, -0.18 * v * v + 0.1 * Math.abs(d) * 2 + 0.02 * Math.sin(v * 17) * x * x, v];
  });
  {
    const a = leaf.attributes.uv;
    for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * 2 - 1);
  }
  /* the picture on the right wall, and its frame */
  {
    const zc = -1.52,
      y = 1.62,
      w = 0.96,
      h = 0.66,
      X = HW,
      k = 0.045,
      f = (g) => add('picture', 'wood', g);
    f(between(X - 0.035, X, y - h / 2 - k, y - h / 2, zc - w / 2 - k, zc + w / 2 + k, 0.006, 0.1));
    f(between(X - 0.035, X, y + h / 2, y + h / 2 + k, zc - w / 2 - k, zc + w / 2 + k, 0.006, 0.1));
    for (const s of [-1, 1])
      f(
        between(
          X - 0.035,
          X,
          y - h / 2,
          y + h / 2,
          zc + s * (w / 2 + k / 2) - k / 2,
          zc + s * (w / 2 + k / 2) + k / 2,
          0.006,
          0.1,
        ),
      );
    const g = flat(
      sheet(20, 14, (u, v) => [X - 0.012, y + (v - 0.5) * h, zc - w / 2 + u * w]),
      [-1, 0, 0],
    );
    add('picture', 'art', g);
    plan.picture = [HW + zc - ZB, y, w / 2, h / 2];
  }

  /* solid shapes that stand in for the furniture, for the light and for finding what someone points at */
  const [cx, cz] = plan.chair,
    S = (name, min, max, c, t) => ({ name, min, max, c, t }),
    boxes = [
      S('chair', [cx - 0.42, 0.14, cz - 0.38], [cx + 0.42, 0.48, cz + 0.42], [0.62, 0.33, 0.08]),
      S('chair', [cx - 0.3, 0.48, cz - 0.46], [cx + 0.52, 0.97, cz - 0.12], [0.62, 0.33, 0.08]),
      S('table', [tx - 0.4, TH - 0.04, tz - 0.4], [tx + 0.4, TH, tz + 0.4], [0.3, 0.15, 0.07]),
      S(
        'bomb',
        [plan.bomb[0] - 0.11, TH, plan.bomb[2] - 0.11],
        [plan.bomb[0] + 0.12, TH + 0.24, plan.bomb[2] + 0.11],
        [0.05, 0.05, 0.06],
      ),
      S('cup', [tx + 0.16, TH, tz + 0.02], [tx + 0.32, TH + 0.08, tz + 0.18], [0.8, 0.75, 0.65]),
      S('pot', [px - 0.15, 0, pz - 0.15], [px + 0.15, 0.3, pz + 0.15], [0.5, 0.2, 0.1]),
      S(
        'plant',
        [px - 0.24, 0.55, pz - 0.2],
        [Math.min(HW - 0.02, px + 0.24), 1.12, pz + 0.24],
        [0.12, 0.24, 0.07],
        0.4,
      ),
      S('shelf', [plan.sx[0], SH - 0.03, ZB], [plan.sx[1], SH, ZB + 0.26], [0.3, 0.15, 0.07]),
      S(
        'radio',
        [plan.radio - 0.15, SH, ZB + 0.06],
        [plan.radio + 0.15, SH + 0.2, ZB + 0.19],
        [0.4, 0.25, 0.12],
      ),
      S(
        'tiles',
        [plan.block - 0.08, SH, ZB + 0.07],
        [plan.block + plan.pitch * 2.5, SH + plan.tile, ZB + 0.22],
        [0.8, 0.6, 0.25],
      ),
      S(
        'lamp',
        [plan.lamp - 0.1, SH + 0.18, ZB + 0.05],
        [plan.lamp + 0.1, SH + 0.35, ZB + 0.23],
        [0.9, 0.7, 0.4],
        0.5,
      ),
      S(
        'rug',
        [plan.rug[0] - plan.rug[2], 0, plan.rug[1] - plan.rug[3]],
        [plan.rug[0] + plan.rug[2], 0.012, plan.rug[1] + plan.rug[3]],
        [0.55, 0.25, 0.1],
      ),
    ].concat(
      [...cloth, [-0.02, 0.52], [1.18, 1.8]].map(([a, b]) =>
        S('curtain', [-HW + 0.06, 0.03, a], [-HW + 0.13, WIN[0].y1 + 0.15, b], [0.72, 0.48, 0.24], 0.32),
      ),
    );
  // how far every bit of wall is from a letter, and the five tile letters, as pictures of distance
  const tex = (a, W, H) => {
      const d = new Uint16Array(W * H);
      for (let i = 0; i < d.length; i++) d[i] = half(a[i]);
      const t = new T.DataTexture(d, W, H, T.RedFormat, T.HalfFloatType);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    },
    G = field(
      [...'CATER'].map((l, i) => [l, i + 0.21, 0.8, 0.58, 0.6, 0]),
      { x0: 0, x1: 5, y0: 0, y1: 1, k: 96 },
    );
  for (const t of Object.values(things)) for (const k in t) if (k !== 'solo') t[k] = join(t[k]);
  return { plan, things, leaf, leaves, boxes, field: tex(F.a, F.W, F.H), letters: tex(G.a, G.W, G.H), F };
}
/* The face that comes up in the curtains, as heights: red is the face at rest, green what an open mouth adds, blue what shut eyes add. */
export function face(N = 160) {
  const M = Math.round(N * 1.3),
    d = new Uint16Array(N * M * 4),
    g = (x, y, a, b) => Math.exp(-(x * x) / (a * a) - (y * y) / (b * b)),
    S = smooth;
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const x = ((i / (N - 1)) * 2 - 1) * 1.05,
        y = ((j / (M - 1)) * 2 - 1) * 1.36,
        ax = Math.abs(x),
        jaw = y < 0 ? 1 + y * y * 0.22 : 1 + y * y * 0.05,
        e = Math.hypot((x * jaw) / 0.8, (y - 0.02) / 1.12),
        dome = Math.sqrt(Math.max(0, 1 - e * e)) * 0.52;
      let h = dome;
      h += 0.1 * g(ax - 0.3, y - 0.4, 0.26, 0.085) * (1 - 0.3 * g(x, y - 0.4, 0.1, 0.2));
      h -= 0.15 * g(ax - 0.33, y - 0.2, 0.2, 0.13);
      const lid = Math.max(0, 1 - ((ax - 0.33) / 0.155) ** 2 - ((y - 0.19) / 0.1) ** 2);
      h += 0.085 * Math.sqrt(lid);
      const nz = clamp((0.42 - y) / 0.58),
        nw = mix(0.055, 0.125, nz * nz);
      h +=
        y > -0.22 && y < 0.5
          ? (0.07 + 0.24 * nz) * Math.exp(-(x * x) / (nw * nw)) * S(-0.2, -0.12, y) * S(0.5, 0.3, y)
          : 0;
      h += 0.075 * g(ax - 0.115, y + 0.105, 0.055, 0.06);
      h += 0.05 * g(ax - 0.46, y + 0.02, 0.2, 0.2);
      h -= 0.035 * g(x, y + 0.24, 0.04, 0.07);
      const lw = 1 - S(0.18, 0.3, ax),
        my = y + 0.44 - 0.03 * g(x, 0, 0.1, 9) + 0.05 * ax;
      h +=
        lw *
        (0.095 * Math.exp(-((my - 0.058) ** 2) / 0.0022) * (1 - 0.25 * g(x, 0, 0.035, 9)) +
          0.115 * Math.exp(-((my + 0.062) ** 2) / 0.003));
      h -= 0.05 * Math.exp(-(my * my) / 0.0005) * (1 - S(0.22, 0.32, ax));
      h -= 0.05 * g(x, y + 0.66, 0.22, 0.05);
      h += 0.1 * g(x, y + 0.84, 0.2, 0.12);
      const edge = 1 - S(0.84, 1, e);
      h *= edge;
      const open =
          -0.3 * g(x, y + 0.5, 0.15, 0.105) * edge -
          0.02 * dome * S(-0.3, -0.8, y) +
          0.06 * g(x, y + 0.66, 0.2, 0.06) * edge,
        shut =
          -0.03 *
          Math.exp(-((y - 0.15 + 0.1 * (1 - ((ax - 0.33) / 0.16) ** 2)) ** 2) / 0.0004) *
          (Math.abs(ax - 0.33) < 0.16 ? 1 : 0) *
          edge;
      d.set([half(h), half(open), half(shut), half(edge)], (j * N + i) * 4);
    }
  const t = new T.DataTexture(d, N, M, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
