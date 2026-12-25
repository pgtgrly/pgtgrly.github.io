// What the diggers left lying about, and the younger finds: letter tiles, a penguin and the studio's bomb.
import * as T from '../kit/three.min.js';
import { paint, at, join, ball, can, box, ring, pipe, blob, geo } from '../kit/geo.js';
import { smin, mix, smooth, clamp, fbm, rng, TAU } from '../kit/shape.js';
import { bomb, BRAND } from '../kit/studio.js';
import { solid } from '../kit/letters.js';
import { K, tube } from './bones.js';

const PI = Math.PI;
// a round thing seen from above: f(r, a) gives its height
const disc = (R, f, nr = 44, na = 84) => {
  const P = [],
    I = [];
  for (let i = 0; i <= nr; i++)
    for (let j = 0; j <= na; j++) {
      const r = (i / nr) * R,
        a = (j / na) * TAU,
        q = f(r, a);
      P.push(Math.cos(a) * (q[1] ?? r), Math.sin(a) * (q[1] ?? r), q[0]);
    }
  for (let i = 0; i < nr; i++)
    for (let j = 0; j < na; j++) {
      const a = i * (na + 1) + j,
        b = a + na + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, null, I);
};

export function brush() {
  // the tip is at 0,0 and the handle runs off along +y
  const o = rng(5),
    g = [];
  for (let i = 0; i < 250; i++) {
    const u = o() * 2 - 1,
      x = u * 23,
      z = 3 + o() * 15,
      s = 1.1 + (o() - 0.5) * 0.12,
      e = o() * 9 * (0.4 + u * u);
    g.push(
      paint(
        pipe(
          [
            [x * s + (o() - 0.5) * 3, e, z * 0.25 + 0.6],
            [x * s, 24, z * 0.6 + 5],
            [x * 0.98, 63, z * 0.55 + 17],
          ],
          (t) => 0.55 + t * 0.75,
          4,
          5,
        ),
        ['#5a3a20', '#7a5230', '#8f6a42', '#4a2f1b', '#a98556'][i % 5],
        K.hair,
        0.1,
      ),
    );
  }
  g.push(paint(at(box(53, 24, 17, 4, 3), 0, 71, 23), '#c7a45c', K.steel, 0.6));
  for (const y of [64, 78])
    g.push(paint(at(box(54.6, 2.4, 18.4, 1.1, 2), 0, y, 23), '#a4813f', K.steel, 0.6));
  for (const x of [-16, 0, 16])
    g.push(paint(at(ball(2, 10, 8), x, 71, 31.6, 0, 0, 0, [1, 1, 0.5]), '#7d6230', K.steel, 0.6));
  const w = (t) =>
    mix(25, 9.5, smooth(0, 0.34, t)) + 4.5 * Math.exp(-(((t - 0.74) / 0.17) ** 2)) - 3 * smooth(0.95, 1, t);
  g.push(
    paint(
      tube(
        (t) => [Math.sin(t * 2.2) * 2, 82 + t * 176, 23 + t * 34],
        (t, a) => w(t) * smooth(-0.004, 0.012, t) * smooth(1.004, 0.975, t) * (1 - 0.0 * a),
        60,
        16,
        { flat: 0.5 },
      ),
      '#8c3b22',
      K.wood,
      0.55,
    ),
  );
  g.push(
    paint(
      pipe(
        [
          [2, 250, 60],
          [-8, 262, 58],
          [-14, 284, 48],
          [2, 296, 44],
          [14, 282, 48],
          [9, 264, 57],
          [3, 250, 60],
        ],
        1.6,
        6,
        40,
      ),
      '#e3d3ac',
      K.string,
    ),
  );
  return join(g);
}
export function trowel() {
  const P = [],
    I = [],
    n = 26,
    f = (t) =>
      29 *
      Math.pow(
        Math.sin(PI * Math.min(1, (0.5 * t) / 0.62 + (t > 0.62 ? ((t - 0.62) / 0.38) * 0.5 : 0))),
        0.85,
      ) *
      (t > 0.62 ? mix(1, 0.32, (t - 0.62) / 0.38) : 1);
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= 8; j++) {
      const t = i / n,
        u = j / 4 - 1;
      P.push(u * Math.max(0.6, f(t)), t * 96, 2 + t * 17 + (1 - u * u) * 3.2);
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 8; j++) {
      const a = i * 9 + j,
        b = a + 9;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return join([
    paint(geo(P, null, I), '#a9adb0', K.steel, 0.72),
    paint(
      pipe(
        [
          [0, 90, 20],
          [0, 112, 34],
          [0, 128, 47],
          [0, 142, 49],
        ],
        4.4,
        10,
        20,
      ),
      '#8b8f92',
      K.steel,
      0.7,
    ),
    paint(at(can(8, 8.4, 9, 20), 0, 143, 49, 0), '#b08a45', K.steel, 0.6),
    paint(
      tube(
        (t) => [0, 146 + t * 92, 49 + t * 6],
        (t) =>
          (9.6 + 3.4 * Math.sin(PI * Math.pow(t, 0.8)) + 1.6 * smooth(0.8, 0.95, t)) * smooth(1.004, 0.94, t),
        40,
        18,
      ),
      '#9a6a38',
      K.wood,
      0.5,
    ),
  ]);
}
export const blower = () =>
  join([
    paint(
      tube(
        (t) => [0, t * 62, 5 + t * 24],
        (t) => 3 + 4.4 * t * t,
        20,
        12,
      ),
      '#23211f',
      K.rubber,
      0.4,
    ),
    paint(
      tube(
        (t) => [0, 56 + t * 104, 28 + t * 6],
        (t) =>
          38 * Math.pow(Math.sin(PI * clamp(0.06 + t * 0.9)), 0.62) +
          1.3 * Math.sin(t * 60) * smooth(0.3, 0.1, t),
        56,
        26,
        { flat: 0.92 },
      ),
      '#a8432a',
      K.rubber,
      0.5,
    ),
    paint(
      tube(
        (t) => [0, 157 + t * 10, 34],
        (t) => 8 * smooth(1.004, 0.8, t),
        10,
        14,
      ),
      '#23211f',
      K.rubber,
      0.4,
    ),
  ]);
export function hat() {
  const c = (r) => 54 * smooth(64, 52, r),
    f = (r, a) => {
      const o = 1 - 0.13 * Math.cos(2 * a),
        brim = r > 60,
        k = r * (brim ? 1 + 0.05 * Math.cos(2 * a) : o);
      let z = c(r);
      z -=
        15 *
        Math.exp(-(((Math.sin(a) * r) / 13) ** 2)) *
        smooth(46, 20, Math.abs(Math.cos(a) * r)) *
        smooth(60, 44, r);
      if (r > 58)
        z =
          4 +
          ((r - 58) / 60) ** 2 * 10 * (1.1 + 1.3 * Math.cos(2 * a)) +
          2.4 * Math.sin(a * 3 + 1) * ((r - 58) / 60);
      return [Math.max(z, 1.4), k];
    };
  return join([
    paint(disc(118, f, 64, 96), '#a27445', K.cloth, 0.05),
    paint(
      disc(
        66.5,
        (r, a) => [r < 58 ? -2 : 9 + 5 * smooth(66, 61, r), r * (1 - 0.13 * Math.cos(2 * a) + 0.0)],
        50,
        90,
      ),
      '#3d2413',
      K.rubber,
      0.35,
    ),
  ]);
}
export const bucket = (fill) =>
  join([
    paint(
      disc(
        62,
        (r) => [
          r < 49
            ? -8
            : r < 53
              ? mix(40, 74, (r - 49) / 4)
              : r < 60
                ? 74 + 3 * Math.sin(((r - 53) / 7) * PI)
                : mix(74, 4, (r - 60) / 2),
        ],
        62,
        64,
      ),
      '#8d959a',
      K.steel,
      0.55,
    ),
    paint(
      disc(
        52,
        (r, a) => [
          50 +
            13 * Math.exp(-((r / 26) ** 2)) +
            3 * fbm(Math.cos(a) * r * 0.06, Math.sin(a) * r * 0.06, 1, 3),
        ],
        30,
        50,
      ),
      fill,
      K.plain,
      0,
    ),
    paint(
      pipe(
        [
          [-60, 0, 68],
          [-54, 34, 72],
          [-26, 62, 75],
          [0, 70, 76],
          [26, 62, 75],
          [54, 34, 72],
          [60, 0, 68],
        ],
        2.6,
        8,
        40,
      ),
      '#7b8388',
      K.steel,
      0.6,
    ),
    paint(
      tube(
        (t) => [-13 + t * 26, 69.5 + Math.sin(PI * t) * 1.4, 76],
        (t) => 5.6 * smooth(-0.01, 0.06, t) * smooth(1.01, 0.94, t),
        14,
        12,
      ),
      '#8a5a2e',
      K.wood,
      0.4,
    ),
  ]);
export const scale = (n = 10, w = 26) =>
  join(
    Array.from({ length: n }, (_, i) =>
      paint(
        at(box(w, 17, 6, 1.1, 2), (i - (n - 1) / 2) * w, 0, 4),
        i % 2 ? '#f4ecda' : '#1d1a17',
        K.plain,
        0.5,
      ),
    ),
  );
export const peg = () =>
  join([
    paint(at(box(11, 11, 24, 2, 2), 0, 0, 10, 0.06, 0.05, 0.3), '#b98f56', K.wood, 0.2),
    paint(at(ring(7.6, 1.5, 24, 8), 0, 0, 13), '#eee2c4', K.string),
    paint(at(ring(7.8, 1.4, 24, 8), 0.4, 0.3, 15.4), '#e6d8b6', K.string),
  ]);
export function sieve() {
  const g = [
    paint(
      disc(
        88,
        (r) => [r < 76 ? -8 : 26 + 3 * Math.sin(((r - 76) / 12) * PI) - 24 * smooth(86.5, 88, r)],
        88,
        90,
      ),
      '#b98a50',
      K.wood,
      0.35,
    ),
  ];
  for (let i = -9; i <= 9; i++) {
    const x = i * 8,
      h = Math.sqrt(Math.max(0, 77 * 77 - x * x));
    g.push(
      paint(
        pipe(
          [
            [x, -h, 9],
            [x, 0, 7.6],
            [x, h, 9],
          ],
          0.95,
          5,
          6,
        ),
        '#8f969b',
        K.steel,
        0.5,
      ),
      paint(
        pipe(
          [
            [-h, x, 9],
            [0, x, 7.9],
            [h, x, 9],
          ],
          0.95,
          5,
          6,
        ),
        '#a0a7ab',
        K.steel,
        0.5,
      ),
    );
  }
  return join(g);
}
// a string from a tag to what it belongs to, with some slack
export const cord = (a, b, slack = 0.2, z = 5) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    n = 7,
    o = rng(Math.round(a[0] * 7 + b[1])),
    p = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      s = Math.sin(PI * t) * slack * Math.hypot(x, y) * Math.sin(t * 5 + o() * 0.6);
    p.push([
      a[0] + x * t - (y / Math.hypot(x, y)) * s,
      a[1] + y * t + (x / Math.hypot(x, y)) * s,
      z + Math.sin(PI * t) * 5,
    ]);
  }
  return paint(pipe(p, 1.35, 6, 60), '#efe4c6', K.string);
};
export const loop = (x, y, r, z) => paint(at(ring(r, 1.35, 30, 6), x, y, z), '#efe4c6', K.string);

/* ---- the game ---- */
export const tile = (c, gold) =>
  join([
    paint(box(1, 1, 0.46, 0.16, 4), gold ? '#ffc02e' : '#f6faff', K.plain, 0.62),
    paint(
      at(
        solid([c], { height: 0.56, weight: 0.1, depth: 0.06, bevel: 0.012 }).letters.map((l) => {
          l.g.computeBoundingBox();
          const b = l.g.boundingBox;
          l.g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
          return l.g;
        })[0],
        0,
        0,
        0.23,
      ),
      '#10265a',
      K.plain,
      0.62,
    ),
  ]);
export function fizz() {
  const bl = '#3f97e6',
    body = [
      paint(
        blob(
          (X, Y, Z) =>
            smin(
              Math.hypot(X / 0.62, (Y - 0.82) / 0.8, Z / 0.58) * 0.6 - 0.6,
              Math.hypot(X, Y - 1.72, Z) - 0.46,
              0.3,
            ),
          [-0.9, -0.2, -0.9],
          [0.9, 2.4, 0.9],
          0.07,
        ),
        bl,
        K.plain,
        0.3,
      ),
      paint(at(ball(0.5, 24, 16), 0, 0.78, 0.17, 0, 0, 0, [0.94, 1.3, 0.92]), '#f6fbff', K.plain, 0.2),
      paint(at(ball(0.31, 20, 14), 0, 1.7, 0.2, 0, 0, 0, [1.12, 0.9, 0.95]), '#f6fbff', K.plain, 0.2),
      ...[-1, 1].flatMap((s) => [
        paint(at(ball(0.082, 12, 10), s * 0.16, 1.8, 0.47), '#10151e', K.plain, 0.9),
        paint(at(ball(0.028, 8, 6), s * 0.16 + 0.03, 1.835, 0.55), '#ffffff', K.plain, 0.3),
        paint(at(ball(0.21, 14, 10), s * 0.27, -0.06, 0.3, 0, 0, 0, [1, 0.9, 1.2]), '#ff9f1e', K.plain, 0.3),
      ]),
      paint(at(new T.ConeGeometry(0.13, 0.34, 14), 0, 1.62, 0.62, PI / 2), '#ff9f1e', K.plain, 0.4),
    ];
  return {
    body: join(body),
    wing: paint(at(ball(0.3, 16, 12), 0, -0.42, 0, 0, 0, 0, [0.36, 1.45, 0.5]), bl, K.plain, 0.3),
  };
}

/* ---- the studio ---- */
export function studio() {
  const b = bomb(),
    star = b.star;
  star.translate(-b.end.x, -b.end.y, 0);
  return {
    end: b.end,
    body: join([
      paint(b.body, '#17181b', K.rust, 0.6),
      paint(b.cap, '#1d1e22', K.rust, 0.5),
      paint(b.fuse, '#3a2c20', K.string),
      paint(b.crack, BRAND.ivory, K.plain, 0.3),
    ]),
    star: paint(star, BRAND.ivory, K.enamel, 0.4, 0.18),
    badge: join([
      paint(at(can(1.52, 1.52, 0.12, 80), 0, 0, 0, PI / 2), BRAND.orange, K.enamel, 0.7),
      paint(at(ring(1.62, 0.13, 84, 12), 0, 0, 0.03), BRAND.ivory, K.enamel, 0.7),
    ]),
  };
}

/* ---- amber, and who got stuck in it ---- */
export function amber(s) {
  const f = (x, y, z) => {
    const b = Math.hypot(x / 1.02, y / 0.84, z / 0.5) * 0.5 - 0.5;
    return (
      smin(b, Math.hypot((x - 0.5) / 0.5, (y - 0.52) / 0.42, z / 0.34) * 0.34 - 0.34, 0.25) +
      fbm(x * 1.7, y * 1.7, z * 1.7 + 4, 3) * 0.12
    );
  };
  const drop = paint(
      blob((x, y, z) => f(x, y, z), [-1.3, -1.2, -0.7], [1.4, 1.3, 0.75], 0.055),
      '#e08a1c',
      K.amber,
      0.95,
      0.0,
    ),
    bug = [],
    dark = '#3a1804',
    e = (x, y, a, b, r = 0) => bug.push(at(ball(1, 14, 10), x, y, 0.52, 0, 0, r, [a, b, 0.05]));
  e(0, -0.2, 0.1, 0.17);
  e(0, 0.03, 0.065, 0.09);
  e(0, 0.19, 0.088, 0.085);
  for (const q of [-1, 1]) {
    for (const [y, a, c] of [
      [0.07, 0.5, 0.32],
      [0.02, 0.02, 0.4],
      [-0.03, -0.55, 0.44],
    ])
      bug.push(
        pipe(
          [
            [q * 0.04, y, 0.52],
            [q * (0.04 + c * 0.45), y + a * 0.22 + 0.05, 0.54],
            [q * (0.06 + c * 0.8), y + a * 0.62, 0.53],
          ],
          (t) => 0.017 * (1.2 - t * 0.8),
          5,
          8,
        ),
      );
    bug.push(
      pipe(
        [
          [q * 0.04, 0.25, 0.52],
          [q * 0.12, 0.37, 0.54],
          [q * 0.22, 0.4, 0.53],
        ],
        0.009,
        5,
        8,
      ),
    );
  }
  const g = at(join([drop]), 0, 0, 0, 0, 0, 0, s);
  return { drop: g, bug: at(paint(join(bug), dark, K.amber, 0.95), 0, 0, 0, 0, 0, 0, s) };
}
// a scarab, and the ball it is so proud of
export function scarab(s) {
  const k = '#15161c',
    g = [
      at(ball(1, 26, 16), 0, -0.18, 0.42, 0, 0, 0, [0.72, 0.98, 0.5]),
      at(ball(1, 22, 12), 0, 0.72, 0.4, 0, 0, 0, [0.62, 0.4, 0.42]),
      at(ball(1, 18, 10), 0, 1.12, 0.34, 0, 0, 0, [0.42, 0.26, 0.28]),
      at(box(0.024, 1.5, 0.1, 0.01, 2), 0, -0.3, 0.9),
    ];
  for (const q of [-1, 1])
    for (let i = 0; i < 6; i++) g.push(at(ball(0.07, 8, 6), q * (0.08 + i * 0.06), 1.34 - i * 0.035, 0.3));
  const leg = [0, 1, 2].map((i) =>
    join([
      pipe(
        [
          [0.4, 0, 0.36],
          [0.95, 0.1 - i * 0.16, 0.52],
          [1.28, 0.2 - i * 0.42, 0.06],
        ],
        (t) => 0.1 - t * 0.045,
        6,
        10,
      ),
      pipe(
        [
          [1.26, 0.2 - i * 0.42, 0.06],
          [1.46, 0.32 - i * 0.56, 0.02],
        ],
        0.03,
        4,
        4,
      ),
    ]),
  );
  return {
    body: at(paint(join(g), k, K.shell, 0.8), 0, 0, 0, 0, 0, 0, s),
    legs: leg.map((l) => at(paint(l, k, K.rubber, 0.7), 0, 0, 0, 0, 0, 0, s)),
    ball: paint(at(ball(1, 26, 18), 0, 0, 0, 0, 0, 0, s * 1.15), '#6d4a2b', K.carbon, 0.05),
  };
}
// small surprises under the packed earth
export const gem = (s) => {
  const g = new T.OctahedronGeometry(s, 0);
  g.scale(1.1, 0.95, 0.55);
  return paint(T.toCreasedNormals(g, 0.1), '#c4122f', K.plain, 1, 0.12);
};
export const coin = (s) =>
  join([
    paint(at(can(s, s, 2.4, 40), 0, 0, 0, PI / 2), '#b88a3a', K.steel, 0.8),
    paint(at(ring(s * 0.86, 1, 40, 8), 0, 0, 1.4), '#c79c4c', K.steel, 0.8),
    ...[0, 1, 2].map((i) =>
      paint(at(box(s * 0.22, s * 1.05, 1.6, 0.5, 1), 0, 0, 1.3, 0, 0, (i * PI) / 3), '#c79c4c', K.steel, 0.8),
    ),
  ]);
export const toyAuto = (s) => {
  const y = '#e6b422',
    g = '#2f7a3a',
    k = '#2a2724';
  return at(
    join([
      paint(at(box(1.1, 1.35, 0.7, 0.22, 3), 0, 0, 0.1), g, K.enamel, 0.5),
      paint(at(box(1.0, 0.95, 0.3, 0.14, 3), 0, -0.12, 0.5), y, K.enamel, 0.5),
      paint(at(ball(0.38, 18, 12), 0, 0.66, 0.1, 0, 0, 0, [1, 0.8, 0.8]), g, K.enamel, 0.5),
      paint(at(ball(0.1, 10, 8), 0, 0.92, 0.32), '#fff0c0', K.plain, 0.8),
      ...[-1, 1].map((q) =>
        paint(at(can(0.22, 0.22, 0.16, 18), q * 0.58, -0.46, -0.12, 0, 0, PI / 2), k, K.rubber, 0.2),
      ),
    ]),
    0,
    0,
    0,
    0,
    0,
    0,
    s,
  );
};
