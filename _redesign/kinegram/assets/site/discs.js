// The five discs. Every ring holds the same thing k times over, each copy one step further on, so a turn of exactly
// m places between two flashes makes it move on the spot. That is all a zoetrope is.
import * as T from './kit/three.min.js';
import { V, paint, at, join, box, ball, can, turn, pipe, geo, drawn } from './kit/geo.js';
import { solid } from './kit/letters.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { bomb, BRAND } from './kit/studio.js';
import words from './words.js';

export const RC = 10.2,
  RT = 15.2,
  HIGH = 0.5; // where the discs sit on the table, the table's edge, and how thick a disc is
const S = Math.sin,
  C = Math.cos,
  PLASTER = '#f6efe0',
  FACE = '"Avenir Next", Futura, "Century Gothic", "Gill Sans", "Trebuchet MS", "DejaVu Sans", sans-serif';

/* flat rings painted in wedges */
export function wedges(r0, r1, y, cols, n, rough = 0.55, seg = Math.max(2, Math.ceil(120 / n)), y1 = y) {
  const P = [],
    K = [],
    M = [],
    I = [],
    c = cols.map((v) => new T.Color(v));
  for (let w = 0; w < n; w++) {
    const k = c[w % c.length];
    for (let s = 0; s <= seg; s++) {
      const a = ((w + s / seg - 0.5) / n) * TAU,
        b = P.length / 3;
      P.push(r0 * S(a), y, r0 * C(a), r1 * S(a), y1, r1 * C(a));
      for (let q = 0; q < 2; q++) {
        K.push(k.r, k.g, k.b);
        M.push(rough, 0, 0);
      }
      if (s) I.push(b - 2, b - 1, b, b - 1, b + 1, b);
    }
  }
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  return g;
}
const lathe = (pts, c, rough = 0.5, n = 120) => paint(turn(pts, n), c, rough);
// a drum: striped top, rounded lip, plain side
const drum = (R, y0, y1, cols, n, side, r = 0.05) => [
  wedges(0, R - r, y1, cols, n),
  lathe(
    [
      [R, y0],
      [R, y1 - r],
      [R - r * 0.3, y1 - r * 0.3],
      [R - r, y1],
    ],
    side,
  ),
];
const put = (g, x, y, z, a = 0) => at(g, x, y, z, 0, a, 0);

const pop = { ivory: BRAND.ivory, orange: BRAND.orange, ink: '#0c0d10', yellow: '#ffc21a' };
function star(n, R, w, c, core, cc) {
  const L = [paint(ball(core, 18, 12), cc, 0.5, 0, 0.3)];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      l = R * (i % 2 ? 1 : 0.72),
      g = new T.ConeGeometry(w, l, 6);
    g.translate(0, l / 2 + core * 0.5, 0);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(r * C(a), y, r * S(a))));
    L.push(paint(g.toNonIndexed(), c[i % c.length], 0.5, 0, 0.12));
  }
  L.forEach((g) => g.computeVertexNormals());
  return join(L);
}

// a petal: s goes up it, t across it. open is how far it has fallen back
function petal(len, wide, open, curl, cup, c0, c1, ns = 7, nt = 4) {
  const P = [],
    K = [],
    M = [],
    I = [],
    a = new T.Color(c0),
    z = new T.Color(c1),
    k = new T.Color();
  let r = 0,
    y = 0;
  for (let i = 0; i <= ns; i++) {
    const s = i / ns,
      g = open + curl * s;
    if (i) {
      r += (S(g) * len) / ns;
      y += (C(g) * len) / ns;
    }
    const w = wide * Math.pow(S(Math.PI * Math.min(0.985, 0.08 + 0.9 * Math.pow(s, 0.8))), 0.7);
    k.copy(a).lerp(z, smooth(0.05, 0.9, s));
    for (let j = 0; j <= nt; j++) {
      const t = (j / nt) * 2 - 1,
        u = cup * t * t * w;
      P.push(t * w, y + u * S(g), r - u * C(g));
      K.push(k.r, k.g, k.b);
      M.push(0.5, 0, 0.04);
    }
  }
  for (let i = 0; i < ns; i++)
    for (let j = 0; j < nt; j++) {
      const p = i * (nt + 1) + j,
        q = p + nt + 1;
      I.push(p, p + 1, q, p + 1, q + 1, q);
    }
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  return g;
}
// put a sculpted figure's colours on
const dress = (m, pal, rough = 0.75) => {
  const g = geo(m.pos, m.nor, m.idx),
    n = m.col.length,
    K = new Float32Array(n * 3),
    M = new Float32Array(n * 3),
    c = pal.map((p) => new T.Color(Array.isArray(p) ? p[0] : p)),
    r = pal.map((p) => (Array.isArray(p) ? p[1] : rough));
  for (let i = 0; i < n; i++) {
    const k = c[m.col[i]];
    K[i * 3] = k.r;
    K[i * 3 + 1] = k.g;
    K[i * 3 + 2] = k.b;
    M[i * 3] = r[m.col[i]];
  }
  g.setAttribute('color', new T.BufferAttribute(K, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};

/* One disc: k copies, m places a flash, F flashes a second. "slot" makes what stands at one place, for pose f of k. "still" is what stands on the spindle and never turns. */
export const DISCS = [
  {
    k: 4,
    m: 1,
    F: 8,
    back: '#ffb81c',
    top: ['#e8391f', '#e8391f', '#f0532f'],
    n: 24,
    side: '#c92a14',
    rim: ['#f6efe0', '#c92a14'],
    text: 'Pranav Garg',
    table: '#1c3fd0',
    edge: '#1833a8',
    base: () => [
      ...drum(3.36, HIGH, 1.68, ['#1c3fd0', '#ffc21f'], 24, '#1c3fd0'),
      ...drum(2.3, 1.68, 2.8, ['#e8391f', '#f6efe0'], 20, '#ffc21f'),
    ],
    lean: [3.9, HIGH],
    *slots(use) {
      // the name: each letter lands, squashes and leaps a beat after the one before
      const line = (w, h, R, y, turnBy) => {
        const s = solid([w], {
          height: h,
          weight: 0.155,
          depth: 0.3,
          bevel: 0.035,
          gap: 0.2,
          each: true,
          steps: 2,
        });
        return s.letters.map((l, i) => ({
          g: paint(l.g, PLASTER, 0.72),
          a: ((l.x - (s.letters[0].x + s.letters.at(-1).x) / 2) / R) * turnBy,
          h,
          R,
          y,
          i,
        }));
      };
      const all = [...line('PRANAV', 0.78, 2.95, 1.68, 1.02), ...line('GARG', 0.88, 3.92, HIGH, 1.05)],
        JUMP = [
          [0, 1.08, 0.86],
          [0.19, 0.95, 1.09],
          [0.29, 1, 1],
          [0.15, 0.96, 1.07],
        ];
      for (let f = 0; f < 4; f++) {
        yield;
        use(
          f,
          all
            .map((l) => {
              const [y, sx, sy] = JUMP[(f - l.i + 16) % 4],
                g = l.g.clone();
              g.computeBoundingBox();
              const low = g.boundingBox.min.y;
              g.translate(0, -low, 0);
              g.scale(sx, sy, sx);
              g.rotateZ(0.06 * S(f * 2.5 + l.i * 2));
              g.translate(0, l.y + y, l.R);
              g.rotateY(l.a);
              return g;
            })
            .concat(
              [
                [0.36, 2.92, 1.68, '#e8391f', 0],
                [0.42, 3.8, HIGH, '#ffc21f', 2],
              ].map(([r, R, y, c, o]) => {
                const p = (f + o) % 4,
                  g = paint(ball(r, 28, 20), c, 0.32);
                g.scale(1, p ? 1 : 0.84, 1);
                return put(
                  g,
                  S(Math.PI / 4) * R,
                  y + r * (p ? 1 : 0.84) + [0, 0.42, 0.62, 0.4][p],
                  C(Math.PI / 4) * R,
                );
              }),
            ),
        );
      }
    },
  },

  {
    k: 12,
    m: 1,
    F: 13,
    back: '#ff9fbd',
    top: ['#0f7d5b', '#12936b'],
    n: 24,
    side: '#0a5a41',
    rim: ['#ffd23c', '#0a5a41'],
    text: 'Twelve horses',
    table: '#ffd23c',
    edge: '#0b5c43',
    base: () => [...drum(2.55, HIGH, 1.0, ['#ffd23c', '#ff6f91'], 24, '#ff6f91')],
    lean: [3.45, HIGH],
    *slots(use, sculpt, fine) {
      for (let f = 0; f < 12; f++) {
        const h = yield sculpt('horse', [f / 12, 0.034 * fine]),
          r = yield sculpt('runner', [f / 12, 0.031 * fine]);
        use(f, [
          put(
            at(dress(h, [PLASTER, '#7c2b17', '#e8391f', '#1a1210']), 0, 0, 0, 0, 0, 0, 0.94),
            0,
            HIGH,
            3.45,
          ),
          put(
            at(dress(r, ['#c98a5e', '#1c3fd0', '#ffffff', '#1a1210']), 0, 0, 0, 0, 0, 0, 0.74),
            0,
            1.0,
            1.95,
          ),
        ]);
      }
    },
    *odd(add, sculpt, fine) {
      const d = yield sculpt('duck', [0, 0.028 * fine]);
      add(
        put(
          dress(d, [['#ffc21a', 0.35], '#f0532f', '#1a1210']),
          S(0.262) * 4.05,
          HIGH,
          C(0.262) * 4.05,
          0.262,
        ),
      );
    },
  },

  // the studio, with its next game on the same disc: the fuse burns down behind the word CAT, the bomb goes off, and what comes down is CATER
  {
    k: 10,
    m: 1,
    F: 7,
    back: '#b9f58f',
    top: ['#8fd2ff', '#bfe8ff'],
    n: 20,
    side: '#d8430c',
    rim: [BRAND.ivory, BRAND.ink],
    text: words.studio?.name || '',
    table: BRAND.ivory,
    edge: BRAND.ink,
    base: () => [
      ...drum(3.3, HIGH, 0.98, ['#ff5a1f', '#ff7a3f'], 20, '#17307a'),
      ...drum(1.75, 0.98, 1.22, [BRAND.ivory, BRAND.ink], 32, BRAND.ink),
    ],
    lean: [3.2, HIGH],
    still: () => {
      const b = bomb({ fine: 0.9 }),
        L = [
          paint(at(can(1.62, 1.62, 0.2, 90), 0, 0, 0, Math.PI / 2), BRAND.ivory, 0.6),
          paint(at(can(1.42, 1.42, 0.24, 90), 0, 0, 0, Math.PI / 2), BRAND.orange, 0.6),
        ],
        K = [
          paint(b.body, pop.ink, 0.28),
          paint(b.cap, pop.ink, 0.32),
          paint(b.fuse, pop.ink, 0.5),
          paint(at(b.star, 0, 0, 0.06), BRAND.ivory, 0.6, 0, 0.15),
          paint(at(b.crack, 0, 0, 0.012), BRAND.ivory, 0.6),
        ];
      for (const g of K) {
        g.scale(0.8, 0.8, 0.5);
        g.translate(-0.2, -0.24, 0.2);
        L.push(g);
      }
      return [
        at(join(L), 0, 2.92, 0, 0, 0, 0, 0.95),
        paint(at(can(0.09, 0.09, 1.1, 16), 0, 1.5, -0.02), BRAND.ink, 0.4),
      ];
    },
    *slots(use, sculpt, fine) {
      const RB = 2.62,
        UP = 0.98,
        Z = 0.74,
        s = 0.43,
        dir = V(0.55, 0.83, 0).normalize(),
        pts = [];
      for (let i = 0; i <= 9; i++) {
        const a = 1.9 - (i / 9) * TAU * 0.62;
        pts.push(V(0.62 * S(a), 0.05, 0.6 * C(a)));
      }
      pts.push(
        V(0.55, 0.22, 0.16),
        V(0.52, 0.6, 0.1),
        V(dir.x * s * 1.75 + 0.02, s + dir.y * s * 1.85, 0.03),
        V(dir.x * s * 1.2, s + dir.y * s * 1.2, 0),
      );
      const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'),
        body = (k, sq) => {
          const b = bomb({ fine: 0.62 * (fine > 1 ? 0.8 : 1) }),
            G = [paint(b.body, pop.ink, 0.22), paint(b.cap, pop.ink, 0.3), paint(b.crack, BRAND.ivory, 0.6)];
          b.fuse.dispose();
          b.star.dispose();
          return G.map((g) =>
            at(g, 0, s * k * sq, 0, 0, 0, 0, [(s * k) / Math.sqrt(sq), s * k * sq, (s * k) / Math.sqrt(sq)]),
          );
        };
      const fuse = (t0, k = 1) => {
          const n = 30,
            L = [];
          for (let i = 0; i <= n; i++) L.push(curve.getPointAt(mix(t0, 1, i / n)).multiplyScalar(k));
          return paint(pipe(L, 0.036 * k, 6, Math.max(8, Math.round(60 * (1 - t0)))), '#4a3a2a', 0.8);
        },
        spark = (p, a, q) => {
          const L = [0, 1, 2].map((i) =>
            at(new T.CapsuleGeometry(0.038, 0.3, 3, 8), 0, 0, 0, 0, 0, (i * Math.PI) / 3 + a),
          );
          return paint(at(join(L), p.x, p.y + 0.03, p.z, 0, 0, 0, q), BRAND.ivory, 0.5, 0, 1.6);
        };
      const W = 0.4,
        R = 3.86,
        STEP = 0.432 / R,
        face = {};
      for (const c of 'CATER') {
        const l = solid([c], { height: 0.25, weight: 0.17, depth: 0.18, bevel: 0.02, steps: 1 }).letters[0].g;
        l.computeBoundingBox();
        const q = l.boundingBox;
        l.translate(-(q.min.x + q.max.x) / 2, -(q.min.y + q.max.y) / 2, 0);
        face[c] = paint(l, '#17307a', 0.5);
      }
      const T0 = [...'CATER'].map((c, i) =>
        join([
          paint(box(W, W, 0.22, 0.065, 3), i === 1 || i === 4 ? '#ffbe2e' : '#ffffff', 0.35),
          at(face[c].clone(), 0, 0, 0.115),
        ]),
      ); // each tile, pose by pose: how high, how wide, how tall, how far tipped back, how far round
      const Q = [0, 1, 1, 0, 0],
        POSE = [
          [Q, Q, Q, [0.0, 0.62, 0.62, 0, 0], [0, 0.62, 0.62, 0, 0]],
          [Q, Q, Q],
          [Q, [0.05, 0.97, 1.05, 0, 0], Q],
          [Q, Q, [0.05, 0.97, 1.05, 0, 0]],
          [
            [0, 1.06, 0.92, 0.1, 0.05],
            [0, 1.06, 0.92, 0.12, 0],
            [0, 1.06, 0.92, 0.1, -0.05],
          ],
          [
            [0.3, 1, 1, 0.5, 0.3],
            [0.42, 1, 1, 0.7, -0.1],
            [0.28, 1, 1, 0.45, -0.35],
          ],
          [
            [0.72, 1, 1, 1.6, 0.5],
            [0.95, 1, 1, 2.4, -0.2],
            [0.8, 1, 1, 1.9, 0.3],
            [1.25, 0.9, 0.9, 1.2, -0.4],
            [1.05, 0.9, 0.9, 0.8, 0.5],
          ],
          [
            [0.4, 0.97, 1.05, 0.25, 0.1],
            [0.52, 0.97, 1.05, 0.3, -0.1],
            [0.36, 0.97, 1.05, 0.2, 0],
            [0.62, 0.97, 1.05, 0.3, 0.12],
            [0.46, 0.97, 1.05, 0.25, -0.1],
          ],
          [
            [0, 1.12, 0.8, 0, 0],
            [0.03, 1.08, 0.88, 0, 0],
            [0, 1.12, 0.8, 0, 0],
            [0.05, 1.05, 0.92, 0, 0],
            [0, 1.12, 0.8, 0, 0],
          ],
          [Q, Q, Q, Q, Q],
        ],
        birds = {};
      for (let f = 0; f < 10; f++) {
        yield;
        const G = [],
          B = [];
        if (f < 5) {
          const t = f / 4.8;
          B.push(
            ...body(f === 4 ? 1.16 : f === 3 ? 1.05 : 1, f === 4 ? 0.86 : 1 - 0.03 * (f % 2)),
            fuse(t),
            spark(curve.getPointAt(t), f * 0.55, 1.1 + 0.35 * (f % 2)),
          );
        } else if (f === 5)
          B.push(
            at(star(30, 0.74, 0.17, [BRAND.ivory, BRAND.orange, pop.yellow], 0.46, BRAND.ivory), 0, 0.66, 0),
          );
        else if (f < 8)
          B.push(
            at(
              dress(yield sculpt('puff', [(f - 6) * 0.5 + 0.2, 0.06 * fine]), [BRAND.ivory, '#ffd9bd']),
              0,
              0,
              0,
            ),
          );
        else B.push(...body(f === 8 ? 0.6 : 1.08, 1.1), ...(f === 9 ? [fuse(0)] : []));
        if (f > 5 && f < 9)
          for (let i = 0; i < 8; i++) {
            const a = i * 2.4,
              u = (f - 5) / 4,
              r = 0.4 + 1.0 * u * (0.6 + 0.4 * S(i * 5));
            B.push(
              paint(
                at(
                  box(0.1, 0.07, 0.05, 0.012, 1),
                  r * C(a),
                  Math.max(0.05, 0.7 + 1.7 * u - 2.6 * u * u + 0.2 * S(i)),
                  r * S(a) * 0.6,
                  i,
                  i * 2 + u * 5,
                  0,
                ),
                i % 3 ? pop.ink : BRAND.orange,
                0.3,
              ),
            );
          }
        G.push(put(at(join(B), 0, 0, 0, 0, 0, 0, Z), 0, UP, RB));
        // Fizz stands between two bombs, and the bang lifts him off his feet
        const near = f > 4 && f < 8 ? 1 : f === 8 ? 0.5 : 0.15,
          key = near + (f < 5 ? 0.5 : 0),
          p = (birds[key] ||= dress(yield sculpt('penguin', [near, 0.036 * fine, f < 5 ? 0.5 : 0]), [
            ['#2f7fe6', 0.5],
            PLASTER,
            ['#ff9a1f', 0.5],
            '#101a30',
            '#ffffff',
          ])).clone();
        G.push(
          put(
            at(p, 0, 0, 0, 0, 0, 0, 0.58),
            0,
            UP + [0, 0, 0, 0, 0, 0.22, 0.42, 0.2, 0, 0.06][f],
            2.72,
            TAU / 20,
          ),
        );
        POSE[f].forEach((q, i) => {
          const [y, sx, sy, tip, roll] = q,
            g = T0[i].clone();
          g.scale(sx, sy, sx);
          g.rotateX(-tip);
          g.rotateZ(roll);
          g.translate(0, (W / 2) * sy + y, 0);
          g.translate(0, HIGH, R);
          g.rotateY((i - 2) * STEP);
          G.push(g);
        });
        if (f === 9)
          for (const i of [3, 4]) {
            const g = at(star(10, 0.19, 0.045, ['#ffbe2e', '#ffffff'], 0.09, '#ffffff'), 0.02, 0.5, 0.02);
            g.translate(0, HIGH, R);
            g.rotateY((i - 2) * STEP);
            G.push(g);
          }
        use(f, G);
      }
    },
  },

  {
    k: 12,
    m: 1,
    F: 13,
    back: '#5fd6cb',
    top: ['#1766c9', '#1c74dd'],
    n: 24,
    side: '#0f4a96',
    rim: ['#ffe3c2', '#b3270f'],
    text: 'Talks',
    table: '#ff5a3c',
    edge: '#b0260f',
    rough: 0.12,
    base: () => [
      ...drum(2.35, HIGH, 0.86, ['#ffe3c2', '#ff5a3c'], 24, '#ff5a3c'),
      ...drum(1.5, 0.86, 1.3, ['#5fd6cb', '#ffe3c2'], 24, '#ffe3c2'),
    ],
    lean: [3.45, HIGH],
    *slots(use, sculpt, fine) {
      const hoop = join(
        Array.from({ length: 16 }, (_, i) =>
          paint(
            new T.TorusGeometry(0.56, 0.055, 10, 5, TAU / 16).rotateZ((i / 16) * TAU),
            i % 2 ? '#ffffff' : '#e8391f',
            0.4,
          ),
        ),
      );
      hoop.rotateY(Math.PI / 2 - 0.62);
      for (let f = 0; f < 12; f++) {
        const g = yield sculpt('fish', [f / 12, 0.029 * fine]);
        use(f, [
          put(
            dress(g, [['#ff7a1a', 0.32], ['#fff4e2', 0.32], ['#ffb52e', 0.4], '#14100e', ['#f3fbff', 0.3]]),
            0,
            HIGH,
            3.45,
          ),
          put(hoop.clone(), 0, HIGH + 1.3, 3.45),
          paint(put(can(0.05, 0.06, 0.75, 12), 0, HIGH + 0.37, 3.45), '#ffffff', 0.4),
        ]);
      }
    },
  },

  {
    k: 34,
    m: 13,
    F: 13,
    back: '#ffb98a',
    top: ['#0d5b46', '#0f6a51'],
    n: 68,
    side: '#0a4434',
    rim: ['#ffd9b0', '#7d1149'],
    text: 'Writing',
    table: '#f0357a',
    edge: '#7d1149',
    both: true,
    base: () => [...drum(2.75, HIGH, 0.72, ['#0d5b46'], 34, '#0a4434')],
    lean: [3.6, HIGH],
    *slots(use) {
      // small flowers opening, one of thirty-four stages at each place
      for (let f = 0; f < 34; f++) {
        yield;
        const p = f / 34,
          up = smooth(0, 0.22, p),
          open = smooth(0.2, 0.58, p),
          gone = smooth(0.74, 0.93, p),
          h = 0.15 + 0.62 * up - 0.25 * smooth(0.9, 1, p),
          G = [
            paint(pipe([V(0, 0, 0), V(0.03 * S(f), h * 0.5, 0.02), V(0, h, 0)], 0.022, 6, 6), '#2e9a54', 0.6),
          ],
          n = 6;
        for (let i = 0; i < n; i++) {
          const fall = clamp(gone * 1.6 - i * 0.1),
            g = petal(
              0.34 * (0.35 + 0.65 * up),
              0.13 * (0.4 + 0.6 * up),
              mix(0.02, 1.05, open),
              mix(-0.35, 0.75, open),
              0.9,
              '#ffd23c',
              i % 2 ? '#ff4d86' : '#ff7aa5',
              5,
              3,
            );
          g.translate(0, 0, 0.02);
          g.rotateY((i / n) * TAU);
          g.translate(0, mix(h, 0.03, fall * fall), 0);
          if (fall < 0.98) {
            if (fall) {
              const a = (i / n) * TAU;
              g.translate(S(a) * fall * 0.16, 0, C(a) * fall * 0.16);
            }
            G.push(g);
          }
        }
        G.push(paint(at(ball(0.05 + 0.02 * open, 10, 8), 0, h + 0.02, 0), '#ffd23c', 0.7));
        for (const s of [1, -1]) {
          const g = petal(0.3 * up + 0.05, 0.06, 0.5, 0.7, 0.6, '#1c7a40', '#4ac06a', 4, 2);
          g.rotateY(s * 1.4);
          G.push(g);
        }
        use(
          f,
          G.map((g) => put(g, 0, HIGH, 3.6)),
        );
      }
    },
    *odd(add, _, fine) {
      // and a bloom laid out like a sunflower's: every petal stands thirteen thirty-fourths of a turn from the last, so each flash moves each petal into the place of the next one out
      const N = fine > 1 ? 150 : 230,
        G = [];
      for (let n = 1; n < N; n++) {
        const a = n / N,
          r = 2.35 * Math.pow(a, 0.62),
          y = 0.72 + 1.25 * (1 - Math.pow(a, 1.35)),
          L = (0.16 + 0.8 * Math.pow(a, 0.75)) * smooth(0, 0.05, a) * (1 - smooth(0.95, 1, a) * 0.8),
          c = new T.Color('#ffd23c')
            .lerp(new T.Color('#ff6a3c'), smooth(0.02, 0.3, a))
            .lerp(new T.Color('#e01f72'), smooth(0.25, 0.75, a))
            .lerp(new T.Color('#8a1a78'), smooth(0.8, 1, a)),
          g = petal(
            L,
            L * 0.36,
            mix(0.05, 1.35, Math.pow(a, 0.8)),
            mix(-0.5, 0.55, a),
            0.75,
            c.clone().multiplyScalar(0.62),
            c.clone().lerp(new T.Color('#ffe3c2'), 0.28),
            6,
            4,
          );
        g.translate(0, y - 0.1, r * 0.78);
        g.rotateY((-n * TAU * 13) / 34);
        G.push(g);
        if (n % 40 === 0) yield;
      }
      G.push(paint(at(ball(1, 40, 20), 0, 0.72, 0, 0, 0, 0, [2.2, 1.05, 2.2]), '#7d1149', 0.8));
      add(join(G));
    },
  },
];
/* the painted rim: one line, said once for every place on the disc, so it stands still when the figures do. Under it, the dots a record player has. */
export function rimTexture(d, fine) {
  const W = d.k > 20 ? 512 : d.k < 8 ? 2048 : 1024,
    H = Math.round((W * (HIGH * 0.94)) / ((TAU * 4.4) / d.k)),
    w = W,
    h = Math.min(512, Math.max(96, H));
  const t = drawn(w, h, (x, w, h) => {
    x.fillStyle = d.rim[0];
    x.fillRect(0, 0, w, h);
    x.fillStyle = d.rim[1];
    const n = d.k > 20 ? 2 : d.k < 8 ? 24 : 8,
      arc = w / n;
    for (let i = 0; i < n; i++) x.fillRect((i + 0.25) * arc, h * 0.83, arc * 0.5, h * 0.11);
    let s = h * 0.62;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const set = () => (x.font = `700 ${s}px ${FACE}`);
    set();
    const m = x.measureText(d.text).width;
    if (m > w * 0.86) {
      s *= (w * 0.86) / m;
      set();
    }
    x.fillText(d.text, w / 2, h * 0.43);
  });
  t.wrapS = T.RepeatWrapping;
  t.repeat.set(d.k, 1);
  t.offset.x = 0.5;
  return t;
}
export function platter(d) {
  const R = 4.4,
    r = 0.05,
    top = join([
      wedges(0, R - r, HIGH, d.top, d.n, d.rough ?? 0.5),
      lathe(
        [
          [R, HIGH - 0.02],
          [R - 0.01, HIGH - 0.02],
          [R - r * 0.3, HIGH - r * 0.3],
          [R - r, HIGH],
        ],
        d.top[0],
      ),
      ...d.base(),
    ]),
    rim = new T.CylinderGeometry(R, R, HIGH - 0.02, 180, 1, true);
  rim.translate(0, (HIGH - 0.02) / 2, 0);
  return { top, rim };
}
// the table: a wedge of colour with a deep edge the words are painted on
export function table() {
  const tops = DISCS.map((d) => d.table),
    n = DISCS.length,
    sides = DISCS.map((d) => d.edge),
    e = 0.09,
    L = [wedges(0.8, RT - e, 0, tops, n, 0.5, 60)];
  const lip = wedges(RT - e, RT - e * 0.3, 0, tops, n, 0.5, 60, -e * 0.3),
    lip2 = wedges(RT - e * 0.3, RT, -e * 0.3, sides, n, 0.5, 60, -e),
    side = wedges(RT, RT, -e, sides, n, 0.62, 60, -70);
  L.push(lip, lip2, side);
  return join(L);
}
