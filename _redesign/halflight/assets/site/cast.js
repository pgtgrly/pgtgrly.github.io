// Everybody and everything in the square that moves.
import { M, sub, mul, unit, clamp, mix, smooth, TAU, PI } from './gl.js';
import { MAT, letters } from './make.js';
import { person, walk, sit } from './people.js';
import { FRAME } from './square.js';
import { before, tiles } from './words.js';
// the letters on the cart: where each stands, and how much smaller they are when there are many
const FEW = Math.min(1, 5 / Math.max(1, tiles.length));
export const letterAt = (i) => 0.33 + (i - (1 - FEW) / 2) * 0.385 * FEW;
const P3 = (m, p) => M.point(m, p).slice(0, 3),
  X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  ring = (y, x, z = x, dx = 0, dz = 0) => ({ p: [dx, y, dz], x, z, f: Z, s: X }),
  along = (z, y, x, h) => ({ p: [0, y, z], x, z: h, f: Y, s: X });
const world = (m, p) => P3(m, p),
  face = (m, a = 0) => Math.atan2(m[8], m[10]) + a,
  gone = M.all(M.at(0, -60, 0), M.size(0.001));
// a way through the square, walked at an even pace: goes round corners instead of turning on the spot
const route = (P) => {
  const Q = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 14; k++) {
      const t = k / 14,
        t2 = t * t,
        t3 = t2 * t;
      Q.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3),
        ),
      );
    }
  }
  Q.push(P.at(-1));
  const L = [0];
  for (let i = 1; i < Q.length; i++)
    L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  return {
    len: L.at(-1),
    at(s) {
      let i = 1;
      while (i < L.length - 1 && L[i] < s) i++;
      const t = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1)),
        a = Q[i - 1],
        b = Q[i],
        e = Q[Math.min(Q.length - 1, i + 3)],
        f = Q[Math.max(0, i - 3)];
      return [mix(a[0], b[0], t), mix(a[1], b[1], t), Math.atan2(e[0] - f[0], e[1] - f[1])];
    },
  };
};
export class Cast {
  constructor(mk, draw, o, words, still) {
    Object.assign(this, { mk, draw, o, still });
    mk.bones = mk.bones || 0;
    const p = (e) => person(mk, draw, e),
      bone = () => (mk.bone = ++mk.bones),
      W = FRAME.west;
    this.man = p({
      coat: '#41586f',
      legs: '#5e5046',
      hat: { col: '#75512f', band: '#2b211c' },
      scarf: '#b0452a',
      bag: '#8a4f2a',
      flower: true,
    });
    this.lady = p({
      coat: '#c08a34',
      skirt: '#8f322b',
      bun: true,
      long: 0.5,
      wide: 0.92,
      tall: 1.64,
      shoes: '#3a2320',
    });
    this.guests = [
      p({ coat: '#5d7a55', legs: '#3f3a38', hair: '#8f8a84', beard: '#a39d95', long: 0.12, skin: '#d1a07e' }),
      p({
        coat: '#a8483a',
        skirt: '#33475c',
        hair: '#241a16',
        long: 0.45,
        wide: 0.92,
        tall: 1.66,
        skin: '#9a6a4a',
      }),
    ];
    this.waiter = p({
      coat: '#e9e2d2',
      legs: '#26262b',
      apron: '#f2ece0',
      long: 0.05,
      hair: '#1f1815',
      skin: '#b98462',
      tall: 1.76,
    });
    this.agent = p({
      coat: '#7a6a4c',
      legs: '#4a4038',
      hat: { col: '#4a4f45', brim: 0.1 },
      beard: '#cfc8bd',
      long: 0.1,
      skin: '#cf9f80',
    });
    this.reader = p({ coat: '#6d5a78', legs: '#38332f', scarf: '#d1a03a', long: 0.45, hair: '#6b4326' });
    this.maker = p({
      coat: '#dcd2bb',
      legs: '#3f5673',
      apron: '#e2571f',
      long: 0.1,
      hair: '#2a1e18',
      skin: '#a8754f',
      wide: 1.02,
    });
    this.child = p({
      coat: '#d8b23c',
      legs: '#4a6076',
      long: 0.05,
      hair: '#3a2418',
      skin: '#b67f5a',
      tall: 1.22,
      wide: 1.05,
    });
    mk.only = 1;
    this.ghost = p({
      coat: '#e9e2d2',
      skirt: '#9a9a9a',
      bun: true,
      long: 0.55,
      wide: 0.92,
      tall: 1.62,
      hair: '#d8d2c6',
      skin: '#f0e8d8',
    });
    mk.only = 0;
    {
      const s = '#cfc6b0';
      mk.force = MAT.stone;
      this.stone = p({ coat: s, legs: s, skin: s, hair: s, beard: null, shoes: s, long: 0.5, tall: 2.15 });
      mk.force = 0;
      mk.bone = this.stone.B.head;
      mk.only = 1;

      for (const e of [-1, 1])
        for (let i = 0; i < 5; i++)
          mk.line(
            [e * 0.004, 0.064 - i * 0.003, 0.1],
            [e * 0.05, 0.056 + i * 0.004, 0.108],
            [e * (0.1 + i * 0.004), 0.085 + i * 0.006, 0.085],
            Z,
            { wide: 2.4, kind: 1 },
          );
      mk.turned(
        0,
        0.19,
        0,
        [
          [0, 0.16],
          [0.015, 0.165],
          [0.02, 0.095],
          [0.24, 0.1],
          [0.26, 0.09],
          [0.262, 0.01],
        ],
        { col: '#4a4a4a', mat: MAT.cloth, n: 14, ink: { gap: 0.02, along: 18 }, paint: null },
      );
      mk.only = 0;
      mk.bone = 0;
    }
    // the mirror in the child's hands, and the paper the reader holds
    this.glass = bone();
    mk.box(-0.13, -0.16, -0.01, 0.26, 0.32, 0.02, { col: '#8a5a34', mat: MAT.wood, cell: 9 });
    mk.flat([-0.11, -0.14, 0.013], X, Y, 0.22, 0.28, {
      col: '#f4f8fb',
      mat: MAT.lit,
      cell: 9,
      ink: null,
      paint: null,
    });
    this.paper = bone();
    for (const s of [-1, 1])
      mk.flat(
        s < 0 ? [-0.27, -0.2, 0.06] : [0, -0.2, 0],
        s < 0 ? unit([0.27, 0, -0.06]) : unit([0.27, 0, 0.06]),
        Y,
        0.277,
        0.4,
        { col: '#ece4d0', mat: MAT.paper, cell: 9, ink: null, paint: { size: 0.12 } },
      );
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1])
        mk.line(
          [s * 0.24, 0.15 - i * 0.036, 0.06],
          [s * 0.13, 0.15 - i * 0.036, 0.035],
          [s * 0.03, 0.15 - i * 0.036, 0.012],
          Z,
          { wide: 0.9, kind: 1 },
        );
    // boards and posters: one square of paper each, stretched to fit
    this.sheets = Array.from({ length: 12 }, () => {
      const b = bone();
      mk.flat([0, 0, 0], X, Y, 1, 1, {
        col: '#f1ead9',
        mat: MAT.paper,
        cell: 9,
        ink: null,
        wide: 1.8,
        paint: null,
      });
      return b;
    });
    // the bomb on the workshop's sign
    const t = o.tall;
    this.signAt = M.mul(W, M.at(...(t ? [3.37, 1.16, 2.0] : [6.1, 4.12, 0.16])));
    this.signK = t ? 0.6 : 0.86;
    this.disc = bone();
    const disc = (r, z, c, d = 0.03) =>
      mk.loft(
        [
          { p: [0, 0, z - d], x: r, z: r, f: Y, s: X },
          { p: [0, 0, z], x: r, z: r, f: Y, s: X },
        ],
        { col: c, mat: MAT.metal, n: 34, ink: null, paint: { size: 0.22 } },
      );
    disc(1, 0, '#f4f0e6', 0.06);
    disc(0.84, 0.02, '#ff5a1f', 0.02);
    if (t)
      for (const s of [-1, 1])
        mk.pipe(
          [
            [s * 0.3, 0.9, -0.1],
            [s * 0.62, -1.86, 0.1],
          ],
          0.035,
          { col: '#6f4a30', mat: MAT.wood, n: 6, ink: null },
        );
    this.bomb = bone();
    mk.turned(
      0,
      0,
      0,
      Array.from({ length: 13 }, (_, i) => {
        const a = -PI / 2 + (i / 12) * PI;
        return [Math.sin(a) * 0.5, Math.max(0.004, Math.cos(a) * 0.5)];
      }),
      {
        col: '#17181c',
        mat: MAT.black,
        n: 22,
        ink: { gap: 0.05, span: 0.55, layers: 2 },
        paint: { size: 0.2 },
        dark: 0.15,
      },
    );
    const d = unit([0.55, 0.83, 0.1]),
      n1 = unit([0.83, -0.55, 0]),
      cr = [Z[0], Z[1], Z[2]],
      cap = (r0, r1, a, b, c, m) =>
        mk.loft(
          [
            [a, r0],
            [b, r1],
          ].map(([q, r]) => ({ p: mul(d, q), x: r, z: r, f: cr, s: n1 })),
          { col: c, mat: m, n: 12, ink: { gap: 0.02 }, paint: { size: 0.1 } },
        );
    cap(0.17, 0.17, 0.44, 0.62, '#17181c', MAT.black);
    this.fuse = [mul(d, 0.62), [0.46, 0.72, 0.03], [0.58, 0.8, 0], [0.7, 0.86, -0.02]];
    mk.pipe(this.fuse, 0.035, { col: '#cdbf9c', mat: MAT.cloth, n: 7, ink: { gap: 0.03 }, paint: null });
    const zz = [
      [0.31, 0.25],
      [0.25, 0.18],
      [0.33, 0.15],
      [0.26, 0.06],
      [0.3, 0.03],
      [0.22, -0.05],
    ].map(([x, y]) => [x - 0.05, y, Math.sqrt(Math.max(0, 0.252 - (x - 0.05) ** 2 - y * y)) + 0.004]);
    mk.pipe(
      zz,
      zz.map((_, i) => 0.015 * (1 - Math.abs(i / 5 - 0.4))),
      { col: '#f4f0e6', mat: MAT.plain, n: 5, ink: null, paint: null },
    );
    this.star = bone();
    for (let i = 0; i < 3; i++) {
      const a = (i * PI) / 3 + PI / 6,
        e = [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0];
      mk.pipe([mul(e, -1), mul(e, -0.95), mul(e, 0.95), e], [0.02, 0.042, 0.042, 0.02], {
        col: '#f4f0e6',
        mat: MAT.metal,
        n: 8,
        ink: { gap: 0.04 },
        paint: { size: 0.06 },
      });
    }
    mk.turned(
      0,
      0,
      0.03,
      [
        [-0.045, 0.02],
        [0, 0.05],
        [0.045, 0.02],
      ],
      { col: '#ff5a1f', mat: MAT.metal, n: 9, ink: null, paint: null },
    );
    // the letter cart, with Fizz behind it
    mk.bone = 0;
    const C = (this.cart = M.mul(W, t ? M.all(M.at(3.95, 0, 1.75), M.size(0.85)) : M.at(4.95, 0, 1.85))),
      was = mk.m;
    mk.m = C;
    mk.block(0, 0.4, -0.5, 2.2, 0.7, 0.7);
    mk.box(0, 0.5, -0.5, 2.2, 0.52, 0.7, { col: '#cfe9f6', mat: MAT.metal, cell: 1, paint: { size: 0.25 } })
      .box(-0.06, 1.02, -0.56, 2.32, 0.06, 0.82, { col: '#f4d487', mat: MAT.metal, cell: 2 })
      .box(0, 0.44, -0.5, 2.2, 0.06, 0.7, { col: '#17305a', mat: MAT.wood, cell: 9 });
    letters(mk, words.studio?.apps?.[0]?.name, [1.1, 0.64, 0.2], X, Y, 0.25, '#17305a', {
      center: true,
      wide: 1.95,
      half: 1.1,
      line: 1,
    });
    for (const x of [0.42, 1.78]) {
      mk.loft(
        [0.24, 0.3].map((z) => ({ p: [x, 0.34, z], x: 0.34, z: 0.34, f: Y, s: X })),
        { col: '#17305a', mat: MAT.wood, n: 22, ink: { gap: 0.02, span: 0.4 }, paint: { size: 0.1 } },
      ).loft(
        [0.3, 0.315].map((z) => ({ p: [x, 0.34, z], x: 0.27, z: 0.27, f: Y, s: X })),
        { col: '#f4efe2', mat: MAT.wood, n: 22, ink: null, paint: { size: 0.12 } },
      );
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI + 0.2;
        mk.pipe(
          [
            [x - Math.cos(a) * 0.27, 0.34 - Math.sin(a) * 0.27, 0.325],
            [x + Math.cos(a) * 0.27, 0.34 + Math.sin(a) * 0.27, 0.325],
          ],
          0.014,
          { col: '#17305a', mat: MAT.wood, n: 5, ink: null, paint: null },
        );
      }
      mk.turned(
        x,
        0.34,
        0.33,
        [
          [-0.05, 0.02],
          [0, 0.055],
          [0.05, 0.02],
        ],
        { col: '#f4d487', mat: MAT.metal, n: 8, ink: null, paint: null },
      );
    }
    mk.m = was;
    this.tiles = tiles.map(({ letter: g, i }) => {
      const b = bone(),
        s = 0.175;
      mk.loft(
        [
          [-0.06, 0.86],
          [-0.045, 1],
          [0.045, 1],
          [0.06, 0.88],
        ].map(([z, k]) => ({ p: [0, 0, z], x: s * k, z: s * k, f: Y, s: X })),
        {
          col: i % 2 ? '#f8f4e8' : '#f4cf72',
          mat: MAT.plain,
          n: 20,
          sq: 1.6,
          ink: { gap: 0.04, span: 0.5, layers: 1 },
          paint: { size: 0.1 },
        },
      );
      letters(mk, g, [0, -0.105, 0.062], X, Y, 0.21, '#17305a', {
        center: true,
        half: 1.2,
        lift: 0.003,
        line: 1.5,
      });
      return b;
    });
    this.edge = 0;
    this.wait = 0;
    this.took = 0;
    {
      const f = (this.fizz = [bone()]),
        B = '#6cc3f0',
        o2 = { mat: MAT.skin, n: 14, ink: { gap: 0.035, span: 0.7, layers: 2 }, paint: { size: 0.1 } };
      mk.loft(
        [
          ring(0, 0.12, 0.11),
          ring(0.05, 0.19, 0.17),
          ring(0.2, 0.225, 0.2),
          ring(0.38, 0.2, 0.175),
          ring(0.5, 0.175, 0.16),
          ring(0.62, 0.17, 0.16),
          ring(0.72, 0.12, 0.115),
          ring(0.77, 0.03, 0.03),
        ],
        { col: B, ...o2 },
      );
      mk.loft(
        [
          ring(0.05, 0.11, 0.04, 0, 0.125),
          ring(0.2, 0.16, 0.05, 0, 0.16),
          ring(0.36, 0.14, 0.05, 0, 0.135),
          ring(0.46, 0.06, 0.03, 0, 0.12),
        ],
        { col: '#f6fbff', ...o2, n: 12 },
      );
      for (const s of [-1, 1]) {
        mk.loft(
          [ring(-0.052, 0.02, 0.008), ring(0, 0.056, 0.022), ring(0.052, 0.02, 0.008)].map((r) => ({
            ...r,
            p: [s * 0.072, 0.6 + r.p[1], 0.142],
          })),
          { col: '#ffffff', mat: MAT.skin, n: 10, ink: null, paint: { size: 0.05 } },
        );
        mk.loft(
          [ring(-0.026, 0.008, 0.006), ring(0, 0.026, 0.012), ring(0.026, 0.008, 0.006)].map((r) => ({
            ...r,
            p: [s * 0.064, 0.6 + r.p[1], 0.164],
          })),
          { col: '#17305a', mat: MAT.black, n: 8, ink: null, paint: null },
        );
        mk.loft(
          [
            along(0.02, 0.012, 0.05, 0.02),
            along(0.12, 0.012, 0.075, 0.018),
            along(0.17, 0.008, 0.05, 0.008),
          ].map((r) => ({ ...r, p: [s * 0.09, r.p[1], r.p[2]] })),
          { col: '#f59a2c', mat: MAT.skin, n: 8, ink: null, paint: { size: 0.05 } },
        );
      }
      mk.loft(
        [along(0.14, 0.53, 0.05, 0.028), along(0.2, 0.525, 0.03, 0.018), along(0.24, 0.52, 0.006, 0.005)],
        { col: '#f59a2c', mat: MAT.skin, n: 8, ink: null, paint: { size: 0.05 } },
      );
      for (const s of [-1, 1]) {
        f.push(bone());
        mk.loft(
          [
            ring(-0.24, 0.015, 0.03),
            ring(-0.16, 0.028, 0.065),
            ring(-0.05, 0.026, 0.06),
            ring(0, 0.012, 0.03),
          ],
          { col: '#4aa9de', ...o2, n: 8 },
        );
      }
    }
    this.cat(mk, bone);
    this.birds = Array.from({ length: 6 }, (_, i) => this.bird(mk, bone, i));
    this.hands = [
      [0.62, 0.05],
      [0.88, 0.035],
    ].map(([l, w]) => {
      const b = bone();
      mk.box(-w, -0.12, 0, w * 2, l + 0.12, 0.02, {
        col: '#2b2622',
        mat: MAT.plain,
        cell: 9,
        ink: null,
        sides: 'f',
        wide: 1.4,
        paint: null,
      });
      return b;
    });
    this.t = 0;
    this.walks = 0;
    this.over = 0;
  }
  // black, and only ever where the light isn't
  cat(mk, bone) {
    mk.only = 1;
    const c = { col: '#141216', mat: MAT.hair, n: 12, ink: { gap: 0.03, along: 14, layers: 1 }, paint: null };
    this.kitty = { body: bone() };
    const K = this.kitty;
    mk.loft(
      [
        along(-0.23, 0.01, 0.02, 0.03),
        along(-0.2, 0, 0.062, 0.07),
        along(-0.1, 0, 0.078, 0.092),
        along(0.04, 0, 0.066, 0.08),
        along(0.14, 0.005, 0.072, 0.088),
        along(0.21, 0.02, 0.05, 0.06),
        along(0.24, 0.03, 0.02, 0.03),
      ],
      c,
    );
    K.head = bone();
    mk.loft(
      [
        ring(-0.055, 0.02, 0.03),
        ring(-0.04, 0.05, 0.055),
        ring(0, 0.068, 0.062),
        ring(0.035, 0.056, 0.052),
        ring(0.06, 0.02, 0.02),
      ],
      c,
    );
    for (const s of [-1, 1]) {
      mk.loft(
        [
          ring(0.03, 0.03, 0.014, s * 0.042),
          ring(0.07, 0.017, 0.009, s * 0.05),
          ring(0.112, 0.002, 0.002, s * 0.056),
        ],
        { ...c, n: 7 },
      );
      mk.turned(
        s * 0.028,
        0.004,
        0.057,
        [
          [-0.013, 0.004],
          [0, 0.015, 0.007],
          [0.013, 0.004],
        ],
        { col: '#ffffff', mat: MAT.lit, n: 8, ink: null, paint: null },
      );
      for (let i = 0; i < 2; i++)
        mk.line(
          [s * 0.03, -0.022, 0.062],
          [s * 0.07, -0.02 - i * 0.012, 0.06],
          [s * 0.12, -0.012 - i * 0.022, 0.05],
          Z,
          { wide: 1.2, kind: 1 },
        );
    }
    K.legs = [0, 1, 2, 3].map(() => {
      const b = bone();
      mk.loft(
        [
          ring(-0.205, 0.02, 0.034, 0, 0.016),
          ring(-0.18, 0.02, 0.026, 0, 0.004),
          ring(-0.09, 0.021, 0.025),
          ring(0, 0.034, 0.044),
        ],
        { ...c, n: 8 },
      );
      return b;
    });
    K.tail = [0, 1, 2, 3].map((i) => {
      const b = bone(),
        w = 0.02 - i * 0.003;
      mk.loft([ring(0, w, w), ring(0.115, w * 0.9, w * 0.9)], { ...c, n: 7, ink: null });
      return b;
    });
    mk.only = 0;
    Object.assign(K, {
      at: [-3, 0, 0.55],
      to: [2, 0, 0.55],
      turn: PI / 2,
      gait: 0,
      sit: 0,
      rest: 2,
      look: 0,
      spot: 0,
      seen: 0,
    });
  }
  setCat(x, y, z, turn, { gait = 0, go = 0, sit = 0, look = [0, 0], tail = 0, k = 1 }) {
    const { draw, kitty: K } = this,
      R = M.all(M.at(x, y, z), M.ry(turn), M.size(1.12 * k)),
      s = Math.sin(gait),
      b = M.all(
        R,
        M.at(0, mix(0.245 + 0.008 * Math.abs(s) * go, 0.2, sit), mix(0, -0.02, sit)),
        M.rx(-0.78 * sit),
      );
    draw.bone(K.body, b);
    const h = P3(b, [0, 0.055, 0.255]);
    draw.bone(
      K.head,
      M.all(M.at(...h), M.ry(turn + look[0]), M.rx(look[1]), M.size(1.12 * k), M.at(0, 0.02, 0.02)),
    );
    [
      [-0.045, 0.15],
      [0.045, 0.15],
      [-0.05, -0.14],
      [0.05, -0.14],
    ].forEach(([a, c], i) => {
      const p =
          i < 2
            ? [a, mix(0.205, 0.235, sit), mix(c, c - 0.035, sit)]
            : [a * 1.1, mix(0.205, 0.055, sit), mix(c, -0.06, sit)],
        sw = Math.sin(gait + [0, PI, PI, 0][i]) * 0.55 * go;
      draw.bone(
        K.legs[i],
        M.all(
          R,
          M.at(...p),
          M.rx(i < 2 ? sw : mix(sw, -1.45, sit)),
          i < 2 ? M.size(1, mix(1, 1.13, sit), 1) : M.size(1, mix(1, 0.62, sit), 1),
        ),
      );
    });
    let m = M.all(b, M.at(0, 0.03, -0.215), M.rx(mix(-0.75, -1.7, sit) + tail * 0.2));
    K.tail.forEach((n, i) => {
      draw.bone(n, m);
      m = M.all(
        m,
        M.at(0, 0.11, 0),
        M.rx(mix(0.18 + tail * 0.35, -0.3, sit)),
        M.rz(Math.sin(this.t * 1.7 - i * 0.8) * (0.1 + 0.25 * tail) + sit * 0.55),
      );
    });
  }
  bird(mk, bone, i) {
    const c = ['#7d8794', '#8f8a94', '#6e7884', '#d9d4cc', '#7a7f8c', '#8a8f9c'][i],
      q = { col: c, mat: MAT.cloth, n: 9, ink: { gap: 0.03, layers: 1, along: 6 }, paint: { size: 0.06 } },
      b = { id: [bone()], i };
    mk.loft(
      [
        along(-0.21, 0.035, 0.022, 0.006),
        along(-0.13, 0.02, 0.035, 0.02),
        along(-0.04, 0, 0.06, 0.058),
        along(0.05, 0.01, 0.055, 0.06),
        along(0.11, 0.05, 0.036, 0.04),
        along(0.135, 0.09, 0.03, 0.032),
        along(0.16, 0.1, 0.022, 0.022),
        along(0.185, 0.096, 0.008, 0.008),
        along(0.205, 0.09, 0.002, 0.002),
      ],
      q,
    );
    for (const s of [-1, 1]) {
      mk.line([s * 0.02, -0.05, 0.01], [s * 0.021, -0.08, 0.012], [s * 0.02, -0.105, 0.02], Z, {
        wide: 1.4,
        kind: 1,
      });
      b.id.push(bone());
      mk.poly(
        [
          [0, 0, 0.06],
          [s * 0.14, 0.01, 0.08],
          [s * 0.3, 0, 0.0],
          [s * 0.24, 0, -0.08],
          [s * 0.1, 0, -0.11],
          [0, 0, -0.1],
        ],
        [0, 1, 0],
        { col: c, mat: MAT.cloth },
      );
      for (let k = 0; k < 6; k++)
        mk.line(
          [s * (0.05 + k * 0.035), 0.004, 0.05],
          [s * (0.07 + k * 0.04), 0.004, -0.01],
          [s * (0.06 + k * 0.042), 0.004, -0.09 + k * 0.008],
          Y,
          { wide: 1.2, kind: 1 },
        );
      mk.line([0, 0.003, 0.06], [s * 0.15, 0.012, 0.078], [s * 0.3, 0.003, 0], Y, { wide: 1.8, kind: 1 });
    }
    const r = mk.r;
    Object.assign(b, {
      home: [-1 + i * 0.55 + r() * 0.3, 0, 5.2 + r() * 1.6],
      fly: 0,
      turn: r() * TAU,
      ph: r() * 9,
    });
    return b;
  }
  setBird(b, x, y, z, turn, flap, pitch = 0) {
    const m = M.all(M.at(x, y + 0.115, z), M.ry(turn), M.rx(pitch), M.size(1.15));
    this.draw.bone(b.id[0], m);
    for (const s of [0, 1])
      this.draw.bone(
        b.id[s + 1],
        M.all(
          m,
          M.at((s ? 1 : -1) * 0.035, 0.035, 0),
          M.rz((s ? 1 : -1) * flap),
          flap < -1 ? M.size(0.62, 0.62, 1) : M.one(),
        ),
      );
  }

  tick(dt, u, c) {
    // c: { t, clouds…, patch: where the thrown light lands, or null, lamps }
    this.t += dt;
    const { t, draw, o } = this,
      S = M.size,
      bz = (m, x, y, z) => world(m, [x, y, z]);
    // the man with the bag comes out of the door in the long wall and goes across
    {
      const d = o.door,
        R = (this.way1 =
          this.way1 ||
          route([
            [d, -1.1],
            [d, 0.5],
            [d - 0.3, 1.75],
            [d - 2, 2.15],
            [1, 2.1],
            [-3.0, 2.0],
            [-4.1, 2.35],
            [-3.9, 3.0],
            [-2.6, 3.15],
            [2, 3.1],
            [d - 1.6, 2.9],
            [d - 0.3, 1.9],
            [d, 0.6],
            [d, -1.1],
          ])),
        T = R.len / 0.98 + 7,
        s = Math.min(R.len, (this.still ? 7.4 : (t + 5.5) % T) * 0.98),
        [x, z, turn] = R.at(s);
      this.man.set(
        x,
        0,
        z,
        turn,
        walk(s * 0.72, 0.92, {
          armR: [0.02, 0.06],
          elbR: 0.12,
          head: [-0.02, 0.35 * smooth(-4, 0, x) * smooth(5, 2, x), 0],
        }),
      );
      this.manAt = [x, z];
    }
    {
      const R = (this.way2 =
          this.way2 ||
          route([
            [12.1, -5],
            [12, 0.2],
            [11, 1.9],
            [8.4, 2.2],
            [6.4, 3.9],
            [3, 4.4],
            [-2.4, 4.3],
            [-3.4, 4.8],
            [-2.4, 5.3],
            [3, 5.2],
            [6.6, 4.6],
            [8.7, 2.5],
            [11.2, 2.1],
            [12.1, 0.4],
            [12.1, -5],
          ])),
        T = R.len / 0.8 + 5,
        s = Math.min(R.len, (this.still ? 22 : (t + 20) % T) * 0.8),
        [x, z, turn] = R.at(s);
      this.lady.set(x, 0, z, turn, walk(s * 0.78, 0.74, { armL: [0.55, 0.1], elbL: 1.2 }));
    }
    {
      const E = FRAME.east,
        s = o.seats,
        g = this.guests;
      const w = (i, x, z, a, e) => {
        const p = bz(E, x, 0.02, z);
        g[i].set(p[0], 0, p[2], face(E, a), sit(e));
      };
      const n = Math.sin(t * 0.8) * 0.06,
        sip = smooth(0.8, 1, Math.sin(t * 0.37));
      w(0, s[0][0] - 0.62, s[0][1], PI / 2, {
        head: [0.05 + n, 0, 0],
        armR: [0.85 + sip * 0.35, 0.05],
        elbR: 1.0 + sip * 1.15,
      });
      const b = s[1] || s[0];
      w(1, b[0] + 0.62, b[1], -PI / 2, {
        head: [-0.02 - n, 0.2 * Math.sin(t * 0.3), 0.05],
        elbL: 1.25,
        armL: [0.7, 0.05],
      });
      const wx = o.tall ? 5.2 : 4.5,
        q = Math.sin(t * 0.16),
        mv = clamp(Math.abs(Math.cos(t * 0.16)) * 3 - 0.5),
        p = bz(E, wx + q * 0.7, 0, 1.0);
      this.waiter.set(
        p[0],
        0,
        p[2],
        face(E, mv > 0.3 ? (Math.cos(t * 0.16) > 0 ? 1.4 : -1.4) : 0.1),
        walk(t * 0.55, 0.45 * mv, { armR: [0.35, 0.22], elbR: 1.75, armL: [0, 0.1] }),
      );
    }
    {
      const F = FRAME.stand,
        p = bz(F, 3.82, 0, -0.62);
      this.agent.set(p[0], 0, p[2], face(F), {
        armL: [0.45, 0.1],
        armR: [0.45, 0.1],
        elbL: 1.0,
        elbR: 1.0,
        head: [0.08 + 0.05 * Math.sin(t * 0.7), 0.25 * Math.sin(t * 0.23), 0],
      });
      const r = bz(F, o.tall ? 3.9 : 3.95, 0, 1.35),
        a = face(F, PI + 0.55);
      const rd = this.reader.set(r[0], 0, r[2], a, {
        armL: [0.62, 0.02],
        armR: [0.62, 0.02],
        elbL: 1.15,
        elbR: 1.15,
        foreL: 0.28,
        foreR: 0.28,
        head: [0.28, 0.1 * Math.sin(t * 0.5), 0],
        sway: 0.015 * Math.sin(t * 0.6),
      });
      draw.bone(this.paper, M.all(rd.chest, M.at(0, 0.16, 0.46), M.rx(-0.35), M.ry(PI), S(1.15)));
    }
    {
      const W = FRAME.west,
        m = bz(W, o.tall ? 6.35 : 8.1, 0, o.tall ? 1.3 : 1.75);
      this.maker.set(m[0], 0, m[2], face(W, -0.65), {
        armL: [0.25, 0.5],
        elbL: 1.9,
        foreL: 0.5,
        armR: [0.1, 0.35],
        elbR: 1.5,
        foreR: 0.6,
        head: [0.02, 0.2 * Math.sin(t * 0.4), 0.04 * Math.sin(t * 0.7)],
        sway: 0.02 * Math.sin(t * 0.8),
      });
    }
    {
      const p = (this.childAt = o.tall ? [2.5, 0, 3.75] : [3.6, 0, 6.4]),
        aim = c.beam || [0, 4, 0],
        a = Math.atan2(aim[0] - p[0], aim[2] - p[2]),
        k = this.child.set(...p, a, {
          armL: [1.55, 0.0],
          armR: [1.55, 0.0],
          elbL: 0.75,
          elbR: 0.75,
          foreL: 0.25,
          foreR: 0.25,
          head: [-0.22, 0.1 * Math.sin(t * 0.6), 0.06],
          sway: 0.03 * Math.sin(t * 0.9),
          lean: -0.03,
        });
      draw.bone(this.glass, M.all(k.chest, M.at(0, 0.53, 0.4), M.rx(-0.12), S(1.25)));
      this.mirrorAt = P3(k.chest, [0, 0.56, 0.52]);
    }
    {
      const b = [o.bench - 0.36, 0.0, 1.04];
      this.ghost.set(
        ...b,
        0.22,
        sit({
          hip: 0.49,
          head: [0.28 + 0.03 * Math.sin(t * 0.8), 0.1, 0],
          armL: [0.45, 0.02],
          armR: [0.45, 0.02],
          elbL: 1.3,
          elbR: 1.3,
          foreL: 0.4 + 0.1 * Math.sin(t * 5),
          foreR: 0.4 - 0.1 * Math.sin(t * 5),
        }),
      );
      const [x, z] = o.statue;
      this.stone.set(x, 2.1, z, 0, {
        armR: [0.3, 0.12],
        elbR: 1.6,
        foreR: 0.7,
        armL: [-0.1, 0.2],
        elbL: 0.5,
        legL: [0.12, 0.05],
        legR: [-0.06, 0.06],
        head: [-0.06, 0.3, 0],
        hip: 0.93,
      });
    }
    // the bomb: a spark runs up the fuse, then the rule turns over
    {
      const f = this.fuseT;
      if (f !== undefined) {
        this.fuseT += dt;
        if (this.fuseT > 9.5) this.fuseT = undefined;
      }
      const lit = f !== undefined && f < 1.5,
        k = f === undefined ? 0 : f,
        D = M.all(this.signAt, S(this.signK));
      draw.bone(this.disc, D);
      const sh = lit ? Math.sin(t * 38) * 0.012 * smooth(0.4, 1.5, k) : 0,
        pop =
          f !== undefined && f >= 1.5 ? 1 + 0.22 * Math.exp(-(k - 1.5) * 4) * Math.cos((k - 1.5) * 14) : 1,
        B = M.all(D, M.at(-0.1 + sh, -0.13, 0.3), M.rz(0.04 * Math.sin(t * 1.1)), S(1.02 * pop));
      draw.bone(this.bomb, B);
      const F = this.fuse,
        along = lit ? 1 - smooth(0, 1.5, k) : 1,
        q = along * 3,
        i = Math.min(2, Math.floor(q)),
        e = [0, 1, 2].map((n) => mix(F[i][n], F[i + 1][n], q - i));
      draw.bone(
        this.star,
        M.all(B, M.at(...e), M.rz(lit ? t * 9 : t * 0.35), S(lit ? 1 + 0.18 * Math.sin(t * 21) : 1.08)),
      );
      this.burst =
        f === undefined || f < 1.5
          ? 0
          : 17 * (1 - Math.pow(1 - clamp((k - 1.5) / 1.5), 2.2)) * (1 - smooth(7.2, 9.4, k));
      this.burstAt = P3(B, [0, 0, 0]);
    }
    // the short word now, or the long one if you wait for the light
    {
      this.edge += ((this.wait > 0 ? 1 : 0) - this.edge) * Math.min(1, dt * 1.1);
      this.wait = Math.max(0, this.wait - dt);
      if (this.took > 0) this.took -= dt;
      const n = this.edge > 0.8 ? tiles.length : before.length;
      this.tiles.forEach((b, i) => {
        const x = letterAt(i);
        let y = 1.255,
          spin = 0,
          z = -0.1,
          k = FEW;
        if (this.took > 0 && i < this.tookN) {
          const q = clamp((2.6 - this.took - i * 0.09) / 1.5);
          y += Math.sin(q * PI) * 0.85;
          spin = smooth(0, 1, q) * TAU;
          k = FEW * (1 + 0.12 * Math.sin(q * PI));
        }
        y += 0.012 * Math.sin(t * 2 + i);
        draw.bone(
          b,
          M.all(
            this.cart,
            M.at(x, y, z),
            M.ry(spin),
            M.rz(0.04 * Math.sin(t * 1.3 + i * 2) + (i % 2 ? 0.03 : -0.03)),
            S(k),
          ),
        );
      });
      this.tileN = n;
      const j = this.took > 0 ? Math.abs(Math.sin(t * 7)) * 0.12 : 0,
        wave = this.took > 0 ? 2.2 + Math.sin(t * 16) * 0.4 : 0.25 + 0.1 * Math.sin(t * 1.6),
        F = M.all(
          this.cart,
          M.at(o.tall ? -0.36 : -0.42, j, o.tall ? 0.66 : -0.05),
          M.ry(0.22 + 0.1 * Math.sin(t * 0.5)),
          S(o.tall ? 0.95 : 1.35),
        );
      draw.bone(this.fizz[0], F);
      [-1, 1].forEach((s, i) =>
        draw.bone(this.fizz[i + 1], M.all(F, M.at(s * 0.2, 0.43, 0), M.rz(s * wave))),
      );
    }
    this.tickCat(dt, u, c);
    this.birds.forEach((b) => this.tickBird(b, dt, c));
    {
      const d = new Date(),
        m = this.still ? 8 : d.getMinutes() + d.getSeconds() / 60,
        h = this.still ? 10 : d.getHours() % 12,
        k = o.clock;
      draw.bone(this.hands[0], M.all(M.at(k[0], k[1], k[2] + 0.06), M.rz((-(h + m / 60) / 12) * TAU)));
      draw.bone(this.hands[1], M.all(M.at(k[0], k[1], k[2] + 0.09), M.rz((-m / 60) * TAU)));
    }
  }
  // each part of the square has a place the cat likes. It runs from your light, sits when nothing is happening, and looks at you
  tickCat(dt, u, c) {
    const K = this.kitty,
      o = this.o,
      i = clamp(Math.round(u), 0, 4),
      h = o.name.half;
    const walkWall = [
        [-h * 0.7, 0, 0.55],
        [-1.4, 0, 0.6],
        [1.6, 0, 0.5],
        [h * 0.75, 0, 0.6],
      ],
      W = (p) => world(FRAME.west, p),
      E = (p) => world(FRAME.east, p),
      F = (p) => world(FRAME.stand, p),
      spots = [
        walkWall,
        o.tall
          ? [W([5.0, 0, 0.55]), W([3.4, 0, 0.6])]
          : [W([6.0, 0, 0.75]), W([4.9, 0, 0.6]), W([7.6, 0.12, 0.3])],
        o.tall
          ? [E([4.9, 0, 0.55]), E([3.3, 0, 0.6])]
          : [E([4.4, 0, 0.6]), E([6.9, 0, 0.55]), E([1.2, 0, 0.6])],
        [F([2.4, 0, 0.55]), F([0.7, 0, 0.6]), F([4.9, 0, 0.7])],
        [
          [-2.5, 0, 0.7],
          [2.5, 0, 0.7],
        ],
      ][i];
    if (K.stop !== i) {
      K.stop = i;
      K.at = [...spots[0]];
      K.to = K.at;
      K.rest = 2.5;
      K.spot = 0;
      K.sit = this.still ? 1 : K.sit;
    }
    const d = sub(K.to, K.at),
      l = Math.hypot(d[0], d[2]),
      near = c.patch
        ? Math.hypot(c.patch[0] - K.at[0], c.patch[2] - K.at[2]) + Math.max(0, c.patch[1] - 2)
        : 99;
    if (near < 2.0 && !this.still) K.flee = 1.5;
    K.flee = Math.max(0, (K.flee || 0) - dt);
    if ((K.flee > 0 && l < 0.1) || (l < 0.05 && (K.rest -= dt) < 0 && !this.still)) {
      let b = 0,
        best = -9;
      spots.forEach((p, j) => {
        const q =
          c.patch && K.flee > 0
            ? Math.hypot(c.patch[0] - p[0], c.patch[2] - p[2])
            : (j - K.spot + spots.length) % spots.length === 1
              ? 9
              : 0;
        if (j !== K.spot && q > best) {
          best = q;
          b = j;
        }
      });
      K.spot = b;
      K.to = spots[b];
      K.rest = 5 + 5 * Math.abs(Math.sin(this.t * 7));
    }
    const fast = K.flee > 0 ? 3.4 : 0.62;
    if (l > 0.05) {
      const s = Math.min(l, fast * dt),
        n = [d[0] / l, 0, d[2] / l];
      K.at = [K.at[0] + n[0] * s, mix(K.at[1], K.to[1], 0.1), K.at[2] + n[2] * s];
      K.gait += s * 15;
      const w = Math.atan2(n[0], n[2]);
      K.turn += Math.atan2(Math.sin(w - K.turn), Math.cos(w - K.turn)) * Math.min(1, dt * 7);
      K.sit = Math.max(0, K.sit - dt * 4);
    } else if (K.rest > 0.4) {
      K.sit = Math.min(1, K.sit + dt * 1.4);
      const w = Math.atan2(c.eye[0] - K.at[0], c.eye[2] - K.at[2]) + 0.5;
      K.turn +=
        Math.atan2(Math.sin(w - K.turn), Math.cos(w - K.turn)) * Math.min(1, dt * 2 + (this.still ? 1 : 0));
    } else K.sit = Math.max(0, K.sit - dt * 3);
    K.purr = Math.max(0, (K.purr || 0) - dt);
    if (i === 4 && c.sill) {
      this.setCat(...c.sill, c.sillTurn, {
        sit: 1,
        look: [0.35 * Math.sin(this.t * 0.3), 0],
        tail: 0.4 + K.purr,
        k: c.sillK,
      });
      return;
    }
    const w = Math.atan2(c.eye[0] - K.at[0], c.eye[2] - K.at[2]) - K.turn;
    this.setCat(...K.at, K.turn, {
      gait: K.gait,
      go: l > 0.05 ? 1 : 0,
      sit: smooth(0, 1, K.sit),
      look: [clamp(Math.atan2(Math.sin(w), Math.cos(w)), -1, 1) * smooth(0.3, 1, K.sit), -0.12 * K.sit],
      tail: 0.3 + (K.flee > 0 ? 1 : 0) + K.purr,
    });
  }
  tickBird(b, dt, c) {
    const t = this.t;
    if (
      !b.fly &&
      c.patch &&
      c.patch[1] < 1 &&
      Math.hypot(c.patch[0] - b.home[0], c.patch[2] - b.home[2]) < 1.6 &&
      !this.still
    )
      b.fly = 0.001;
    if (!b.fly && this.manAt && !this.still && Math.sin(t * 0.21 + 2) > 0.995) b.fly = 0.001 + b.i * 0.02;
    if (b.fly) {
      b.fly += dt / 9;
      const q = b.fly,
        a = b.ph + q * TAU * 1.5,
        e = smooth(0, 0.25, q) * smooth(1, 0.75, q),
        x = mix(b.home[0], Math.cos(a) * (6 + b.i * 0.5), e),
        z = mix(b.home[2], 6 + Math.sin(a) * 4.5, e),
        y = e * (4.6 + b.i * 0.35 + Math.sin(a * 2) * 0.7);
      const da = [-Math.sin(a), Math.cos(a) * 0.75];
      this.setBird(
        b,
        x,
        y,
        z,
        Math.atan2(da[0], da[1]),
        Math.sin(t * (17 + b.i)) * 0.85 * (0.4 + 0.6 * smooth(-0.5, 0.6, Math.sin(t * 0.9 + b.i))) + 0.15,
        -0.15,
      );
      if (q >= 1) b.fly = 0;
      return;
    }
    const h = Math.sin(t * 0.9 + b.ph),
      peck = smooth(0.55, 0.8, Math.sin(t * 2.3 + b.ph * 2)) * smooth(0, 0.3, h);
    this.setBird(
      b,
      b.home[0] + 0.25 * Math.sin(t * 0.23 + b.ph),
      0,
      b.home[2] + 0.2 * Math.cos(t * 0.19 + b.ph),
      b.turn + Math.sin(t * 0.4 + b.ph) * 0.7,
      -1.42,
      peck * 0.75,
    );
  }
}
