// Every part on the board, built by code and measured in millimetres. Each one stands on y = 0, centred on 0, 0.
import * as T from './kit/three.min.js';
import { V, paint, at, join, box, ball, can, ring, turn, pipe } from './kit/geo.js';
import { MARK } from './kit/studio.js';
import { TAU } from './kit/shape.js';

const P = paint,
  BLACK = '#17181c',
  SILVER = '#b2b6be',
  GOLD = '#ffc75e',
  COPPER = '#d9783a',
  IVORY = '#f4f0e6';
const epoxy = (g) => P(g, BLACK, 0.52),
  tin = (g, r = 0.24) => P(g, SILVER, r, 1),
  gold = (g, r = 0.24) => P(g, GOLD, r, 1),
  solder = (x, z, a, b, h) => tin(at(ball(1, 12, 6), x, 0, z, 0, 0, 0, [a, h, b]), 0.16);
const flat = (pts, d, b = 0.12) => {
  const s = Array.isArray(pts) ? new T.Shape(pts.map((p) => new T.Vector2(p[0], p[1]))) : pts,
    g = new T.ExtrudeGeometry(s, {
      depth: Math.max(0.01, d - 2 * b),
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelOffset: -b,
      bevelSegments: 2,
      curveSegments: 10,
    });
  g.rotateX(Math.PI / 2);
  g.translate(0, d - b, 0);
  return T.toCreasedNormals(g, 0.6);
};
// the studio's mark as real shapes: x to the right, y towards you, "s" millimetres for its 64 units
export function markShape(i, s) {
  const k = s / 64,
    S = new T.Shape(),
    t = MARK[i][1].match(/[MLQCZ]|-?[\d.]+/g);
  let j = 0;
  const n = () => (+t[j++] - 32) * k;
  while (j < t.length) {
    const c = t[j++];
    if (c === 'M') S.moveTo(n(), n());
    else if (c === 'L') S.lineTo(n(), n());
    else if (c === 'Q') {
      S.quadraticCurveTo(n(), n(), n(), n());
      while (j < t.length && !/[MLQCZ]/.test(t[j])) S.quadraticCurveTo(n(), n(), n(), n());
    } else if (c === 'C') {
      S.bezierCurveTo(n(), n(), n(), n(), n(), n());
      while (j < t.length && !/[MLQCZ]/.test(t[j])) S.bezierCurveTo(n(), n(), n(), n(), n(), n());
    }
  }
  return S;
}

const arcR = (R, r) => {
  const p = [];
  for (let i = 0; i <= 14; i++) {
    const a = (Math.PI * i) / 14;
    p.push(V(Math.cos(a) * R, Math.sin(a) * R, 0));
  }
  p.unshift(V(R, -5.6, 0));
  p.push(V(-R, -5.6, 0));
  return pipe(p, r, 7, 40);
};
const leg = (out, h, w) => {
  const g = join([
    box(w, 0.22, 0.7).translate(0, h, 0.3),
    at(box(w, 0.22, h + 0.1), 0, h / 2, 0.82, Math.PI / 2 - 0.28),
    box(w, 0.22, 0.9).translate(0, 0.16, 1.35),
  ]);
  g.translate(0, 0, out);
  return g;
};
// a flat chip with bent legs on two sides or four
export function chip(w, d, h, nx, nz, pitch = 1.27) {
  const g = [
      epoxy(at(box(w, h - 0.3, d, 0.3, 2), 0, h / 2 + 0.15, 0)),
      P(at(can(0.7, 0.7, 0.04, 20), -w / 2 + 2, h + 0.005, d / 2 - 2), '#2b2d33', 0.3),
    ],
    pins = [],
    y = h * 0.5;
  const side = (n, len, out, r) => {
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * pitch,
        a = leg(out, y, pitch * 0.36),
        c = Math.cos(r),
        s = Math.sin(r);
      a.translate(o, 0, 0);
      a.rotateY(r);
      g.push(tin(a));
      const z = out + 1.5,
        X = o * c + z * s,
        Z = -o * s + z * c;
      g.push(solder(X, Z, r % Math.PI ? 0.75 : pitch * 0.27, r % Math.PI ? pitch * 0.27 : 0.75, 0.3));
      pins.push([
        X,
        Z,
        Math.abs(c) > 0.5 ? pitch * 0.27 : 0.85,
        Math.abs(c) > 0.5 ? 0.85 : pitch * 0.27,
        s > 0.5 ? 0 : s < -0.5 ? 2 : c > 0 ? 1 : 3,
      ]);
    }
  };
  if (nx) {
    side(nx, w, d / 2, 0);
    side(nx, w, d / 2, Math.PI);
  }
  if (nz) {
    side(nz, d, w / 2, Math.PI / 2);
    side(nz, d, w / 2, -Math.PI / 2);
  }
  return { g: join(g), pins, w: w / 2 + 2.2, d: d / 2 + (nx ? 2.2 : 0.3), h };
}
const two = (x, a, b) => [
    [-x, 0, a, b],
    [x, 0, a, b],
  ],
  ends = (x, a, b, h) => [solder(-x, 0, a, b, h), solder(x, 0, a, b, h)];

export const MAKE = {
  so8: () => {
    const c = chip(5, 3.9, 1.6, 4, 0);
    return { ...c, tag: 'U' };
  },
  mlcc: () => ({
    g: join([
      P(at(box(2.2, 1.35, 1.6, 0.15), 0, 0.8, 0), '#a5764a', 0.42),
      tin(at(box(0.62, 1.42, 1.68, 0.18), -1.35, 0.8, 0), 0.3),
      tin(at(box(0.62, 1.42, 1.68, 0.18), 1.35, 0.8, 0), 0.3),
      ...ends(1.95, 0.55, 0.75, 0.8),
    ]),
    pins: two(1.95, 0.7, 0.9),
    w: 2.7,
    d: 1.1,
    h: 1.5,
    tag: 'C',
  }),
  res: () => ({
    g: join([
      P(at(box(2.3, 0.5, 1.55, 0.08), 0, 0.42, 0), BLACK, 0.32),
      P(at(box(0.14, 0.02, 0.8), -0.45, 0.68, 0), IVORY, 0.6),
      P(at(box(0.14, 0.02, 0.8), 0.05, 0.68, 0), IVORY, 0.6),
      P(at(box(0.34, 0.02, 0.8), 0.5, 0.68, 0), IVORY, 0.6),
      tin(at(box(0.5, 0.6, 1.6, 0.1), -1.35, 0.4, 0), 0.3),
      tin(at(box(0.5, 0.6, 1.6, 0.1), 1.35, 0.4, 0), 0.3),
      ...ends(1.95, 0.6, 0.75, 0.5),
    ]),
    pins: two(1.95, 0.7, 0.9),
    w: 2.7,
    d: 1.1,
    h: 0.7,
    tag: 'R',
  }),
  axial: (k = 0) => {
    const bands = [
        ['#b3321c', '#141414', '#f0a020', '#d7a93c'],
        ['#6b3410', '#1a8a3a', '#b3321c', '#d7a93c'],
        ['#5b2a86', '#1450b8', '#f2c21a', '#d7a93c'],
      ][k],
      y = 1.9,
      b = turn(
        [
          [0, -4.4],
          [0.9, -4.4],
          [1.45, -4],
          [1.5, -3.1],
          [1.22, -2.4],
          [1.2, 2.4],
          [1.5, 3.1],
          [1.45, 4],
          [0.9, 4.4],
          [0, 4.4],
        ],
        24,
      );
    b.rotateZ(Math.PI / 2);
    return {
      g: join([
        P(at(b, 0, y, 0), k === 1 ? '#58a9c4' : '#dcb886', 0.3),
        ...bands.map((c, i) =>
          P(
            at(
              can(i === 0 || i === 3 ? 1.52 : 1.26, i === 0 || i === 3 ? 1.52 : 1.26, 0.62, 24, true),
              [-3.4, -1.4, 0, 3.4][i],
              y,
              0,
              0,
              0,
              Math.PI / 2,
            ),
            c,
            i === 3 ? 0.3 : 0.35,
            i === 3 ? 0.8 : 0,
          ),
        ),
        ...[-1, 1].map((s) =>
          tin(
            pipe([V(s * 4.2, y, 0), V(s * 5.7, y, 0), V(s * 6.4, y - 0.5, 0), V(s * 6.5, 0, 0)], 0.3, 8, 14),
          ),
        ),
        ...[-1, 1].map((s) =>
          tin(
            at(
              turn(
                [
                  [1, 0],
                  [0.7, 0.22],
                  [0.42, 0.7],
                  [0.3, 1.1],
                  [0, 1.1],
                ],
                16,
              ),
              s * 6.5,
              0,
              0,
            ),
            0.15,
          ),
        ),
      ]),
      pins: [
        [-6.5, 0, 1.15, 0],
        [6.5, 0, 1.15, 0],
      ],
      w: 5,
      d: 1.7,
      h: 3.4,
      tag: 'R',
    };
  },
  elco: () => ({
    g: join([
      P(at(box(8.6, 1, 8.6, 0.4), 0, 0.7, 0), '#121316', 0.5),
      P(
        at(
          turn(
            [
              [0, 0],
              [4, 0],
              [4, 0.8],
              [3.75, 1.1],
              [4, 1.5],
              [4, 8.4],
              [3.7, 8.8],
              [3.3, 8.8],
            ],
            36,
          ),
          0,
          1,
          0,
        ),
        '#15275c',
        0.28,
      ),
      tin(
        at(
          turn(
            [
              [3.75, 0],
              [3.5, 0.12],
              [3.3, -0.12],
              [0, -0.12],
            ],
            36,
          ),
          0,
          9.75,
          0,
        ),
        0.46,
      ),
      ...[0, 1, 2].map((i) =>
        P(at(box(5.2, 0.05, 0.24), 0, 9.64, 0, 0, (i * Math.PI) / 3), '#6d7076', 0.5, 0.8),
      ),
      P(
        at(new T.CylinderGeometry(4.03, 4.03, 6.4, 10, 1, true, -0.38, 0.76), 0, 6, 0, 0, -Math.PI / 2),
        '#e9e4d6',
        0.4,
      ),
      ...ends(4.9, 0.8, 0.7, 0.4),
    ]),
    pins: two(4.9, 1.1, 0.9),
    w: 5,
    d: 4.6,
    h: 9.8,
    tag: 'C',
  }),
  tant: () => ({
    g: join([
      P(at(box(6.6, 2.5, 4, 0.25), 0, 1.5, 0), '#e8a013', 0.4),
      P(at(box(0.8, 0.03, 3.9), -2.2, 2.77, 0), '#5a3205', 0.5),
      tin(at(box(0.6, 0.9, 2.4), -3.5, 0.7, 0)),
      tin(at(box(0.6, 0.9, 2.4), 3.5, 0.7, 0)),
      ...ends(3.9, 0.7, 1.1, 0.5),
    ]),
    pins: two(3.9, 0.8, 1.3),
    w: 4.4,
    d: 2.3,
    h: 2.8,
    tag: 'C',
  }),
  xtal: () => {
    const s = new T.Shape(),
      a = 3.4,
      r = 2.1;
    s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2);
    s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5);
    const b = new T.Shape();
    b.absarc(a, 0, r + 0.5, -Math.PI / 2, Math.PI / 2);
    b.absarc(-a, 0, r + 0.5, Math.PI / 2, Math.PI * 1.5);
    return {
      g: join([
        tin(at(flat(b, 0.5, 0.1), 0, 0.2, 0), 0.35),
        tin(at(flat(s, 3.4, 0.45), 0, 0.6, 0), 0.2),
        P(at(box(5, 0.02, 0.28), 0, 4.005, -0.5), '#7c8088', 0.5, 1),
        P(at(box(3.4, 0.02, 0.28), -0.8, 4.005, 0.4), '#7c8088', 0.5, 1),
        ...ends(6.4, 0.7, 0.6, 0.4),
      ]),
      pins: two(6.4, 1, 0.8),
      w: 6.4,
      d: 2.8,
      h: 4,
      tag: 'Y',
    };
  },
  coil: () => {
    const n = 26,
      R = 6.2,
      a = 2.7,
      b = 2.5,
      pts = [];
    for (let i = 0; i <= n * 10; i++) {
      const t = i / 10 / n,
        A = 0.5 + t * (TAU - 1),
        q = (i / 10) * TAU,
        r = R + Math.cos(q) * a;
      pts.push(V(Math.cos(A) * r, 2.7 + Math.sin(q) * b, Math.sin(A) * r));
    }
    const w = pipe(pts, 0.42, 7, n * 14);
    return {
      g: join([
        P(at(ring(R, 2.05, 44, 14), 0, 2.7, 0, Math.PI / 2), '#1d6f4d', 0.5),
        P(w, COPPER, 0.2, 1),
        P(pipe([pts[0], V(9.4, 1.5, 3.2), V(9.6, 0, 3.4)], 0.42, 7, 8), COPPER, 0.2, 1),
        P(pipe([pts.at(-1), V(9.4, 1.5, -3.2), V(9.6, 0, -3.4)], 0.42, 7, 8), COPPER, 0.2, 1),
        solder(9.6, 3.4, 1, 1, 0.7),
        solder(9.6, -3.4, 1, 1, 0.7),
      ]),
      pins: [
        [9.6, 3.4, 1.3, 0],
        [9.6, -3.4, 1.3, 0],
      ],
      w: 9.4,
      d: 9.4,
      h: 5.4,
      tag: 'L',
    };
  },
  drum: () => {
    const w = [];
    for (let i = 0; i <= 7 * 24; i++) {
      const q = (i / 24) * TAU;
      w.push(V(Math.cos(q) * 3.5, 1.25 + (i / 24) * 0.42, Math.sin(q) * 3.5));
    }
    return {
      g: join([
        P(at(can(4.6, 4.6, 0.8, 36), 0, 0.6, 0), '#1c1d21', 0.6),
        P(at(can(2.9, 2.9, 3.6, 24), 0, 2.5, 0), '#1c1d21', 0.6),
        P(
          at(
            turn(
              [
                [0, 0],
                [4.55, 0],
                [4.6, 0.1],
                [4.6, 0.8],
                [4.4, 1],
                [0, 1],
              ],
              36,
            ),
            0,
            4.1,
            0,
          ),
          '#24262b',
          0.6,
        ),
        P(pipe(w, 0.24, 6, 7 * 22), COPPER, 0.2, 1),
        P(at(ring(2.6, 0.07, 32, 6), 0, 5.1, 0, Math.PI / 2), IVORY, 0.6),
        ...ends(4.9, 0.8, 1.5, 0.5),
      ]),
      pins: two(5, 1, 1.8),
      w: 5.4,
      d: 4.8,
      h: 5.1,
      tag: 'L',
    };
  },
  // the lens takes its colour from the copy, so these come in every colour
  led: () => ({
    g: join([
      P(
        at(
          turn(
            [
              [0, 0],
              [2.9, 0],
              [2.9, 0.9],
              [2.5, 1.05],
              [2.5, 4.9],
              [2.35, 5.9],
              [1.85, 6.8],
              [1.1, 7.35],
              [0, 7.5],
            ],
            32,
          ),
          0,
          0.4,
          0,
        ),
        '#ffffff',
        0.12,
        0,
        0.75,
      ),
      P(
        at(
          turn(
            [
              [0, 0],
              [1.1, 0.9],
              [1.2, 1.2],
              [0, 1.3],
            ],
            16,
          ),
          0,
          3.4,
          0,
        ),
        '#ffffff',
        0.3,
        0,
        5,
      ),
    ]),
    pins: two(3.7, 0.9, 0.9),
    w: 3.1,
    d: 3.1,
    h: 7.9,
    tag: 'D',
    lamp: 5,
  }),
  chipled: () => ({
    g: join([
      P(at(box(1.15, 0.75, 1.05, 0.16), 0, 0.68, 0), '#ffffff', 0.2, 0, 4),
      P(at(box(1.9, 0.34, 1.15), 0, 0.24, 0), '#ffffff', 0.4, 0, 0.12),
      P(at(box(0.36, 0.42, 1.2, 0.06), -0.95, 0.28, 0), '#fff2d0', 0.3, 0.4, 0.05),
      P(at(box(0.36, 0.42, 1.2, 0.06), 0.95, 0.28, 0), '#fff2d0', 0.3, 0.4, 0.05),
    ]),
    pins: two(1.35, 0.55, 0.7),
    w: 1.7,
    d: 0.9,
    h: 1.1,
    tag: 'D',
    lamp: 1.6,
  }),
  trim: () => ({
    g: join([
      P(at(box(9, 4.4, 9, 0.3), 0, 2.4, 0), '#1746b8', 0.4),
      P(at(can(2.6, 2.6, 0.5, 28), 0, 4.75, 0), '#e8b25a', 0.25, 1),
      P(at(box(4.2, 0.3, 0.7), 0, 4.95, 0, 0, 0.6), '#3a2a10', 0.6, 0.6),
      P(at(box(0.7, 0.3, 4.2), 0, 4.95, 0, 0, 0.6), '#3a2a10', 0.6, 0.6),
      ...ends(5, 0.8, 0.8, 0.5),
      solder(0, 5, 0.8, 0.8, 0.5),
    ]),
    pins: [
      [-5.1, 0, 1, 1],
      [5.1, 0, 1, 1],
      [0, 5.1, 1, 1],
    ],
    w: 4.9,
    d: 4.9,
    h: 5,
    tag: 'R',
  }),
  tact: () => ({
    g: join([
      P(at(box(6, 2.6, 6, 0.2), 0, 1.6, 0), '#1b1c20', 0.5),
      tin(at(box(6.1, 0.22, 6.1, 0.08), 0, 2.95, 0), 0.3),
      ...[
        [-2.3, -2.3],
        [2.3, -2.3],
        [-2.3, 2.3],
        [2.3, 2.3],
      ].map((p) => P(at(can(0.45, 0.45, 0.2, 12), p[0], 3.1, p[1]), '#26272b', 0.5)),
      P(at(can(1.7, 1.75, 1.7, 26), 0, 3.6, 0), '#d8391f', 0.35),
      solder(-3.8, -2.2, 0.7, 0.5, 0.4),
      solder(3.8, -2.2, 0.7, 0.5, 0.4),
      solder(-3.8, 2.2, 0.7, 0.5, 0.4),
      solder(3.8, 2.2, 0.7, 0.5, 0.4),
    ]),
    pins: [
      [-3.9, -2.2, 0.9, 0.6],
      [3.9, 2.2, 0.9, 0.6],
      [3.9, -2.2, 0.9, 0.6],
      [-3.9, 2.2, 0.9, 0.6],
    ],
    w: 3.9,
    d: 3.2,
    h: 4.4,
    tag: 'SW',
  }),
  mic: () => ({
    g: join([
      tin(
        at(
          turn(
            [
              [4.8, 0],
              [4.8, 3.6],
              [4.5, 3.95],
              [3.9, 4],
            ],
            36,
          ),
          0,
          0.2,
          0,
        ),
        0.3,
      ),
      P(at(can(4, 4, 0.1, 32), 0, 4.1, 0), '#16171a', 0.95),
      P(at(ring(2.2, 0.12, 28, 6), 0, 4.18, 0, Math.PI / 2), '#2c2d31', 0.9),
      ...ends(5.6, 0.8, 0.8, 0.5),
    ]),
    pins: two(5.7, 1, 1),
    w: 5,
    d: 5,
    h: 4.3,
    tag: 'MK',
  }),
  fuse: () => {
    const clip = (s) =>
      join([
        tin(at(box(3.6, 0.4, 6.6, 0.1), s * 8, 0.4, 0)),
        tin(at(box(3.2, 5.6, 0.4, 0.1), s * 8, 3, -3.1, -0.08)),
        tin(at(box(3.2, 5.6, 0.4, 0.1), s * 8, 3, 3.1, 0.08)),
        tin(at(can(2.62, 2.62, 4, 26), s * 8, 3.6, 0, 0, 0, Math.PI / 2), 0.2),
      ]);
    return {
      g: join([
        clip(-1),
        clip(1),
        P(
          pipe(
            [V(-6.4, 3.6, 0), V(-3, 3.3, 0.2), V(0, 3.1, 0), V(3, 3.4, -0.2), V(6.4, 3.6, 0)],
            0.13,
            6,
            20,
          ),
          '#ffb060',
          0.4,
          0.3,
          1.6,
        ),
        ...ends(11.2, 1, 1, 0.7),
      ]),
      glass: at(can(2.35, 2.35, 13, 28, true), 0, 3.6, 0, 0, 0, Math.PI / 2),
      pins: two(11.3, 1.4, 1.4),
      w: 10.6,
      d: 3.6,
      h: 6.2,
      tag: 'F',
    };
  },
  seg: () => ({
    g: join([
      P(at(box(17, 5, 10, 0.4), 0, 3, 0), '#1d1e22', 0.55),
      P(at(box(15.6, 0.1, 8.6), 0, 5.52, 0), '#08090b', 0.25),
      ...[...Array(6)].flatMap((_, i) => [
        solder(-6.25 + i * 2.5, -6, 0.65, 0.6, 0.4),
        solder(-6.25 + i * 2.5, 6, 0.65, 0.6, 0.4),
      ]),
    ]),
    pins: [...Array(6)].flatMap((_, i) => [
      [-6.25 + i * 2.5, -6, 0.8, 0.8],
      [-6.25 + i * 2.5, 6, 0.8, 0.8],
    ]),
    w: 8.7,
    d: 6,
    h: 5.5,
    tag: 'DS',
  }),
  jack: () => {
    const cable = pipe(
      [V(13, 5.4, 0), V(20, 5.6, 0), V(32, 5, 2), V(54, 2.6, -5), V(84, 2.4, 6), V(130, 2.4, 0)],
      2.3,
      12,
      70,
    );
    return {
      g: join([
        P(at(box(13, 9.6, 9.4, 0.5), -0.5, 4.9, 0), '#17181b', 0.45),
        P(at(box(2.6, 10.6, 10.4, 0.5), 5.6, 5.4, 0), '#17181b', 0.4),
        P(
          at(
            turn(
              [
                [0, 0],
                [4.6, 0],
                [4.8, 0.4],
                [4.8, 6],
                [4.2, 6.6],
                [3.6, 7.6],
                [3.2, 9.6],
                [2.5, 10.2],
                [0, 10.2],
              ],
              28,
            ),
            7.2,
            5.4,
            0,
            0,
            0,
            -Math.PI / 2,
          ),
          '#1f2024',
          0.6,
        ),
        ...[0, 1, 2, 3].map((i) =>
          P(at(ring(3.6 - i * 0.14, 0.22, 24, 6), 14 + i * 0.75, 5.4, 0, 0, Math.PI / 2), '#1f2024', 0.6),
        ),
        P(cable, '#1b1c20', 0.5),
        P(at(box(5, 0.04, 0.5), -2, 9.75, 0), IVORY, 0.6),
        P(at(box(0.5, 0.04, 2.6), -2, 9.75, 0), IVORY, 0.6),
        solder(-8.4, 0, 1.4, 1.8, 0.9),
      ]),
      pins: [[-8.6, 0, 1.8, 2.2]],
      w: 8,
      d: 5.4,
      h: 10,
      tag: 'J',
    };
  },
  // a valve and a lamp, both lying on their side, so that from above you see what they are
  valve: () => {
    const L = (g) => at(g, -11, 6, 0, 0, 0, -Math.PI / 2),
      y = 1;
    return {
      g: join([
        L(
          join([
            P(
              turn(
                [
                  [0, 0],
                  [5.6, 0],
                  [5.9, 0.4],
                  [5.9, 3],
                  [5.3, 3.6],
                  [0, 3.6],
                ],
                36,
              ),
              '#26201c',
              0.35,
            ),
            P(at(ring(5.5, 0.28, 36, 8), 0, 3.5, 0, Math.PI / 2), GOLD, 0.3, 1),
            P(at(can(4.4, 4.4, 0.3, 28), 0, 5.2, 0), '#d8d2c0', 0.7),
            P(at(can(4.4, 4.4, 0.3, 28), 0, 15.6, 0), '#d8d2c0', 0.7),
            ...[-1, 1].map((i) => P(at(box(0.26, 10, 5.2), i * 2.5, 10.4, 0), '#5a5e68', 0.4, 0.9)),
            ...[-1, 1].flatMap((i) =>
              [-1, 1].map((k) => P(at(box(1.1, 10, 0.26), i * 3, 10.4, k * 2.6), '#5a5e68', 0.4, 0.9)),
            ),
            P(at(can(0.85, 0.85, 11.6, 14), 0, 10.4, 0), '#ff7a2a', 0.5, 0, 9),
            ...[...Array(15)].map((_, i) =>
              P(at(ring(1.75, 0.08, 18, 5), 0, 5.8 + i * 0.66, 0, Math.PI / 2), '#ffcf9a', 0.3, 0.6, 0.7),
            ),
            ...[0, 1, 2, 3].map((i) =>
              tin(at(can(0.16, 0.16, 13, 6), Math.cos(i * 1.57) * 1.8, 10.4, Math.sin(i * 1.57) * 1.8), 0.3),
            ),
            P(
              turn(
                [
                  [1.4, 19.9],
                  [2.9, 19.1],
                  [4.05, 17.9],
                  [4.5, 16.6],
                ],
                32,
              ),
              '#c5c9d2',
              0.14,
              1,
            ),
          ]),
        ),
        ...[-9, 7].flatMap((x) => [tin(at(arcR(6.1, 0.3), x, 5.6, 0, 0, Math.PI / 2), 0.25)]),
        ...[-2.4, 0, 2.4].map((z) =>
          tin(
            pipe([V(-10.8, 6 + z * 0.3, z * 0.7), V(-12.4, 5.4, z), V(-13, 3, z), V(-13, 0, z)], 0.26, 6, 14),
            0.3,
          ),
        ),
        solder(-13, -2.4, 0.7, 0.7, 0.5),
        solder(-13, 0, 0.7, 0.7, 0.5),
        solder(-13, 2.4, 0.7, 0.7, 0.5),
        solder(7, 6.2, 0.9, 0.9, 0.6),
        solder(7, -6.2, 0.9, 0.9, 0.6),
        solder(-9, 6.2, 0.9, 0.9, 0.6),
        solder(-9, -6.2, 0.9, 0.9, 0.6),
      ]),
      glass: L(
        turn(
          [
            [5.1, 3.6],
            [5.15, 4.6],
            [5.15, 16.6],
            [4.6, 18.4],
            [3.2, 20],
            [1.4, 20.9],
            [0.7, 21.8],
            [0, 22.4],
          ],
          40,
        ),
      ),
      pins: [
        [-13, 0, 1, 3.4],
        [7, 6.2, 1.1, 1.1],
        [7, -6.2, 1.1, 1.1],
      ],
      w: 12.6,
      d: 6.6,
      h: 11.5,
      tag: 'V',
      lamp: 9,
    };
  },
  bulb: () => {
    const L = (g) => at(g, -13, 8.2, 0, 0, 0, -Math.PI / 2),
      c = [];
    for (let i = 0; i <= 150; i++) {
      const t = i / 150,
        q = t * TAU * 15;
      c.push(V((t - 0.5) * 8.4, 16.5 + Math.sin(t * Math.PI) * 1.8 + Math.cos(q) * 0.42, Math.sin(q) * 0.42));
    }
    const f = join([
      P(pipe(c, 0.15, 6, 460), '#ffb45a', 0.5, 0, 26),
      tin(pipe([V(-1, 9, 0), V(-2.6, 13, 0), V(-4.2, 16.5, 0)], 0.17, 6, 10), 0.3),
      tin(pipe([V(1, 9, 0), V(2.6, 13, 0), V(4.2, 16.5, 0)], 0.17, 6, 10), 0.3),
    ]);
    f.rotateY(Math.PI / 2);
    return {
      g: join([
        L(
          join([
            P(
              turn(
                [
                  [0, 0],
                  [1.6, 0],
                  [2, 0.7],
                  [4.3, 1.6],
                  [4.6, 2],
                  [4.6, 8.4],
                  [5, 9],
                  [0, 9],
                ],
                36,
              ),
              '#e0a94a',
              0.26,
              1,
            ),
            ...[2.6, 4, 5.4, 6.8].map((y) =>
              P(at(ring(4.7, 0.42, 36, 8), 0, y, 0, Math.PI / 2), '#e0a94a', 0.24, 1),
            ),
            P(
              at(
                turn(
                  [
                    [2, 0],
                    [1.4, 1.6],
                    [1.1, 4],
                    [0, 4.4],
                  ],
                  18,
                ),
                0,
                9,
                0,
              ),
              '#cfd8d4',
              0.2,
            ),
            f,
          ]),
        ),
        ...[-10, -6.5].map((x) => tin(at(box(1.4, 3.6, 7, 0.2), x, 1.9, 0), 0.3)),
        solder(-10, 4.4, 1.2, 1.2, 0.8),
        solder(-10, -4.4, 1.2, 1.2, 0.8),
      ]),
      glass: L(
        turn(
          [
            [4.4, 9],
            [4.9, 10],
            [6.8, 13],
            [7.7, 16],
            [7.7, 18.6],
            [6.6, 21.6],
            [4, 23.8],
            [0, 24.6],
          ],
          44,
        ),
      ),
      pins: [
        [-10, 4.6, 1.5, 1.5],
        [-10, -4.6, 1.5, 1.5],
      ],
      w: 13,
      d: 8,
      h: 16,
      tag: 'LP',
      lamp: 13,
    };
  },
  // where the outside plugs in
  usb: () => {
    const s = (w, h, r) => {
        const q = new T.Shape();
        q.moveTo(-w + r, -h);
        q.lineTo(w - r, -h);
        q.absarc(w - r, -h + r, r, -Math.PI / 2, 0);
        q.lineTo(w, h - r);
        q.absarc(w - r, h - r, r, 0, Math.PI / 2);
        q.lineTo(-w + r, h);
        q.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
        q.lineTo(-w, -h + r);
        q.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
        return q;
      },
      o = s(5.6, 2.4, 2.2);
    o.holes.push(s(5.1, 1.9, 1.8));
    const g = new T.ExtrudeGeometry(o, { depth: 11, bevelEnabled: false, curveSegments: 10 });
    return {
      g: join([
        P(at(g, 0, 2.7, -4.5), '#85898f', 0.4, 1),
        P(at(box(9.4, 3.4, 0.5), 0, 2.7, -2.5), '#101114', 0.6),
        P(at(box(7.6, 0.8, 7), 0, 2.7, 1.5), '#1a1b1f', 0.5),
        ...[...Array(8)].map((_, i) => gold(at(box(0.42, 0.06, 4), -3.15 + i * 0.9, 3.13, 2.4))),
        tin(at(box(12.6, 0.3, 2), 0, 0.3, -2)),
        ...ends(6.2, 0.9, 1.2, 0.6),
      ]),
      pins: [
        [-6.3, -2, 1, 1.4],
        [6.3, -2, 1, 1.4],
        [0, -6, 0.8, 1],
      ],
      w: 6.6,
      d: 6.5,
      h: 5,
      tag: 'J',
    };
  },
  sma: () => ({
    g: join([
      gold(at(box(8.4, 7.6, 2.2, 0.3), 0, 4, 0)),
      gold(at(can(2.9, 2.9, 9, 26), 0, 4.2, 5, Math.PI / 2)),
      ...[...Array(9)].map((_, i) => gold(at(ring(2.95, 0.24, 26, 6), 0, 4.2, 2.2 + i * 0.86), 0.2)),
      P(at(can(2.1, 2.1, 0.1, 20), 0, 4.2, 9.52, Math.PI / 2), '#f0ece0', 0.6),
      gold(at(can(0.55, 0.55, 0.5, 12), 0, 4.2, 9.7, Math.PI / 2)),
      gold(at(box(1.6, 1.6, 5, 0.2), -3.1, 0.9, -2.6)),
      gold(at(box(1.6, 1.6, 5, 0.2), 3.1, 0.9, -2.6)),
      solder(-3.1, -3.6, 1.3, 2, 0.9),
      solder(3.1, -3.6, 1.3, 2, 0.9),
      solder(0, -3.4, 0.8, 1.4, 0.6),
    ]),
    pins: [
      [-3.2, -4, 1.4, 2],
      [3.2, -4, 1.4, 2],
      [0, -4, 0.7, 1.7],
    ],
    w: 5,
    d: 6.4,
    h: 8,
    tag: 'J',
  }),
  term: () => ({
    g: join([
      P(at(box(12, 8.6, 8.4, 0.3), 0, 4.6, 0), '#1f9a4e', 0.42),
      P(at(box(12, 1.6, 2.4, 0.2), 0, 1.2, 4.8), '#1f9a4e', 0.42),
      ...[-3, 3].flatMap((x) => [
        P(at(can(2.05, 2.05, 0.3, 24), x, 8.95, -0.6), '#0f5a2c', 0.5),
        tin(at(can(1.75, 1.75, 0.3, 24), x, 9, -0.6), 0.25),
        P(at(box(3, 0.12, 0.55), x, 9.17, -0.6, 0, x * 0.3), '#2a2c30', 0.6, 0.7),
        P(at(box(3.6, 3.6, 0.3, 0.3), x, 4, 4.15), '#08140c', 0.8),
        tin(at(box(2.8, 0.4, 0.4), x, 2.6, 4.3)),
      ]),
      solder(-3, -5.4, 1, 1, 0.7),
      solder(3, -5.4, 1, 1, 0.7),
    ]),
    pins: [
      [-3, -5.6, 1.4, 1.2],
      [3, -5.6, 1.4, 1.2],
    ],
    w: 6.3,
    d: 5.4,
    h: 9,
    tag: 'J',
  }),
  hdr: () => ({
    g: join([
      P(at(box(12.6, 2.5, 5, 0.2), 0, 1.5, 0), '#141518', 0.5),
      ...[...Array(5)].flatMap((_, i) =>
        [-1.27, 1.27].map((z) =>
          gold(
            at(
              join([
                box(0.64, 8, 0.64, 0.08),
                at(new T.ConeGeometry(0.45, 0.6, 4), 0, 4.2, 0, 0, Math.PI / 4),
              ]),
              -5.08 + i * 2.54,
              4.6,
              z,
            ),
          ),
        ),
      ),
      P(at(box(2.4, 5.4, 5, 0.25), 2.54, 6, 0), '#d8391f', 0.4),
      ...[...Array(5)].map((_, i) => solder(-5.08 + i * 2.54, 3.6, 0.7, 0.8, 0.5)),
    ]),
    pins: [...Array(5)].map((_, i) => [-5.08 + i * 2.54, 3.7, 0.8, 1]),
    w: 6.6,
    d: 4.4,
    h: 9,
    tag: 'J',
  }),
  din: () => ({
    g: join([
      P(at(box(11, 9.4, 8, 0.5), 0, 4.8, -0.6), '#17181b', 0.45),
      P(at(can(3.6, 3.6, 3.4, 30), 0, 5, 4.4, Math.PI / 2), '#17181b', 0.4),
      gold(at(ring(2.9, 0.5, 30, 10), 0, 5, 6.1)),
      P(at(can(2.4, 2.4, 0.1, 24), 0, 5, 6.12, Math.PI / 2), '#030304', 0.9),
      tin(at(box(1.4, 0.5, 2.6), -4, 0.5, -5)),
      tin(at(box(1.4, 0.5, 2.6), 4, 0.5, -5)),
      solder(-4, -5.8, 1, 1.2, 0.7),
      solder(4, -5.8, 1, 1.2, 0.7),
    ]),
    pins: [
      [-4, -6, 1.3, 1.4],
      [4, -6, 1.3, 1.4],
    ],
    w: 5.8,
    d: 6,
    h: 9.6,
    tag: 'J',
  }),
};

/* the big ones that carry words */
export function package_(w, d, hole = 5, n = 14) {
  // a ceramic case with its lid off, a silicon floor and gold wires
  const g = [],
    a = w / 2,
    b = d / 2,
    H = 4.4,
    s = new T.Shape(
      [
        [-a, -b],
        [a, -b],
        [a, b],
        [-a, b],
      ].map((p) => new T.Vector2(...p)),
    );
  s.holes.push(
    new T.Path(
      [
        [-a + hole, -b + hole],
        [-a + hole, b - hole],
        [a - hole, b - hole],
        [a - hole, -b + hole],
      ].map((p) => new T.Vector2(...p)),
    ),
  );
  g.push(P(flat(s, H, 0.22), '#4a3a5e', 0.5));
  g.push(P(at(box(w - hole * 2 + 1, 0.5, d - hole * 2 + 1), 0, 0.7, 0), '#c79a4a', 0.3, 1));
  const o = new T.Shape(
    [
      [-a + 2.4, -b + 2.4],
      [a - 2.4, -b + 2.4],
      [a - 2.4, b - 2.4],
      [-a + 2.4, b - 2.4],
    ].map((p) => new T.Vector2(...p)),
  );
  o.holes.push(
    new T.Path(
      [
        [-a + 3.7, -b + 3.7],
        [-a + 3.7, b - 3.7],
        [a - 3.7, b - 3.7],
        [a - 3.7, -b + 3.7],
      ].map((p) => new T.Vector2(...p)),
    ),
  );
  g.push(gold(at(flat(o, 0.16, 0.03), 0, H - 0.02, 0), 0.3));
  const wire = (x0, z0, x1, z1) =>
      gold(
        pipe(
          [
            V(x0, H - 1.6, z0),
            V((x0 * 2 + x1) / 3, H + 0.9, (z0 * 2 + z1) / 3),
            V((x0 + x1 * 2) / 3, H + 0.2, (z0 + z1 * 2) / 3),
            V(x1, 1.9, z1),
          ],
          0.11,
          5,
          12,
        ),
        0.2,
      ),
    W = a - hole,
    D = b - hole,
    pins = [],
    nx = Math.round((n * w) / 60),
    nz = Math.round((n * d) / 60);
  for (let i = 0; i < nx; i++) {
    const x = ((i - (nx - 1) / 2) / nx) * (W * 1.9);
    for (const s of [-1, 1]) g.push(wire(x * 1.02, s * (D + 0.3), x * 0.97, s * (D - 2.3)));
  }
  for (let i = 0; i < nz; i++) {
    const z = ((i - (nz - 1) / 2) / nz) * (D * 1.9);
    for (const s of [-1, 1]) g.push(wire(s * (W + 0.3), z * 1.02, s * (W - 2.3), z * 0.97));
  }
  g.push(
    gold(
      at(box(w - hole * 2, 0.3, d - hole * 2), 0, H - 1.9, 0, 0, 0, 0, 1)
        .scale(1, 0.01, 1)
        .translate(0, -9, 0),
    ),
  );
  for (let i = 0; i < nx * 1.4; i++) {
    const x = ((i - (nx * 1.4 - 1) / 2) * w) / (nx * 1.4 + 0.6);
    for (const s of [-1, 1]) {
      g.push(gold(at(leg(b, 2.2, 0.9), x, 0, 0, 0, s < 0 ? Math.PI : 0).translate(s < 0 ? 0 : 0, 0, 0)));
      pins.push([s < 0 ? x : x, s * (b + 1.6), 0.6, 1, s < 0 ? 3 : 1]);
    }
  }
  return { g: join(g), pins, w: a + 0.4, d: b + 2.4, h: H, W, D };
}
export const lid = (w, d) => join([gold(at(box(w - 5.4, 0.5, d - 5.4, 0.2), 0, 0.25, 0), 0.22)]);
export function screen(w, d) {
  const g = [
      P(at(box(w, 1.6, d, 0.3), 0, 2.4, 0), '#0a2a5c', 0.4),
      P(at(box(w - 6, 2.4, d - 9, 0.3), 0, 4.2, -1), '#0b0c0f', 0.3),
      ...[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].flatMap(([x, z]) => {
        const X = x * (w / 2 - 2.2),
          Z = z * (d / 2 - 2.2);
        return [
          gold(at(ring(1.5, 0.35, 24, 6), X, 3.2, Z, Math.PI / 2)),
          tin(
            at(
              turn(
                [
                  [0, 0],
                  [1.5, 0],
                  [1.5, 0.6],
                  [1.1, 1],
                  [0, 1.1],
                ],
                20,
              ),
              X,
              3.2,
              Z,
            ),
            0.3,
          ),
          P(at(box(2.1, 0.2, 0.4), X, 4.3, Z, 0, x + z), '#33363c', 0.6, 0.7),
          gold(at(can(1.2, 1.2, 1.8, 16), X, 0.8, Z)),
        ];
      }),
    ],
    n = Math.floor(w / 9),
    pins = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 2.54;
    g.push(
      tin(
        at(
          turn(
            [
              [0.95, 0],
              [0.6, 0.25],
              [0.35, 0.8],
              [0, 0.9],
            ],
            14,
          ),
          x,
          3.2,
          d / 2 - 1.9,
        ),
        0.16,
      ),
    );
    pins.push([x, d / 2 + 1.6, 0.8, 1, 1]);
  }
  return { g: join(g), pins, w: w / 2 + 0.5, d: d / 2 + 1, h: 5.4 };
}

/* the studio: its own mark, as a small orange board with a capacitor on it */
export function studio(s) {
  const k = s / 64,
    c = (i) => markShape(i, s),
    H = 3.2,
    R = 16.5 * k,
    bx = (28.5 - 32) * k,
    bz = (36 - 32) * k,
    sx = (47 - 32) * k,
    sz = (15.5 - 32) * k;
  const base = join([
    P(at(flat(c(0), 1.6, 0.15), 0, H - 0.15, 0), IVORY, 0.5),
    P(at(flat(c(1), 1.62, 0.1), 0, H, 0), '#ff5a1f', 0.3),
    ...[0, 1, 2].map((i) =>
      gold(
        at(
          can(1.6, 1.6, H, 16),
          Math.cos(i * 2.09 + 0.5) * s * 0.42,
          H / 2,
          Math.sin(i * 2.09 + 0.5) * s * 0.42,
        ),
      ),
    ),
    ...[...Array(20)].map((_, i) =>
      gold(
        at(
          can(0.028 * s * 0.5, 0.028 * s * 0.5, 0.1, 14),
          Math.cos((i * TAU) / 20) * s * 0.374,
          H + 1.63,
          Math.sin((i * TAU) / 20) * s * 0.374,
        ),
        0.3,
      ),
    ),
  ]);
  const canG = join([
    P(
      at(
        turn(
          [
            [0, 0],
            [R * 0.98, 0],
            [R, 0.5],
            [R, 2.2],
            [R * 0.95, 2.7],
            [R * 0.95, 3],
            [R, 3.5],
            [R, 9.6],
            [R * 0.97, 10.8],
            [R * 0.87, 11.9],
            [R * 0.6, 12.6],
            [0, 12.9],
          ],
          56,
        ),
        0,
        0,
        0,
      ),
      '#101115',
      0.2,
    ),
    P(at(flat(c(6), 0.5, 0.08), -bx, 12.05, -bz), '#565a66', 0.35),
  ]);
  const crack = P(at(flat(c(7), 0.5, 0.06), -bx, 12.3, -bz), '#fff3dc', 0.5, 0, 1.2),
    cap = join([
      P(at(flat(c(4), 4.4, 0.3), 0, H + 7.2, 0), '#101115', 0.25),
      P(
        pipe(
          [
            V((38.2 - 32) * k, H + 11, (18.9 - 32) * k),
            V((40.3 - 32) * k, H + 11.6, (15.9 - 32) * k),
            V((43 - 32) * k, H + 11, (15.6 - 32) * k),
            V(sx, H + 9.6, sz),
          ],
          1.45 * k,
          10,
          20,
        ),
        '#101115',
        0.45,
      ),
    ]);
  const star = join([
    P(at(flat(c(8), 0.9, 0.1), -sx, 0, -sz), '#101115', 0.3),
    P(at(flat(c(9), 1.3, 0.2), -sx, 0.3, -sz), '#fff6e6', 0.4, 0, 0.9),
    P(at(flat(c(10), 0.5, 0.1), -sx, 1.4, -sz), '#ff5a1f', 0.4, 0, 0.8),
  ]);
  return {
    base,
    can: canG,
    crack,
    cap,
    star,
    at: { can: [bx, H + 1.6, bz], star: [sx, H + 9.4, sz] },
    r: s / 2,
    R,
  };
}
const oval = (a, b, n = 40, p = 2) =>
  [...Array(n)].map((_, i) => {
    const t = (i / n) * TAU,
      c = Math.cos(t),
      s = Math.sin(t);
    return [a * Math.sign(c) * Math.abs(c) ** (2 / p), b * Math.sign(s) * Math.abs(s) ** (2 / p)];
  });
export function penguin() {
  const e = (pts, x, z, y, d, c, r = 0.18) => P(at(flat(pts, d, Math.min(0.3, d * 0.3)), x, y, z), c, r),
    B = '#2f7df0',
    D = '#1b4fc4';
  return join([
    e(oval(3.3, 1.7), -3.6, 12.6, 0, 1, '#ffb21f'),
    e(oval(3.3, 1.7), 3.6, 12.6, 0, 1, '#ffb21f'),
    e(oval(2.4, 6.4), -9, 2, 0.4, 1.2, D),
    e(oval(2.4, 6.4), 9, 2, 0.4, 1.2, D),
    e(oval(9.2, 12.8, 48, 2.3), 0, 0, 0.3, 2, B),
    e(oval(6.4, 7.2, 40), 0, 4.6, 2.2, 0.7, '#ffffff'),
    e(oval(3.5, 3.7), -2.9, -4.6, 2.2, 0.7, '#ffffff'),
    e(oval(3.5, 3.7), 2.9, -4.6, 2.2, 0.7, '#ffffff'),
    e(oval(1.25, 1.6, 24), -2.2, -4.4, 2.8, 0.5, '#101c4a'),
    e(oval(1.25, 1.6, 24), 2.2, -4.4, 2.8, 0.5, '#101c4a'),
    e(oval(0.42, 0.5, 14), -1.8, -5, 3.2, 0.3, '#ffffff'),
    e(oval(0.42, 0.5, 14), 2.6, -5, 3.2, 0.3, '#ffffff'),
    e(
      [
        [-2, -1.6],
        [0, -2.3],
        [2, -1.6],
        [0, 0.9],
      ],
      0,
      0,
      2.7,
      1.3,
      '#ffb21f',
    ),
  ]);
}
export const tileBody = (s, c) =>
  join([
    P(at(box(s, 4, s, 1.5, 3), 0, 2.6, 0), c, 0.28),
    P(at(box(s * 0.8, 0.9, s * 0.8), 0, 0.4, 0), '#122049', 0.5),
    ...[-1, 1].flatMap((z) =>
      [-1, 0, 1].map((x) => gold(at(can(0.35, 0.35, 1.4, 8), x * s * 0.26, 0, z * s * 0.28))),
    ),
  ]);
export const plate = (w, d) => {
  const g = [
    P(at(box(w, 1.6, d, 0.5, 2), 0, 2.4, 0), '#a9dbf5', 0.34),
    ...[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([x, z]) => gold(at(can(1.5, 1.5, 1.8, 16), x * (w / 2 - 2.6), 0.8, z * (d / 2 - 2.6)))),
  ];
  return join(g);
};
export const socket = (s) =>
  join([
    P(at(box(s * 0.98, 1, s * 0.98, 0.3), 0, 0.5, 0), '#17337a', 0.5),
    P(at(box(s * 0.74, 1.04, s * 0.74, 0.2), 0, 0.5, 0), '#0d1c46', 0.7),
    ...[-1, 1].flatMap((z) =>
      [-1, 0, 1].map((x) => gold(at(can(0.62, 0.62, 1.12, 12), x * s * 0.26, 0.5, z * s * 0.28))),
    ),
  ]);
export const blob = () => tin(at(ball(1, 20, 10), 0, 0, 0, 0, 0, 0, [1.15, 0.75, 1.15]), 0.12);
export const fibre = (seed) => {
  const r = (i) => Math.sin(seed * 37.7 + i * 12.9) * 0.5 + 0.5,
    p = [];
  let a = r(0) * TAU,
    x = 0,
    z = 0;
  for (let i = 0; i < 9; i++) {
    p.push(V(x, 0.12 + r(i + 4) * 0.5, z));
    a += (r(i + 20) - 0.5) * 1.5;
    x += Math.cos(a) * 0.7;
    z += Math.sin(a) * 0.7;
  }
  return P(pipe(p, 0.035, 4, 36), '#c9c6bd', 0.8);
};
