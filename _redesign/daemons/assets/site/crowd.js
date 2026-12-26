/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The rest of them: the zombie process, the orphan, the leak, the race, and the one who let everybody out. */
import { LT } from './pal.js';
import { Clay, turn } from './clay.js';
const { sin, cos, PI, abs, max } = Math;
const flesh = { ramp: 'moss', k: 0.92, t: 0.02, bump: [0.4, 0.9], blot: [0.15, 0.3] },
  tooth = { ramp: 'bone', k: 1.15, t: 0.1, shine: 0.3 },
  maw = { ramp: 'rose', k: 0.5 },
  ink = { lit: LT.black },
  red = { lit: LT.red },
  amber = { lit: LT.amber },
  cream = { lit: LT.cream },
  lime = { lit: LT.lime },
  cyan = { lit: LT.cyan },
  steel = { ramp: 'steel', k: 0.82, shine: 0.6, tight: 14 },
  brass = { ramp: 'gold', k: 0.95, shine: 0.7, tight: 12 };
// punched paper tape: cream, with rows of holes that follow the winding
const tape = { ramp: 'bone', k: 1.16, t: 0.07, holes: true };
/* it finished long ago. Nobody collected it, so it keeps walking, and the tape it came on is coming undone */
export function zombie({ step = 0, reach = 1, gape = 0.5, hurt = 0 } = {}) {
  const c = new Clay(),
    w = sin(step * PI * 2),
    v = cos(step * PI * 2),
    z = (q) => q - abs(v) * 1.2,
    tilt = 3 + hurt * -5;
  for (const s of [-1, 1]) {
    const k = s * w * 5,
      up = max(0, s * v) * 2.5;
    c.limbs(
      [
        [s * 5, 0, z(28)],
        [s * 6.4, 2 + k * 0.5, 15 + up],
        [s * 6.4, -1 + k, 5 + up],
      ],
      [5.4, 4.4, 3.8],
      s < 0 ? tape : flesh,
      2,
    ).egg([s * 6.6, 2.5 + k, 2.8 + up], [4, 6.6, 2.8], s < 0 ? flesh : tape, 1);
  }
  c.limb([0, 0, z(28)], [0, tilt, z(48)], 8.6, 10, tape, 3).egg([0, tilt, z(50)], [13, 7.6, 6], tape, 3);
  for (const s of [-1, 1]) {
    const q = reach,
      a = [s * 13, tilt, z(50)],
      e = [s * 14.5, tilt + 9 * q + 2, z(44 + s * 2)],
      h = [s * (13 - q * 2), tilt + 20 * q + 1, z(45 + s * 4 + w * 2 - (1 - q) * 14)];
    c.limbs([a, e, h], [5, 3.9, 3.4], s < 0 ? flesh : tape, 2).egg(h, [3.7, 4.2, 3.4], flesh, 1);
    for (const j of [-1, 0, 1])
      c.limb([h[0] + j * 2.2, h[1] + 2, h[2]], [h[0] + j * 2.8, h[1] + 7, h[2] - 3], 1.5, 0.8, flesh, 0.6);
  }
  const y = tilt + 3,
    h = z(63);
  c.egg([1.2, y, h], [9.4, 9, 10.4], flesh, 4).cut('egg', [1, y + 8, h - 4.4], [5, 4, 1.4 + gape * 3], maw);
  for (let i = -1; i <= 1; i++)
    c.limb(
      [1 + i * 2.8, y + 7.4, h - 2.8 + gape * 2],
      [1 + i * 2.8, y + 7.6, h - 5.6 + gape * 2],
      1,
      0.6,
      tooth,
    );
  c.cut('egg', [-3.2, y + 8.4, h + 2.4], [3, 3.2, 2.8], ink).cut(
    'egg',
    [5, y + 8.2, h + 2.8],
    [2.8, 3.2, 3.2],
    ink,
  );
  c.egg([-3.2, y + 6.8, h + 2.4], 1.5, lime).egg([5, y + 6.6, h + 2.6], hurt ? 2.6 : 1.9, lime);
  c.ring([1.2, y, h + 7], 7.6, 2.3, tape, turn(0.2, PI / 2 - 0.3, 0.3)).ring(
    [1.2, y - 0.4, h + 3.8],
    8.8,
    1.7,
    tape,
    turn(-0.2, PI / 2 + 0.24, 0),
  );
  c.limbs(
    [
      [-9, -5, z(40)],
      [-13, -12, z(33)],
      [-9, -17, z(22)],
      [-15, -22, z(10)],
      [-11, -28, 2],
    ],
    [1.7, 1.6, 1.6, 1.6, 1.5],
    tape,
    0,
  );
  return c;
}
/* the job that started it is gone. It has a suitcase and the end of a cable */
const pale = { ramp: 'violet', k: 1.15, t: 0.16, shine: 0.2, bump: [0.5, 0.3] };
export function orphan({ step = 0, sad = 1, look = 0 } = {}) {
  const c = new Clay(),
    w = sin(step * PI * 2),
    b = abs(w) * 1.6;
  for (const s of [-1, 1])
    c.limb(
      [s * 4.4, 0, 9 + b],
      [s * 4.8, s * w * 3.6, 2.6 + max(0, s * cos(step * PI * 2)) * 2],
      3.2,
      3,
      pale,
      2,
    );
  c.egg([0, 0, 18 + b], [12, 10.4, 12], pale, 4)
    .egg([0, 0, 28 + b], [8, 7.4, 6], pale, 5)
    .limbs(
      [
        [0, -1, 33 + b],
        [1, -3, 38 + b],
        [4, -4, 40 + b],
      ],
      [2, 1.2, 1.4],
      pale,
      2,
    );
  for (const s of [-1, 1]) {
    const X = s * 4.9;
    c.egg([X, 8.6, 22 + b], [4, 3.2, 4.8], cream)
      .egg([X + look, 11.2, 21 + b], [2.1, 1.4, 3], ink)
      .egg([X + look - 0.8, 12.2, 22.8 + b], 0.9, cream);
    c.limb(
      [X - s * 3, 10, 27.6 + b + sad * 1.8],
      [X + s * 3.4, 9, 27.6 + b - sad * 1.2],
      1,
      1,
      { ramp: 'violet', k: 0.5 },
      0,
    );
  }
  c.limb([-2.4, 10.6, 13.4 + b - sad], [0, 11, 14.2 + b], 0.8, 0.8, ink).limb(
    [0, 11, 14.2 + b],
    [2.4, 10.6, 13.4 + b - sad],
    0.8,
    0.8,
    ink,
  );
  c.limb([11, 0, 16 + b], [16, 2, 11 + b], 2.8, 2.4, pale, 2)
    .box([18, 2, 5.4 + b * 0.6], [2.6, 7, 4.8], 1, { ramp: 'brick', k: 1 })
    .ring([18, 2, 10 + b * 0.6], 2, 0.7, brass, turn(PI / 2, 0, 0))
    .box([18, 2, 5.4 + b * 0.6], [2.9, 1, 5], 0.3, brass);
  c.limb([-11, 0, 16 + b], [-14, 5, 12 + b], 2.8, 2.4, pale, 2)
    .limbs(
      [
        [-14, 5, 12 + b],
        [-17, -2, 4],
        [-15, -12, 1.6],
        [-20, -20, 1.6],
      ],
      [1.2, 1.1, 1.1, 1.1],
      steel,
      0.5,
    )
    .limb([-20, -20, 1.6], [-21, -23, 1.6], 0.7, 0.5, brass);
  return c;
}
/* a leak. It only grows. A joint of pipe is still stuck in the top of it */
const goo = { ramp: 'toxic', k: 1.05, t: 0.12, shine: 0.8, tight: 10, blot: [0.2, 0.34] };
export function leak({ step = 0, big = 1, gape = 0.6 } = {}) {
  const c = new Clay(),
    q = sin(step * PI * 2) * 0.07,
    s = big,
    u = 1 + q,
    v = 1 - q;
  c.egg([0, 0, 7 * s], [23 * s * v, 20 * s * v, 9 * s], goo, 6).egg(
    [0, 0, 21 * s * u],
    [16 * s * v, 14.6 * s * v, 19 * s * u],
    goo,
    9,
  );
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.4,
      r = (21 + (i % 3) * 5) * s;
    c.egg([sin(a) * r, cos(a) * r, 2.6 * s], [(5 + (i % 3) * 1.6) * s, 5 * s, 3 * s], goo, 5);
  }
  const h = 25 * s * u,
    y = 12.6 * s;
  c.cut('egg', [0, y + 4 * s, h - 7 * s], [9.6 * s, 8 * s, (2 + gape * 6) * s], { ramp: 'toxic', k: 0.2 });
  for (let i = -2; i <= 2; i++)
    c.limb(
      [i * 3.4 * s, y + (1.4 - abs(i) * 0.9) * s, h - (3.4 - gape * 3) * s],
      [i * 3.3 * s, y + (1.8 - abs(i) * 0.9) * s, h - (8 - gape * 1.4) * s],
      1.5 * s,
      0.7 * s,
      goo,
      1,
    );
  for (const [X, Z, r] of [
    [-6.6, 6, 4.4],
    [5.8, 7.4, 5.6],
    [-0.6, 13.4, 3],
  ])
    c.egg([X * s, y - 1.6 * s, h + Z * s], r * s, amber).egg(
      [X * s, y + (r - 1.4) * s, h + Z * s],
      [1.2 * s, 1.4 * s, r * 0.56 * s],
      ink,
    );
  c.limb([2 * s, -3 * s, 38 * s * u], [4 * s, -4 * s, 49 * s * u], 4.6, 4.6, steel, 1)
    .limb([3 * s, -3.6 * s, 45 * s * u], [3.5 * s, -3.8 * s, 48 * s * u], 6.6, 6.6, brass, 0.5)
    .cut('egg', [4.2 * s, -4.2 * s, 51 * s * u + 2], [3, 3, 5], ink);
  c.egg([10 * s, 10 * s, (30 - (step % 1) * 24) * s], [1.8, 1.8, 2.8], goo);
  return c;
}
/* a race: two of them, always in the same doorway at the same time. n 0 or 1 */
export function racer({ step = 0, n = 0, trip = 0 } = {}) {
  const S = { ramp: n ? 'gold' : 'brick', k: 1.02, t: 0.03, shine: 0.5, tight: 14 },
    c = new Clay(),
    w = step * PI * 2,
    L = 5 + trip * 7,
    z = (q) => q + abs(sin(w)) * 3 - trip * 12;
  for (const s of [-1, 1]) {
    const p = w + (s > 0 ? PI : 0),
      k = sin(p),
      up = max(0, cos(p));
    c.limbs(
      [
        [s * 4, 0, z(26)],
        [s * 4.4, 5 + k * 8, z(16) + up * 4],
        [s * 4.4, k * 14 - 3, 5 + up * 9],
      ],
      [4, 3, 2.4],
      S,
      1,
    ).egg([s * 4.6, k * 14, 3 + up * 9], [3, 6, 2.6], steel, 0.5);
  }
  c.limb([0, 0, z(26)], [0, L, z(42)], 5.4, 7, S, 3).box(
    [0, L + 5.4, z(39)],
    [5, 1.4, 5],
    0.8,
    tooth,
    turn(0, -0.3, 0),
  );
  if (n)
    c.limb([-2, L + 7, z(41)], [2, L + 7, z(41)], 0.8, 0.8, ink)
      .limb([2, L + 7, z(41)], [-2, L + 7.6, z(36)], 0.8, 0.8, ink)
      .limb([-2, L + 7.6, z(36)], [2, L + 7.6, z(36)], 0.8, 0.8, ink);
  else c.limb([0, L + 7, z(41.6)], [0, L + 7.6, z(35.6)], 0.9, 0.9, ink);
  for (const s of [-1, 1]) {
    const k = sin(w + (s > 0 ? 0 : PI));
    c.limbs(
      [
        [s * 7, L, z(45)],
        [s * 11, L - 4 + k * 3, z(37)],
        [s * 9, L + 5 + k * 9, z(37 + k * 5)],
      ],
      [3.2, 2.6, 2.4],
      S,
      1,
    ).egg([s * 9, L + 5 + k * 9, z(37 + k * 5)], 3.2, steel, 0.5);
  }
  const h = z(56),
    y = L + 4;
  c.egg([0, y - 1, h], [7.4, 10.6, 8], S, 3)
    .limb([0, y - 8, h + 5], [0, y - 18, h + 10], 3, 0.6, S, 2)
    .cut('box', [0, y + 8, h - 4], [5, 4, 1.4], 0.6, maw);
  for (let i = -2; i <= 2; i++) c.limb([i * 2, y + 8.4, h - 2.6], [i * 2, y + 8.6, h - 4.6], 0.9, 0.4, tooth);
  c.box([0, y + 7.6, h + 2], [7, 2.6, 2.6], 1, steel).box(
    [0, y + 9.6, h + 2],
    [5.8, 1, 1.5],
    0.4,
    n ? red : cyan,
  );
  return c;
}
/* the damaged cron job: an iron bomb as big as a van with a crack for a face. It walks on its hands, which are enormous. crack 0..1 as it goes; clap 0..1 brings them together */
const shell = { ramp: 'steel', k: 0.62, shine: 0.9, tight: 9, bump: [0.12, 0.35], blot: [0.06, 0.2] },
  cast = { ramp: 'steel', k: 0.74, t: 0, shine: 0.4, tight: 12, bump: [0.22, 0.34], blot: [0.08, 0.14] },
  joint = { ramp: 'fire', k: 0.9, shine: 0.5 },
  glow = { lit: LT.orange },
  hot = { lit: LT.cream };
export function boss({ step = 0, gape = 0.5, crack = 0, look = 0, fuse = 1, clap = 0, lift = 0 } = {}) {
  const c = new Clay(),
    w = step * PI * 2,
    B = 46 + abs(sin(w)) * 9 * (1 - clap) + clap * 6 + lift,
    r = 34; // it lollops: both hands down, a heave, and over
  for (const s of [-1, 1]) {
    const p = w + (s > 0 ? PI * 0.22 : 0),
      k = sin(p) * 17 * (1 - clap),
      up = max(0, cos(p)) * 13 * (1 - clap) + clap * 38,
      H = [s * (56 - clap * 41), 10 + k + clap * 40, 11 + up],
      S = [s * 31, 2, B + 4],
      E = [s * (57 - clap * 6), 2 + k * 0.4 + clap * 12, B + 11 + up * 0.25];
    c.egg(S, [8, 10, 10], joint, 1)
      .limbs([S, E, [H[0], H[1] - 4, H[2] + 9]], [7, 7.4, 8.6], cast, 2)
      .ring([H[0], H[1] - 3, H[2] + 9], 8, 2.6, joint, turn(0, PI / 2 - clap * 0.9, 0));
    if (clap > 0.5) {
      c.egg(H, [7, 13, 15], cast, 4);
      for (let i = 0; i < 4; i++) {
        const Z = H[2] + 13 - i * 7;
        c.limbs(
          [
            [H[0], H[1] + 8, Z],
            [H[0] - s * 1, H[1] + 19, Z + 1.5],
            [H[0] - s * 1, H[1] + 27, Z + 1],
          ],
          [5, 4.6, 4],
          cast,
          1.5,
        );
      }
      c.limbs(
        [
          [H[0], H[1] - 2, H[2] + 14],
          [H[0] - s * 1, H[1] + 6, H[2] + 24],
        ],
        [5, 4.4],
        cast,
        2,
      );
    } else {
      c.egg(H, [17, 14, 10.5], cast, 5);
      for (let i = 0; i < 4; i++) {
        const X = H[0] + (i - 1.5) * 8.4,
          f = i === 0 || i === 3 ? -3 : 0;
        c.limbs(
          [
            [X, H[1] + 9, H[2] + 1],
            [X * 1.01, H[1] + 20 + f, H[2] + 1 - up * 0.1],
            [X * 1.02, H[1] + 28 + f, H[2] - 6],
          ],
          [5.6, 5.2, 4.6],
          cast,
          1.6,
        ).egg([X, H[1] + 10, H[2] + 5], [4.4, 4, 3], joint, 0.5);
      }
      c.limbs(
        [
          [H[0] - s * 13, H[1] + 2, H[2]],
          [H[0] - s * 21, H[1] + 11, H[2] - 3],
          [H[0] - s * 19, H[1] + 19, H[2] - 6],
        ],
        [5.8, 5.2, 4.6],
        cast,
        1.6,
      );
    }
  }
  c.egg([0, 0, B], r, shell);
  c.limb([0, -2, B + 31], [0, -3, B + 40], 11, 10, shell, 3)
    .limb([0, -3, B + 40], [0, -3, B + 42], 11.4, 11.4, joint, 0)
    .limbs(
      [
        [0, -3, B + 42],
        [3, -4, B + 50],
        [11, -3, B + 55],
        [16, 0, B + 63],
      ],
      [2.6, 2.2, 2.2, 2],
      { ramp: 'bone', k: 1 },
      1,
    );
  if (fuse) {
    const q = [16, 0, B + 64];
    c.egg(q, 3, hot);
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + w;
      c.limb(
        [q[0] + cos(a) * 3, q[1], q[2] + sin(a) * 3],
        [q[0] + cos(a) * 8, q[1], q[2] + sin(a) * 8],
        1.3,
        0.5,
        glow,
      );
    }
  }
  const at = (X, Z, d = 0) => {
    const y = Math.sqrt(max(0, r * r - X * X - Z * Z));
    return [X * (1 + d / r), y * (1 + d / r), B + Z * (1 + d / r)];
  }; // on the skin
  const g = 2 + gape * 8;
  for (let i = -3; i <= 3; i++) {
    const e = at(i * 5.6, -9 - abs(i) * -1.4, 0);
    c.cut('egg', e, [4.6, 9, g * (1 - abs(i) * 0.11)], glow);
  }
  for (let i = -3; i <= 3; i++) {
    const X = i * 5.6 + 1.4,
      m = -9 + abs(i) * 1.4;
    c.limb(at(X, m + g * 0.98 + 1, 0), at(X - 1.4, m + g * 0.2, 0.6), 2.8, 0.5, shell, 0).limb(
      at(X - 2.8, m - g * 0.98 - 1, 0),
      at(X - 1.4, m - g * 0.1, 0.6),
      2.8,
      0.5,
      shell,
      0,
    );
  }
  for (const s of [-1, 1]) {
    const e = at(s * 13, 12);
    c.cut('egg', e, [7.4, 6, 5], glow)
      .egg(at(s * 13, 12, -5), 5.4, hot)
      .egg(at(s * 13 + look * 2, 11.6, 0.4), [1.9, 2, 3.4], ink)
      .limb(at(s * 4.6, 13, 1.6), at(s * 22, 21, 1), 3, 3.4, shell, 1);
  }
  const K = [
    [2, 33],
    [-1, 27],
    [3, 22],
    [0, 17],
    [2, 11],
    [-1, 5],
  ];
  for (let i = 0; i + 1 < K.length; i++)
    c.limb(at(...K[i], 0.2), at(...K[i + 1], 0.2), 0.8 + crack, 0.7 + crack, crack > 0.4 ? hot : glow);
  if (crack)
    for (const Q of [
      [
        [3, 22],
        [10, 25],
        [15, 23],
        [22, 25],
      ],
      [
        [0, 17],
        [-7, 24],
        [-14, 26],
      ],
      [
        [-1, 5],
        [9, 3],
        [20, 4],
        [28, 0],
      ],
    ])
      for (let i = 0; i + 1 < Q.length; i++)
        c.limb(at(...Q[i], 0.2), at(...Q[i + 1], 0.2), 0.5 + crack, 0.4 + crack, glow);
  return c;
}
