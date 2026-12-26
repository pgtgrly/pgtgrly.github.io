/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Who lives down here. Cron daemons, each named after something that really goes wrong in a machine, and Fetch, who goes ahead of you.
   Every function takes a pose and gives back a figure of clay; clay.js photographs it. */
import { LT } from './pal.js';
import { Clay, turn } from './clay.js';
const { sin, cos, PI, max } = Math;
const M = {
  eye: { lit: LT.amber },
  hot: { lit: LT.red },
  pupil: { lit: LT.black },
  white: { lit: LT.cream },
  tooth: { ramp: 'bone', k: 1.15, t: 0.1, shine: 0.3 },
  claw: { ramp: 'bone', k: 1, shine: 0.4 },
  maw: { ramp: 'rose', k: 0.62 },
  gold: { ramp: 'gold', k: 1.05, shine: 0.7, tight: 14 },
  wire: { ramp: 'steel', k: 0.8, shine: 0.5 },
  blue: {
    ramp: 'cobalt',
    k: 1.02,
    t: 0.03,
    shine: 0.14,
    tight: 10,
    max: 14,
    bump: [0.42, 0.95],
    blot: [0.16, 0.22],
  },
  belly: { ramp: 'ice', k: 0.98, shine: 0.1, bump: [0.6, 0.3] },
  iron: { ramp: 'rust', k: 0.86, t: -0.06, shine: 0.42, tight: 12, bump: [0.36, 1], blot: [0.14, 0.3] },
  dark: { ramp: 'steel', k: 0.72, shine: 0.6, tight: 16, bump: [0.6, 0.25] },
  bronze: { ramp: 'fire', k: 0.8, shine: 0.5 },
};
/* the fork: a cobalt thing with a head like a tuning fork, an eye on each prong and a plug for a tail. Hit it and there are two */
export function fork({ step = 0, reach = 0, gape = 0.5, hurt = 0, look = 0, hang = 0 } = {}) {
  const c = new Clay(),
    w = sin(step * PI * 2),
    v = cos(step * PI * 2),
    B = M.blue,
    lean = hurt * -4,
    bob = Math.abs(v) * 1.4,
    z = (q) => q - bob;
  c.both((s) => {
    const k = s * w,
      f = s * v,
      hip = [s * 7.5, 0, z(30)],
      knee = [s * 11, 7 + k * 6, 19 + max(0, f) * 3],
      heel = [s * 10, -4 + k * 9, 9 + max(0, f) * 5],
      toe = [s * 11, 5 + k * 11, 3 + max(0, f) * 5];
    c.limbs([hip, knee, heel, toe], [7.4, 4.8, 3, 3.2], B, 4);
    for (const a of [-3.4, 0, 3.4])
      c.limb(
        [toe[0] + a * 0.7, toe[1], toe[2] - 0.6],
        [toe[0] + a * 1.3, toe[1] + 5.5, toe[2] - 1.9],
        2,
        0.7,
        M.claw,
        0.6,
      );
  });
  c.egg([0, -1, z(35)], [11.5, 9, 11], B, 5)
    .egg([0, 1 + lean, z(47)], [14.5, 9.6, 11], B, 7)
    .egg([0, 5.8 + lean, z(39)], [8, 5, 10.5], M.belly, 3);
  for (let i = 0; i < 4; i++)
    c.limb(
      [-5, 10.4 - Math.abs(i - 1.4) * 0.7 + lean, z(33 + i * 4)],
      [5, 10.4 - Math.abs(i - 1.4) * 0.7 + lean, z(33 + i * 4)],
      0.8,
      0.8,
      M.belly,
      1.2,
    );
  // arms: one always swinging, both up when it means it
  if (hang)
    c.both((s) => {
      const sh = [s * 14, 1, z(51)],
        el = [s * 23, 9, z(47)],
        ha = [s * 18, 17, z(40)];
      c.egg(sh, [6, 6, 6.5], B, 4).limbs([sh, el, ha], [4.6, 3.7, 4], B, 2);
      c.at = c.p.length;
      for (const a of [-1.5, -0.5, 0.5, 1.5]) {
        const q = [ha[0] + a * 3, ha[1] + 1, ha[2] + 1];
        c.limbs(
          [q, [q[0] + a, q[1] + 5, q[2] - 1], [q[0] + a, q[1] + 6, q[2] - 8]],
          [2.4, 2.1, 1.9],
          B,
          1,
        ).limb([q[0] + a, q[1] + 6, q[2] - 8], [q[0] + a, q[1] + 6, q[2] - 13], 1.6, 0.6, M.claw, 0.5);
      }
      for (const g of c.p.slice(c.at)) g.hold = true;
    });
  else
    c.both((s) => {
      const k = -s * w * (1 - reach),
        sh = [s * 14, 1 + lean, z(51)],
        el = [s * (21 - reach * 2), 1 + k * 5 + reach * 5, z(40 + reach * 15)],
        ha = [s * (20 - reach * 5), 10 + k * 8 + reach * 9, z(32 + reach * 33)];
      c.egg(sh, [6, 6, 6.5], B, 4).limbs([sh, el, ha], [4.6, 3.5, 3.9], B, 2);
      for (const a of [-1, 0, 1]) {
        const q = [ha[0] + a * 2.6, ha[1] + 2.5, ha[2] - 2 + reach * 4];
        c.limb(
          q,
          [q[0] + a * 1.6, q[1] + 5.5, q[2] - 4 + reach * 9 * (1 - Math.abs(a) * 0.2)],
          1.7,
          0.6,
          M.claw,
          0.8,
        );
      }
    });
  // the head: a wide jaw, and two prongs going up from it
  const y = 4 + lean,
    h = z(61);
  c.egg([0, y, h], [12, 9.4, 8.6], B, 5);
  c.both((s) => {
    c.limbs(
      [
        [s * 6.5, y, h + 4],
        [s * 12.4, y - 2, h + 14],
        [s * 11, y - 1 + hurt * -3, h + 25],
      ],
      [6.4, 5, 5.6],
      B,
      5,
    );
    const e = [s * 11, y + 3.6, h + 25];
    c.egg(e, 5.4, hurt > 0.5 ? M.hot : M.eye).egg(
      [e[0] + look * 1.8 - s * 0.8, e[1] + 4.7, e[2] - 0.4],
      [1.5, 1.6, 3.3],
      M.pupil,
    );
    c.limb(
      [e[0] - s * 5.4, e[1] + 1.4, e[2] + 3.4 + hurt * 2],
      [e[0] + s * 5, e[1] + 0.8, e[2] + 5.2],
      2.1,
      2.3,
      B,
      1.2,
    );
  });
  const o = 1.6 + gape * 3.4;
  c.cut('egg', [0, y + 9, h - 1.4], [8.8, 6.4, o], M.maw);
  for (let i = -3; i <= 3; i++) {
    const X = i * 2.45,
      Y = y + 8.6 - Math.abs(i) * 0.8;
    c.limb([X, Y, h - 0.6 + o], [X, Y + 0.6, h - 0.6 + o - 3.4], 1.05, 0.3, M.tooth);
    if (i % 2) c.limb([X * 0.92, Y - 0.4, h - 2 - o], [X * 0.92, Y, h - 2 - o + 3], 1, 0.3, M.tooth);
  }
  const t = v * 3;
  c.limbs(
    [
      [0, -9, z(31)],
      [t, -17, z(24)],
      [t * 2, -24, z(27)],
      [t * 2.6, -28, z(36)],
    ],
    [2.6, 1.6, 1.4, 1.5],
    M.wire,
    1,
  ).box([t * 2.6, -28.5, z(40)], [3, 2.4, 3.4], 1, M.dark);
  c.both((s) => c.box([t * 2.6 + s * 1.6, -28.5, z(45)], [0.6, 0.8, 2.6], 0.3, M.gold));
  return c;
}
/* the watchdog: a ton of iron with a clock in its forehead. It only wants somebody to say they are still there */
export function watchdog({ step = 0, gape = 0.4, crouch = 0, hurt = 0, hand = 0 } = {}) {
  const c = new Clay(),
    I = M.iron,
    D = M.dark,
    w = step * PI * 2,
    z = (q) => q - crouch * 7 - Math.abs(sin(w)) * 1.2;
  for (const [x, y, p] of [
    [-12, 17, 0],
    [12, 17, PI],
    [-10, -20, PI],
    [10, -20, 0],
  ]) {
    const k = sin(w + p) * 7,
      up = max(0, cos(w + p)) * 5,
      back = y < 0,
      top = [x, y, z(27)],
      knee = [x * 1.16, y + (back ? 5 : -3) + k * 0.4, 16 + up * 0.6 - crouch * 3],
      foot = [x * 1.12, y + (back ? -2 : 1) + k, 4 + up];
    c.limbs([top, knee, foot], [9.4, 6.4, 5], I, 5).egg(
      [foot[0], foot[1] + 2.5, foot[2] - 0.6],
      [6.2, 7.6, 3.6],
      D,
      2,
    );
    for (const a of [-3, 0, 3])
      c.limb(
        [foot[0] + a, foot[1] + 7.5, foot[2] - 1],
        [foot[0] + a * 1.1, foot[1] + 11.5, foot[2] - 2.6],
        1.7,
        0.7,
        M.claw,
        0.4,
      );
  }
  c.egg([0, -6, z(33)], [14.5, 24, 13.5], I, 6)
    .egg([0, 13, z(37)], [19, 14, 17], I, 9)
    .egg([0, -20, z(33)], [14.5, 12, 14], I, 7);
  for (let i = 0; i < 6; i++) {
    const y = 14 - i * 7.6,
      h = 53 - Math.abs(i - 0.6) * 1.5;
    c.limb([0, y, z(h - 6)], [0, y - 3, z(h + 3.5)], 3.4, 0.8, M.bronze, 0.5);
  }
  c.ring([0, 20, z(39)], 14, 3.1, M.gold, turn(0, -0.35, 0));
  for (let i = 0; i < 9; i++) {
    const a = -PI * 0.02 + (i / 8) * PI * 1.04 + PI;
    const X = cos(a) * 16,
      Z = sin(a) * 16;
    c.limb(
      [X, 20 + sin(a) * -4, z(39) + Z],
      [X * 1.42, 22 + sin(a) * -5, z(39) + Z * 1.42],
      2.4,
      0.4,
      M.claw,
      0.3,
    );
  }
  // a head that is mostly jaw
  const y = 32,
    h = z(44) - crouch * 5,
    g = gape * 9;
  c.egg([0, y, h + 3], [13.5, 13, 11], I, 5)
    .box([0, y + 14, h + 1], [8.6, 9, 5], 3.4, I, null, 4)
    .box([0, y + 12 - g * 0.15, h - 8 - g], [8.2, 10, 2.8], 2.4, D, turn(0, -0.12 - g * 0.03, 0), 1.4)
    .egg([0, y + 23, h + 4], [4.4, 3, 2.8], D, 1);
  c.cut('box', [0, y + 14, h - 5 - g * 0.5], [7, 11, 1.6 + g * 0.55], 1, M.maw);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const Y = y + 6 + i * 3.9,
        L = i === 4 ? 6 : 3.6;
      c.limb([s * 6.6, Y, h - 3.2], [s * 6.4, Y + 0.4, h - 3.2 - L], 1.5, 0.3, M.tooth).limb(
        [s * 6, Y - 0.6, h - 6 - g],
        [s * 6, Y, h - 6 - g + L * 0.8],
        1.4,
        0.3,
        M.tooth,
      );
    }
    c.egg([s * 7.2, y + 9.4, h + 7.4], 2.9, hurt ? M.white : M.hot).limb(
      [s * 3.4, y + 11, h + 8.6],
      [s * 10.6, y + 9, h + 12],
      1.9,
      2.4,
      I,
      1,
    );
    c.limbs(
      [
        [s * 10, y - 2, h + 9],
        [s * 15, y - 5, h + 17],
        [s * 14, y - 9, h + 23],
      ],
      [4.4, 3, 0.9],
      I,
      3,
    );
  }
  // clockwork, and proud of it: two alarm bells between the ears with a hammer that shivers, and a key in the back that turns as it runs down
  c.both((s) =>
    c
      .limb([s * 4.6, y - 1, h + 12], [s * 5.4, y - 1, h + 15], 1.3, 1.3, M.wire)
      .egg([s * 5.6, y - 1, h + 17.6], [4.6, 4.6, 4.2], M.gold)
      .cut('box', [s * 5.6, y - 1, h + 12.6], [6, 6, 2], 0.2, M.gold),
  );
  c.limb([0, y - 1, h + 11], [sin(hand * 9) * 1.4, y - 1, h + 19], 0.8, 0.8, M.wire).egg(
    [sin(hand * 9) * 1.4, y - 1, h + 19.6],
    1.7,
    M.wire,
  );
  const K = [0, -6, z(51)],
    q = hand;
  c.limb(K, [0, -6, z(64)], 2.4, 2, M.gold, 0.5);
  for (const s of [-1, 1])
    c.ring([K[0] + cos(q) * s * 7, K[1] + sin(q) * s * 7, z(66)], 5.4, 2.1, M.gold, turn(q, 0, 0), 0.5);
  c.limbs(
    [
      [0, -31, z(38)],
      [sin(w) * 3, -39, z(46)],
      [sin(w) * 5, -42, z(56)],
    ],
    [3.4, 2, 1.2],
    D,
    1,
  ).egg([sin(w) * 5, -42, z(58)], 2.6, M.hot);
  return c;
}
/* Fetch, the studio's robot dog, on business: ivory shell, teal works, a dark little screen for a face, one ear that never stood up */
const F = {
  ivory: { ramp: 'bone', k: 1.24, t: 0.1, shine: 0.35 },
  teal: { ramp: 'teal', k: 1, t: 0.02, shine: 0.3 },
  deep: { ramp: 'teal', k: 0.62 },
  black: { lit: LT.black },
  eye: { lit: LT.lime },
  tip: { lit: LT.orange },
  collar: { ramp: 'fire', k: 1.06, t: 0.1 },
};
export function fetch({ step = 0, look = 0, sit = 0, happy = 0, wag = 0 } = {}) {
  const c = new Clay(),
    w = step * PI * 2,
    b = Math.abs(sin(w)) * 1.4 * (1 - sit),
    z = (q) => q + b,
    zr = (q) => q + b - sit * 7;
  for (const [x, y, p] of [
    [-5, 9, 0],
    [5, 9, PI],
    [-5, -9, PI],
    [5, -9, 0],
  ]) {
    const k = sin(w + p) * 6 * (1 - sit),
      up = max(0, cos(w + p)) * 4 * (1 - sit),
      back = y < 0,
      h = back ? zr(15) : z(15);
    c.limbs(
      [
        [x, y, h],
        [x * 1.1, y + (back ? 2 + sit * 5 : -1) + k * 0.4, 8.5 + up * 0.5 - (back ? sit * 4 : 0)],
        [x * 1.1, y + k + (back ? sit * 6 : 1), 2.6 + up],
      ],
      [4, 2.5, 2.4],
      F.teal,
      1.6,
    ).egg([x * 1.1, y + k + 1.6 + (back ? sit * 6 : 1), 2.2 + up], [2.9, 4, 2.2], F.ivory, 0.6);
  }
  c.limb([0, -9, zr(17)], [0, 8, z(18)], 7, 7.4, F.ivory, 1).limb(
    [0, -7, zr(13.6)],
    [0, 8, z(14)],
    6.6,
    6.4,
    F.teal,
    1.4,
  );
  c.both((s) => {
    c.box([s * 6.8, -8, zr(16.6)], [0.9, 3, 1], 0.3, F.collar).box(
      [s * 6.8, -8, zr(16.6)],
      [0.9, 1, 3],
      0.3,
      F.collar,
    );
  });
  const y = 14,
    h = z(28);
  c.limb([0, 9, z(20)], [0, y - 1, h - 4], 4, 4, F.teal, 1).ring(
    [0, 11, z(22)],
    4.6,
    1.5,
    F.collar,
    turn(0, -0.9, 0),
  );
  const q = turn(look * 0.5, 0, 0),
    hd = (X, Y, Z) => {
      const a = look * 0.5;
      return [X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a), h + Z];
    };
  c.box(hd(0, 0, 0), [9, 8, 7.6], 4.2, F.ivory, q)
    .box(hd(0, 6.6, 0.8), [7, 2.2, 5], 1.8, F.black, q, 0)
    .box(hd(0, 8.4, -5), [3.6, 4.6, 2.4], 1.8, F.ivory, q, 1)
    .egg(hd(0, 13, -4), [1.5, 1.2, 1.2], F.black);
  c.both((s) =>
    happy
      ? c
          .limb(hd(s * 3.2 - 1.6, 8.8, 0.8), hd(s * 3.2, 8.8, 2.8), 0.7, 0.7, F.eye)
          .limb(hd(s * 3.2, 8.8, 2.8), hd(s * 3.2 + 1.6, 8.8, 0.8), 0.7, 0.7, F.eye)
      : c.box(hd(s * 3.2, 8.6, 1.6), [1.1, 0.8, 2.3], 0.3, F.eye, q),
  );
  c.limbs([hd(-8, -1, 5), hd(-12, 0, 5), hd(-13, 1, -4)], [2.8, 3.2, 3.6], F.teal, 1)
    .limbs([hd(8, -2, 6), hd(10, -2, 11)], [3, 1.6], F.teal, 1)
    .limb(hd(2, -2, 7), hd(3, -3, 13), 0.8, 0.7, M.wire)
    .box(hd(3, -3, 14.6), [1.8, 1.8, 1.8], 0.4, F.tip, q);
  const t = sin(wag * PI * 2) * 6;
  c.limbs(
    [
      [0, -15, zr(19)],
      [t * 0.4, -20, zr(24)],
      [t, -21, zr(32)],
    ],
    [1.4, 1.1, 1.1],
    M.wire,
    0.6,
  ).egg([t, -21, zr(34)], 2, F.ivory);
  return c;
}
export const EVEN = { fork: true, watchdog: true, fetch: false };
/* Botch, whose face is in the middle of the bar: a big orange head, mostly screen. look -1 left, 1 right; mood: ok, blink, wince, glad; cracks 0 to 3 */
const O = {
  shell: { ramp: 'fire', k: 0.98, t: 0.02, shine: 0.4, tight: 14, max: 14 },
  glass: { ramp: 'cobalt', k: 0.34, shine: 0.5, tight: 10, max: 5 },
  eye: { lit: LT.cyan },
  tip: { lit: LT.amber },
  crack: { lit: LT.white },
};
export function botch({ look = 0, mood = 'ok', cracks = 0, whole = false, step = 0, throws = 0 } = {}) {
  const c = new Clay(),
    S = O.shell;
  c.box([0, 0, 15], [15.5, 11, 12.5], 7.5, S).box([0, 9, 15.4], [11.6, 4, 8.6], 3, O.glass);
  c.both((s) =>
    c
      .limb([s * 13.5, 0, 14], [s * 18, 0, 14], 5.4, 4.2, S, 1)
      .limb([s * 18, 0, 14], [s * 20.4, 0, 14], 2.2, 2, M.gold),
  );
  c.limbs(
    [
      [5, -1, 26],
      [6, -1, 31],
      [10, -1, 34],
    ],
    [1.3, 1.1, 1.1],
    M.wire,
  ).box([10.6, -1, 36.4], [2.4, 2, 2.4], 0.5, O.tip);
  const belly = { ...S, ramp: 'gold', t: 0.16 };
  if (!whole)
    c.limb([0, -1, 2], [0, -1, -3], 6, 8, S, 2)
      .limb([0, -1, -4], [0, -1, -12], 11, 13, S, 2)
      .egg([0, 9, -9], [8, 5, 7], belly, 1);
  else {
    const w = sin(step * PI * 2) * 5;
    c.limb([0, 0, 3], [0, 0, 0], 4, 5, M.wire, 1)
      .limb([0, 0, -4], [0, 0, -12], 8, 9.4, S, 2)
      .egg([0, 6.6, -8], [5.6, 4, 6], belly, 1);
    c.both((s) =>
      c
        .limb([s * 5, 0, -17], [s * 6, s * w * 0.5, -23], 3.6, 3.4, S, 1.5)
        .egg([s * 6.4, 2 + s * w, -27], [5, 6.6, 3.6], S, 1),
    );
    const L = [-11, 0, -4],
      Q = [11, 0, -4],
      up = throws;
    c.limbs([L, [-17, 3, -10], [-15, 9, -13]], [3.4, 3, 3], S, 1).egg([-15, 10, -13], 3.8, S, 1);
    const E = [18, 1 + up * 2, -10 + up * 10],
      h = [17 + up * 4, 8 - up * 5, -13 + up * 32];
    c.limbs([Q, E, h], [3.4, 3, 3], S, 1).egg(h, 3.9, S, 1);
  }
  const e = O.eye;
  c.both((s) => {
    const X = s * 4.6 + look * 3,
      Y = 13.4,
      Z = 15.6;
    if (mood === 'blink') c.box([X, Y, Z], [2.3, 0.8, 0.7], 0.2, e);
    else if (mood === 'glad')
      c.limb([X - 2.6, Y, Z - 1], [X, Y, Z + 2.4], 1, 1, e).limb(
        [X, Y, Z + 2.4],
        [X + 2.6, Y, Z - 1],
        1,
        1,
        e,
      );
    else if (mood === 'wince')
      c.limb([X + s * 2.4, Y, Z + 2.6], [X - s * 1.8, Y, Z], 1, 1, e).limb(
        [X - s * 1.8, Y, Z],
        [X + s * 2.4, Y, Z - 2.6],
        1,
        1,
        e,
      );
    else c.box([X, Y, Z], [1.7, 0.8, 3.9], 0.5, e);
  });
  const K = [
    [
      [9, 22],
      [6, 19],
      [7.5, 17],
      [4, 14],
    ],
    [
      [-10, 11],
      [-7, 12.5],
      [-6, 10],
      [-2, 9],
    ],
    [
      [-9, 21],
      [-7, 19],
      [-8, 16],
    ],
  ];
  for (let i = 0; i < cracks; i++)
    for (let j = 0; j + 1 < K[i].length; j++)
      c.limb([K[i][j][0], 13.2, K[i][j][1]], [K[i][j + 1][0], 13.2, K[i][j + 1][1]], 0.45, 0.45, O.crack);
  return c;
}
/* what you carry: an old card punch with the bottom sawn off. Cards go in at the top, sparks come out of the front. Two work gloves hold it */
const H = {
  glove: { ramp: 'gold', k: 0.94, t: 0.02, bump: [0.5, 0.5] },
  cuff: { ramp: 'brick', k: 0.95, bump: [0.9, 0.4] },
  brass: { ramp: 'gold', k: 0.72, shine: 0.8, tight: 10 },
  body: { ramp: 'teal', k: 0.72, shine: 0.5, tight: 12, bump: [0.3, 0.5] },
  card: { ramp: 'bone', k: 1.15, t: 0.08 },
  card2: { ramp: 'rose', k: 1 },
  slot: { lit: LT.orange },
  glow: { lit: LT.cream },
  iron: { ramp: 'steel', k: 0.8, shine: 0.8, tight: 12 },
  black: { ramp: 'steel', k: 0.22 },
};
export function punch({ kick = 0, turn: cr = 0, feed = 0 } = {}) {
  const c = new Clay(),
    Y = -kick * 7,
    B = H.body;
  c.box([0, 14 + Y, 0], [17, 32, 11], 4, B)
    .box([0, -14 + Y, 1], [18.6, 5, 12.6], 2.4, H.brass)
    .box([0, 40 + Y, 0], [19, 5, 12.4], 2.4, H.brass)
    .box([0, -19.4 + Y, 1], [13, 1.4, 8], 1, H.black);
  for (let i = 0; i < 3; i++) c.box([-7 + i * 7, -21 + Y, 4], [2, 1, 2], 0.4, [H.slot, H.glow, H.slot][i]);
  for (let i = 0; i < 4; i++) c.box([-8 + i * 5.4, -21 + Y, -3], [1.7, 0.8, 1.6], 0.5, H.iron);
  c.box([0, 14 + Y, 12.5], [12, 17, 3.4], 1.4, H.brass).box([0, 14 + Y, 14], [9.6, 14.4, 5], 0.6, H.black);
  for (let i = 0; i < 9; i++)
    c.box(
      [0, 2.4 + i * 2.9 + Y, 19 + (i === 4 ? 4 - feed * 6 : i % 3)],
      [9.2, 0.75, 8],
      0.3,
      i === 6 ? H.card2 : H.card,
      turn(0, -0.16, 0),
    );
  c.ring([-20.5, 18 + Y, 3], 10.5, 3.2, H.card, turn(PI / 2, 0, 0)).limb(
    [-23, 18 + Y, 3],
    [-17, 18 + Y, 3],
    5,
    5,
    H.iron,
  );
  const a = cr * PI * 2,
    k = [22 + 3, 12 + Y + cos(a) * 9, 3 + sin(a) * 9];
  c.limb([16, 12 + Y, 3], [22, 12 + Y, 3], 4, 3.4, H.iron)
    .limb([22, 12 + Y, 3], [k[0] - 3, k[1], k[2]], 2.2, 2, H.iron)
    .limb([k[0] - 3, k[1], k[2]], [k[0] + 5, k[1], k[2]], 2.4, 2.6, H.cuff);
  // gloves: the left under the reel, the right on the grip
  c.limbs(
    [
      [-52, -40, -40],
      [-33, -4 + Y, -17],
    ],
    [13, 10.5],
    H.cuff,
    1,
  ).egg([-24, 8 + Y, -11], [12, 13, 9], H.glove, 5);
  for (let i = 0; i < 4; i++)
    c.limbs(
      [
        [-29 + i * 1.2, 2 + i * 6.8 + Y, -8],
        [-19, 3 + i * 7 + Y, -1],
        [-13, 3 + i * 7 + Y, 6],
      ],
      [4.2, 4, 3.6],
      H.glove,
      2,
    );
  c.limbs(
    [
      [-24, -2 + Y, -4],
      [-17, -8 + Y, 7],
      [-11, -4 + Y, 13],
    ],
    [4.6, 4.2, 3.7],
    H.glove,
    2,
  );
  c.limbs(
    [
      [50, -46, -42],
      [30, -14 + Y, -17],
    ],
    [13, 10.5],
    H.cuff,
    1,
  ).egg([22, -4 + Y, -11], [11, 12.5, 9.4], H.glove, 5);
  for (let i = 0; i < 4; i++)
    c.limbs(
      [
        [27, -10 + i * 6.4 + Y, -8],
        [20.5, -8 + i * 6.6 + Y, 1],
        [13.5, -8 + i * 6.6 + Y, 7],
      ],
      [4.2, 4, 3.6],
      H.glove,
      2,
    );
  c.limbs(
    [
      [21, -16 + Y, -4],
      [13, -19 + Y, 7],
      [6, -17 + Y, 13],
    ],
    [4.7, 4.3, 3.8],
    H.glove,
    2,
  );
  return c;
}
// the hands alone, for when somebody holds on to the edge of something
export const holding = (c) => {
  const h = new Clay();
  h.p = c.p.filter((p) => p.hold);
  return h;
};
