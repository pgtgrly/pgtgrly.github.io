/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, as somebody would have drawn them for a book of clever machines: the robot in copper with the lid of his works open,
// and his dog in ivory and blue-green enamel. Both face the reader; the plate turns them.
import { blend } from './dyes.js';
import { Form } from './form.js';
import { smooth, TAU } from './sums.js';

const COPPER = '#ee8a45';
const DEEP = '#cf5f28';
const IVORY = '#f8efd9';
const TEAL = '#4f9c93';
const BRASS = '#ecc262';
const DARK = '#4a413c';

/* ---- pieces ---- */
const bow = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
// a box with round corners. soft: 1 is a ball, near 0 a cube
function box(f, { at, size, soft = 0.5, us = 48, vs = 30, ...rest }) {
  f.skin({
    us,
    vs,
    closed: true,
    at: (u, v) => {
      const [a, b] = [(u + 0.5) * TAU, (v - 0.5) * Math.PI];
      const c = bow(Math.cos(b), soft);
      return [
        at[0] + size[0] * bow(Math.sin(a), soft) * c,
        at[1] + size[1] * bow(Math.sin(b), soft),
        at[2] + size[2] * bow(Math.cos(a), soft) * c,
      ];
    },
    skinAt: (u, v) => [u * 64, v * 40],
    run: [0, 1, 1, 0],
    ...rest,
  });
}
// a plate with round corners that lies on something, a little curved. bend: how far its sides go back
function pane(f, { at, size, bend = 0.06, soft = 0.3, ...rest }) {
  f.skin({
    us: 24,
    vs: 16,
    at: (u, v) => {
      const [x, y] = [u * 2 - 1, v * 2 - 1];
      // squeeze a square into a shape between a square and a disc
      const k = 1 - soft * 0.5 * Math.pow(Math.abs(x * y), 1.4);
      return [at[0] + size[0] * x * k, at[1] + size[1] * y * k, at[2] - bend * (x * x + 0.5 * y * y)];
    },
    skinAt: (u, v) => [u * 40, v * 40],
    run: [1, 0.35, 0.35, -1],
    ...rest,
  });
}
// a wheel with teeth, flat on, with openings between its spokes
function wheel(f, { at, r, teeth, joint, spokes = 4, dye = BRASS, thick = 0.012 }) {
  const us = teeth * 8;
  const tooth = (u) => 1 + (0.16 / Math.sqrt(teeth / 8)) * smooth(-0.35, 0.35, Math.cos(u * TAU * teeth));
  f.skin({
    us,
    vs: 14,
    closed: true,
    joint,
    at: (u, v) => {
      const p = r * v * (v > 0.9 ? tooth(u) : 1);
      return [at[0] + Math.cos(u * TAU) * p, at[1] + Math.sin(u * TAU) * p, at[2] + (v < 0.2 ? 0.006 : 0)];
    },
    skinAt: (u, v) => [u * 64, v * 22],
    run: [0, 1, 1, 0],
    dye,
    tone: 1.28,
    deep: (u, v) =>
      spokes
        ? smooth(0.26, 0.34, v) *
          smooth(0.76, 0.68, v) *
          smooth(0.1, 0.35, Math.abs(Math.sin(u * TAU * spokes * 0.5)))
        : 0,
  });
  f.skin({
    us,
    vs: 1,
    closed: true,
    joint,
    at: (u, v) => {
      const p = r * tooth(u);
      return [at[0] + Math.cos(u * TAU) * p, at[1] + Math.sin(u * TAU) * p, at[2] - v * thick];
    },
    flip: true,
    dye,
    tone: 0.8,
  });
  f.ball({ at: [at[0], at[1], at[2] + 0.006], r: r * 0.13, joint, sides: 12, rings: 8, dye: COPPER });
}
const ring = (f, { at, r, thick, joint, dye, tall = r, n = 40, ...rest }) =>
  f.tube({
    path: Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * TAU;
      return [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * tall, at[2], thick];
    }),
    rings: n * 2,
    sides: 12,
    joint,
    dye,
    gloss: 0.8,
    ...rest,
  });
const rivet = (f, at, joint, dye = BRASS, r = 0.0085) => f.ball({ at, r, joint, sides: 9, rings: 6, dye });
const limb = (f, path, joint, dye, more) =>
  f.tube({
    path,
    joint,
    rings: 60,
    sides: 24,
    section: (a, t) => 1 - 0.16 * smooth(0.72, 1, Math.abs(((t * 7) % 1) - 0.5) * 2),
    dye,
    run: [0.2, 1, 1, 0],
    gloss: 0.7,
    ...more,
  });
// two eyes that can shut, and two that laugh
function eyes(f, { at: [x, y, z], apart, size: [w, h], joint }) {
  for (const s of [-1, 1]) {
    const c = [x + s * apart, y, z];
    pane(f, {
      at: c,
      size: [w, h],
      bend: 0.002,
      soft: 0.25,
      joint: f.joint(s < 0 ? 'eyeL' : 'eyeR', c, joint),
      dye: '#fdf8df',
      tone: 2,
      us: 8,
      vs: 8,
    });
    f.tube({
      path: [
        [c[0] - w * 1.7, y - h * 0.35, z, w * 0.42],
        [c[0], y + h * 0.5, z + 0.002, w * 0.42],
        [c[0] + w * 1.7, y - h * 0.35, z, w * 0.42],
      ],
      joint: f.joint(s < 0 ? 'joyL' : 'joyR', c, joint),
      rings: 20,
      sides: 8,
      dye: '#fdf8df',
      tone: 2,
    });
  }
}
const looks = (m, blink, joy) => {
  for (const n of ['eyeL', 'eyeR']) m(n, 0, 0, 0, joy ? 0.001 : [1, 1 - 0.9 * blink, 1]);
  for (const n of ['joyL', 'joyR']) m(n, 0, 0, 0, joy ? 1 : 0.001);
};
const blinks = (t) => smooth(0.9, 1, Math.sin(t * 1.3 + 0.5) * Math.sin(t * 0.61));

/* ---- the robot ---- */
const TEETH = [
  // the wheels in his middle: place, size, teeth, spokes. Each drives the next
  [-0.028, 0.012, 0.052, 20, 5],
  [0.044, 0.038, 0.034, 13, 4],
  [0.036, -0.036, 0.029, 11, 3],
  [-0.026, -0.058, 0.024, 9, 0],
];
export function robot({ books = 2 } = {}) {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const up = books * 0.088;
  const place = (x, y, z, w) => (w === undefined ? [x, y + up, z] : [x, y + up, z, w]);

  // what he stands on: books, of course
  for (let i = 0; i < books; i++) {
    const [y, turn, w] = [i * 0.088, [0.12, -0.16, 0.05, 0.2][i % 4], 0.27 - i * 0.018];
    const at = (x, h, z) => [
      x * Math.cos(turn) + z * Math.sin(turn),
      y + h,
      z * Math.cos(turn) - x * Math.sin(turn),
    ];
    const board = (lo, hi, out, colour, more) =>
      f.skin({
        us: 40,
        vs: 12,
        closed: true,
        at: (u, v) => {
          const a = (u + 0.5) * TAU;
          const e = v < 0.12 || v > 0.88 ? 0.0 : 1;
          return at(
            (w + out) * bow(Math.sin(a), 0.16) * e,
            lo + (hi - lo) * smooth(0.1, 0.9, v),
            (0.15 + out) * bow(Math.cos(a), 0.16) * e,
          );
        },
        skinAt: (u, v) => [u * 90, v * 30],
        run: [0, 1, 1, 0],
        dye: colour,
        ...more,
      });
    board(0.012, 0.074, -0.012, IVORY, { skinAt: (u, v) => [u * 9, v * 34], tone: 1.2 });
    const cloth = ['#9a3b34', '#4c6f86', '#7c7a3a', '#8a4a6a'][i % 4];
    board(0, 0.014, 0.004, cloth, { tone: 1 });
    board(0.072, 0.086, 0.004, cloth, { tone: 1 });
  }

  // feet and legs
  for (const s of [-1, 1]) {
    f.skin({
      us: 36,
      vs: 16,
      closed: true,
      at: (u, v) => {
        const [a, b] = [(u + 0.5) * TAU, v * Math.PI * 0.5];
        const c = Math.cos(b);
        return place(
          s * 0.088 + 0.068 * Math.sin(a) * c,
          0.004 + 0.062 * Math.sin(b),
          0.025 + (Math.cos(a) > 0 ? 0.092 : 0.06) * Math.cos(a) * c,
        );
      },
      skinAt: (u, v) => [u * 64, v * 26],
      run: [0, 1, 1, 0],
      dye: COPPER,
      gloss: 1,
      flip: true,
    });
    limb(
      f,
      [
        place(s * 0.08, 0.05, 0.005, 0.038),
        place(s * 0.075, 0.12, 0, 0.037),
        place(s * 0.065, 0.19, 0, 0.036),
      ],
      0,
      DEEP,
      { rings: 34 },
    );
  }

  // the body, a little barrel
  const hip = f.joint('hip', place(0, 0.17, 0), 'root');
  f.tube({
    path: [
      place(0, 0.158, 0, 0.004),
      place(0, 0.16, 0, 0.08),
      place(0, 0.18, 0, 0.128),
      place(0, 0.25, 0, 0.158),
      place(0, 0.34, 0, 0.162),
      place(0, 0.42, 0, 0.142),
      place(0, 0.47, 0, 0.092),
      place(0, 0.482, 0, 0.05),
    ],
    joint: hip,
    rings: 60,
    sides: 56,
    flat: 0.9,
    dye: (u, v) => blend(COPPER, DEEP, 0.7 * smooth(0.45, 0.05, v)),
    run: [0.06, 1, 1, 0],
    gloss: 1,
  });
  // the round opening in his middle, and everything that turns in it
  const M = place(0, 0.325, 0.146);
  f.skin({
    us: 40,
    vs: 8,
    closed: true,
    joint: hip,
    at: (u, v) => [M[0] + Math.cos(u * TAU) * 0.108 * v, M[1] + Math.sin(u * TAU) * 0.108 * v, M[2] - 0.004],
    dye: DARK,
    tone: 0.5,
    deep: 0.35,
    skinAt: (u, v) => [Math.cos(u * TAU) * v * 20, Math.sin(u * TAU) * v * 20],
    run: [1, 1, 1, -1],
  });
  TEETH.forEach(([x, y, r, teeth, spokes], i) => {
    const at = [M[0] + x, M[1] + y, M[2] + 0.004 + (i % 2) * 0.012];
    wheel(f, {
      at,
      r,
      teeth,
      spokes,
      joint: f.joint(`w${i}`, at, hip),
      dye: [BRASS, '#dfe0d6', BRASS, COPPER][i],
    });
  });
  ring(f, { at: [M[0], M[1], M[2] + 0.006], r: 0.112, thick: 0.0125, joint: hip, dye: BRASS });
  // its lid: his pale round tummy, swung open
  const lid = f.joint('lid', [M[0] + 0.118, M[1], M[2] + 0.004], hip);
  const L = [M[0] + 0.236, M[1], M[2] + 0.004];
  f.skin({
    us: 44,
    vs: 12,
    closed: true,
    joint: lid,
    at: (u, v) => [
      L[0] + Math.cos(u * TAU) * 0.114 * v,
      L[1] + Math.sin(u * TAU) * 0.114 * v,
      L[2] - 0.03 * (1 - v * v),
    ],
    dye: IVORY,
    tone: 1.24,
    gloss: 1,
    skinAt: (u, v) => [u * 64, v * 30],
    run: [0, 1, 1, 0],
  });
  ring(f, { at: L, r: 0.115, thick: 0.0075, joint: lid, dye: BRASS, n: 28 });

  // the neck, a spring in a sleeve
  f.tube({
    path: [place(0, 0.46, 0, 0.05), place(0, 0.535, 0, 0.052)],
    joint: hip,
    rings: 60,
    sides: 26,
    section: (a, t) => 1 + 0.2 * Math.sin(t * TAU * 5),
    dye: '#dcdccb',
    tone: 1.1,
  });

  // the head: mostly a dark glass with two tall eyes in it
  const head = f.joint('head', place(0, 0.53, 0), hip);
  const H = place(0, 0.7, 0);
  box(f, {
    at: H,
    size: [0.232, 0.178, 0.178],
    soft: 0.42,
    joint: head,
    us: 72,
    vs: 44,
    dye: (u, v) => blend(DEEP, COPPER, smooth(0.1, 0.45, v)),
    gloss: 1,
  });
  pane(f, {
    at: [H[0], H[1] - 0.002, H[2] + 0.186],
    size: [0.184, 0.128],
    bend: 0.014,
    soft: 0.5,
    joint: head,
    dye: DARK,
    tone: 0.34,
    gloss: 1,
  });
  const rim = Array.from({ length: 61 }, (_, i) => {
    const a = (i / 60) * TAU;
    return [
      H[0] + 0.19 * bow(Math.cos(a), 0.42),
      H[1] - 0.002 + 0.134 * bow(Math.sin(a), 0.42),
      H[2] + 0.186 - 0.012 * Math.pow(Math.cos(a), 2),
      0.0155,
    ];
  });
  f.tube({ path: rim, joint: head, rings: 150, sides: 12, dye: BRASS, gloss: 1, tone: 1.12 });
  eyes(f, { at: [H[0], H[1] + 0.006, H[2] + 0.19], apart: 0.066, size: [0.02, 0.056], joint: head });
  for (const s of [-1, 1]) {
    // round ears, each held by one big screw
    const e = (d, w) => [H[0] + s * (0.222 + d), H[1] - 0.012, H[2] - 0.004, w];
    f.tube({
      path: [
        e(0, 0.07),
        e(0.022, 0.074),
        e(0.034, 0.068),
        e(0.04, 0.05),
        e(0.05, 0.046),
        e(0.056, 0.03),
        e(0.058, 0.0005),
      ],
      joint: head,
      rings: 34,
      sides: 34,
      dye: (u, v) => (v > 0.55 ? BRASS : COPPER),
      gloss: 1,
      run: [1, 0, 0, 1],
    });
    for (const [a, b] of [
      [0.205, 0.148],
      [0.205, -0.148],
    ])
      rivet(f, [H[0] + s * a, H[1] + b, H[2] + 0.143], head);
  }
  // one bent antenna with a square tip
  const ant = f.joint('ant', [H[0] + 0.07, H[1] + 0.17, H[2]], head);
  const A = (x, y, w) => [H[0] + x, H[1] + y, H[2], w];
  f.tube({
    path: [
      A(0.07, 0.165, 0.028),
      A(0.07, 0.185, 0.026),
      A(0.071, 0.192, 0.011),
      A(0.074, 0.255, 0.0105),
      A(0.09, 0.285, 0.0105),
      A(0.135, 0.335, 0.0105),
    ],
    joint: ant,
    rings: 50,
    sides: 14,
    dye: '#dcdccb',
    kind: 0,
  });
  box(f, {
    at: A(0.148, 0.352).slice(0, 3),
    size: [0.031, 0.031, 0.031],
    soft: 0.3,
    us: 32,
    vs: 20,
    joint: ant,
    dye: '#f0702a',
    gloss: 1,
  });

  // the arm with the mug, which he holds very straight
  const arm = (n, s, path, hand) => {
    const [a, b, c] = path;
    const up1 = f.joint(`arm${n}`, a.slice(0, 3), hip);
    const low = f.joint(`fore${n}`, b.slice(0, 3), up1);
    f.ball({ at: a.slice(0, 3), r: 0.046, joint: up1, dye: BRASS, gloss: 1 });
    limb(f, [a, b], up1, COPPER, { rings: 40 });
    f.ball({ at: b.slice(0, 3), r: 0.037, joint: low, dye: BRASS, gloss: 1 });
    limb(f, [b, c], low, COPPER, { rings: 40 });
    const wrist = f.joint(`hand${n}`, c.slice(0, 3), low);
    f.ball({ at: c.slice(0, 3), r: 0.045, squash: [1, 1.05, 0.9], joint: wrist, dye: DEEP, gloss: 1 });
    hand.forEach((p) =>
      f.tube({
        path: p.map(([x, y, z]) => [c[0] + x, c[1] + y, c[2] + z, 0.0155]),
        joint: wrist,
        rings: 16,
        sides: 12,
        dye: DEEP,
        gloss: 0.6,
      }),
    );
    return wrist;
  };
  const mug = arm(
    'L',
    -1,
    [place(-0.158, 0.43, 0.02, 0.031), place(-0.262, 0.32, 0.03, 0.03), place(-0.262, 0.335, 0.17, 0.03)],
    [
      [
        [0, 0.02, 0.03],
        [-0.03, 0.03, 0.07],
        [-0.02, 0.03, 0.115],
      ],
      [
        [0, -0.012, 0.03],
        [-0.035, -0.012, 0.07],
        [-0.024, -0.012, 0.115],
      ],
    ],
  );
  const cup = f.joint('mug', place(-0.262, 0.33, 0.25), mug);
  const C = place(-0.25, 0.292, 0.262);
  const c = (y, w) => [C[0], C[1] + y, C[2], w];
  f.tube({
    path: [
      c(0, 0.0005),
      c(0.001, 0.044),
      c(0.012, 0.053),
      c(0.1, 0.055),
      c(0.112, 0.058),
      c(0.114, 0.05),
      c(0.098, 0.047),
      c(0.097, 0.0005),
    ],
    joint: cup,
    rings: 60,
    sides: 40,
    dye: (u, v) => (v > 0.86 ? '#6d3f22' : v > 0.42 && v < 0.5 ? TEAL : IVORY),
    tone: 1.16,
    gloss: 1,
    run: [0, 1, 1, 0],
  });
  f.tube({
    path: [
      [C[0] - 0.05, C[1] + 0.09, C[2], 0.0085],
      [C[0] - 0.098, C[1] + 0.085, C[2], 0.0085],
      [C[0] - 0.1, C[1] + 0.035, C[2], 0.0085],
      [C[0] - 0.05, C[1] + 0.025, C[2], 0.0085],
    ],
    joint: cup,
    rings: 30,
    sides: 10,
    dye: IVORY,
    tone: 1.1,
  });

  // the arm with the can, held up as high as it goes
  const high = arm(
    'R',
    1,
    [place(0.158, 0.43, 0.02, 0.031), place(0.292, 0.515, 0.03, 0.03), place(0.335, 0.66, 0.06, 0.03)],
    [
      [
        [-0.01, 0.02, 0.03],
        [0.02, 0.046, 0.04],
        [0.045, 0.045, 0.01],
      ],
      [
        [0.015, 0.0, 0.035],
        [0.045, 0.02, 0.035],
        [0.06, 0.02, 0.005],
      ],
    ],
  );
  const can = f.joint('can', place(0.375, 0.705, 0.06), high);
  const K = place(0.455, 0.71, 0.06);
  const lean = -0.36;
  const k = (x, y, w, z = 0) => [
    K[0] + x * Math.cos(lean) - y * Math.sin(lean),
    K[1] + x * Math.sin(lean) + y * Math.cos(lean),
    K[2] + z,
    w,
  ];
  f.tube({
    path: [
      k(0, -0.062, 0.0005),
      k(0, -0.06, 0.066),
      k(0, -0.05, 0.07),
      k(0, 0.03, 0.064),
      k(0, 0.05, 0.058),
      k(0, 0.062, 0.05),
      k(0, 0.074, 0.05),
      k(0, 0.07, 0.042),
      k(0, 0.05, 0.04),
    ],
    joint: can,
    rings: 60,
    sides: 40,
    section: (a, t) => 1 + 0.035 * smooth(0.93, 1, Math.cos((t - 0.3) * TAU * 3)),
    dye: (u, v) => blend('#8fb8a4', TEAL, 0.5 + 0.5 * Math.sin(v * 9)),
    gloss: 1,
    run: [0, 1, 1, 0],
  });
  f.tube({
    path: [k(0.05, -0.045, 0.026), k(0.11, -0.01, 0.018), k(0.19, 0.045, 0.0125), k(0.262, 0.088, 0.011)],
    joint: can,
    rings: 40,
    sides: 16,
    dye: TEAL,
    gloss: 1,
    run: [0, 1, 1, 0],
  });
  f.tube({
    path: [
      k(0.258, 0.086, 0.011),
      k(0.285, 0.1, 0.03),
      k(0.297, 0.107, 0.036),
      k(0.302, 0.11, 0.035),
      k(0.309, 0.114, 0.0005),
    ],
    joint: can,
    rings: 24,
    sides: 24,
    dye: BRASS,
    gloss: 1,
    kind: 3,
  });
  f.tube({
    path: [
      k(-0.02, 0.07, 0.0095),
      k(-0.075, 0.095, 0.0095),
      k(-0.125, 0.04, 0.0095),
      k(-0.12, -0.02, 0.0095),
      k(-0.066, -0.035, 0.0095),
    ],
    joint: can,
    rings: 40,
    sides: 10,
    dye: BRASS,
    gloss: 1,
  });
  // and what comes out of it
  const rose = k(0.31, 0.115, 0).slice(0, 3);
  const drops = 15;
  for (let i = 0; i < drops; i++)
    f.ball({
      at: rose,
      r: 0.0085,
      squash: [0.8, 1.35, 0.8],
      joint: f.joint(`drop${i}`, rose, 'root'),
      sides: 10,
      rings: 8,
      dye: blend('sky', 'indigo', 0.25),
      tone: 1.3,
      gloss: 1,
    });

  return {
    form: f,
    rose,
    // more: { joy: 0 to 1, how glad and how frightened he is; pour: 0 to 1 }
    pose: (t, m, act, { joy = 0, pour = 1 } = {}) => {
      const spin = t * 1.5;
      TEETH.forEach(([, , , teeth], i) =>
        m(`w${i}`, 0, 0, ((i % 2 ? -1 : 1) * spin * TEETH[0][3]) / teeth + (i % 2 ? 0.12 : 0)),
      );
      const back = joy;
      m('hip', -0.05 * back, 0, 0.025 * Math.sin(t * 1.1) + 0.12 * back);
      m(
        'head',
        -0.05 - 0.12 * back,
        0.16 + 0.1 * Math.sin(t * 0.7) - 0.1 * act,
        -0.05 + 0.03 * Math.sin(t * 0.9) + 0.06 * back,
      );
      m('ant', 0, 0, 0.12 * Math.sin(t * 5) * (0.25 + act + joy));
      m('lid', 0, -0.95 - 0.12 * Math.sin(t * 2.3) * (act + joy), 0);
      m('armL', -0.1 * back, 0, -0.55 * back);
      m('foreL', -0.5 * back, 0, -0.3 * back);
      m('mug', 0.35 * back, 0, 0.8 * back + 0.03 * Math.sin(t * 2.1));
      m('armR', 0, 0, -0.03 + 0.04 * Math.sin(t * 1.3) + 0.42 * back);
      m('foreR', 0, 0, 0.3 * back);
      m('can', 0, 0, 0.05 - 0.1 * pour + 0.7 * back);
      looks(m, blinks(t), joy > 0.35);
      for (let i = 0; i < drops; i++) {
        const d = (((t * 0.9 + i / drops) % 1) + 1) % 1;
        const wet = pour * (1 - smooth(0, 0.3, joy));
        m(`drop${i}`, 0, 0, 0.3 - 0.3 * d, wet < 0.05 ? 0.001 : (0.5 + 0.6 * d) * wet, [
          0.052 * d + 0.018 * Math.sin(i * 5.1),
          -0.27 * d * d - 0.012,
          0.02 * Math.sin(i * 3.7),
        ]);
      }
    },
  };
}

/* ---- the dog, sitting ---- */
export function dog() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const body = f.joint('body', [0, 0.06, -0.12], 'root');
  const both = (fn) => [-1, 1].forEach(fn);
  // haunches, with the plus-shaped pad on each
  both((s) => {
    f.ball({
      at: [s * 0.112, 0.135, -0.1],
      r: 0.128,
      squash: [0.72, 1, 1.12],
      joint: body,
      sides: 40,
      rings: 26,
      dye: TEAL,
      gloss: 1,
    });
    for (const [a, b] of [
      [0.05, 0.019],
      [0.019, 0.05],
    ])
      box(f, {
        at: [s * 0.2, 0.15, -0.09],
        size: [0.014, a, b],
        soft: 0.3,
        us: 20,
        vs: 12,
        joint: body,
        dye: IVORY,
        tone: 1.2,
      });
    f.skin({
      us: 30,
      vs: 14,
      closed: true,
      flip: true,
      at: (u, v) => {
        const [a, b] = [(u + 0.5) * TAU, v * Math.PI * 0.5];
        return [
          s * 0.145 + 0.05 * Math.sin(a) * Math.cos(b),
          0.003 + 0.052 * Math.sin(b),
          0.035 + 0.095 * Math.cos(a) * Math.cos(b),
        ];
      },
      dye: IVORY,
      gloss: 0.6,
      run: [0, 1, 1, 0],
    });
  });
  // the back is ivory, the chest is enamel
  f.tube({
    path: [
      [0, 0.05, -0.2, 0.004],
      [0, 0.07, -0.2, 0.08],
      [0, 0.15, -0.16, 0.128],
      [0, 0.28, -0.06, 0.128],
      [0, 0.39, 0.015, 0.106],
      [0, 0.47, 0.045, 0.07],
      [0, 0.5, 0.055, 0.06],
    ],
    joint: body,
    rings: 80,
    sides: 52,
    section: (a, t) => 1 - 0.03 * smooth(0.9, 1, Math.cos((t - 0.62) * TAU * 3)),
    dye: (u) => (Math.cos((u + 0.5) * TAU) > 0.22 ? TEAL : IVORY),
    run: [0.05, 1, 1, 0],
    gloss: 1,
  });
  both((s) => {
    const leg = f.joint(s < 0 ? 'legL' : 'legR', [s * 0.08, 0.32, 0.05], body);
    f.ball({ at: [s * 0.085, 0.31, 0.05], r: 0.052, joint: leg, dye: TEAL, gloss: 1 });
    limb(
      f,
      [
        [s * 0.085, 0.3, 0.06, 0.034],
        [s * 0.082, 0.17, 0.095, 0.028],
        [s * 0.08, 0.04, 0.12, 0.027],
      ],
      leg,
      IVORY,
      { rings: 50 },
    );
    f.ball({
      at: [s * 0.08, 0.03, 0.14],
      r: 0.046,
      squash: [0.9, 0.66, 1.25],
      joint: leg,
      dye: TEAL,
      gloss: 1,
    });
  });
  // an orange collar, lying round a neck that leans
  f.tube({
    path: Array.from({ length: 41 }, (_, i) => {
      const a = (i / 40) * TAU;
      return [Math.sin(a) * 0.083, 0.462 + Math.cos(a) * 0.02, 0.05 + Math.cos(a) * 0.078, 0.0165];
    }),
    joint: body,
    rings: 80,
    sides: 12,
    dye: '#f0702a',
    gloss: 0.8,
  });
  f.ball({ at: [0, 0.452, 0.148], r: 0.022, joint: body, dye: BRASS, gloss: 1, sides: 16, rings: 12 });

  const head = f.joint('head', [0, 0.51, 0.05], body);
  const H = [0, 0.635, 0.075];
  box(f, {
    at: H,
    size: [0.158, 0.128, 0.142],
    soft: 0.5,
    us: 60,
    vs: 36,
    joint: head,
    dye: (u, v) => blend(IVORY, TEAL, 0.9 * smooth(0.2, 0.12, v)),
    tone: 1.1,
    gloss: 1,
  });
  // a long nose, and a jaw under it
  box(f, {
    at: [0, 0.59, 0.25],
    size: [0.079, 0.05, 0.105],
    soft: 0.6,
    us: 44,
    vs: 26,
    joint: head,
    dye: IVORY,
    tone: 1.12,
    gloss: 1,
  });
  f.ball({
    at: [0, 0.615, 0.345],
    r: 0.026,
    squash: [1.25, 0.85, 0.8],
    joint: head,
    dye: DARK,
    tone: 0.4,
    gloss: 1,
  });
  const jaw = f.joint('jaw', [0, 0.555, 0.15], head);
  box(f, {
    at: [0, 0.54, 0.225],
    size: [0.062, 0.017, 0.09],
    soft: 0.6,
    us: 36,
    vs: 16,
    joint: jaw,
    dye: TEAL,
    gloss: 1,
  });
  f.ball({
    at: [0, 0.557, 0.245],
    r: 0.04,
    squash: [0.9, 0.16, 1.7],
    joint: jaw,
    dye: '#d9604f',
    sides: 18,
    rings: 10,
  });
  pane(f, {
    at: [0, 0.673, 0.212],
    size: [0.118, 0.056],
    bend: 0.016,
    soft: 0.6,
    joint: head,
    dye: DARK,
    tone: 0.34,
    gloss: 1,
  });
  eyes(f, { at: [0, 0.675, 0.215], apart: 0.05, size: [0.0145, 0.032], joint: head });
  // one ear that hangs, and one that listens
  const ear = (n, s, path, dye1) => {
    const j = f.joint(n, path[0].slice(0, 3), head);
    f.tube({
      path,
      joint: j,
      rings: 40,
      sides: 26,
      flat: 0.34,
      up: [0, 0, 1],
      dye: dye1,
      gloss: 0.6,
      run: [0.2, 1, 1, 0],
    });
  };
  ear(
    'earL',
    -1,
    [
      [-0.118, 0.735, 0.06, 0.022],
      [-0.172, 0.745, 0.075, 0.045],
      [-0.208, 0.68, 0.09, 0.055],
      [-0.214, 0.59, 0.095, 0.048],
      [-0.206, 0.53, 0.095, 0.004],
    ],
    TEAL,
  );
  ear(
    'earR',
    1,
    [
      [0.1, 0.735, 0.06, 0.036],
      [0.128, 0.79, 0.055, 0.042],
      [0.142, 0.85, 0.05, 0.028],
      [0.146, 0.895, 0.05, 0.002],
    ],
    (u, v) => blend(TEAL, IVORY, 0.25 * v),
  );
  const ant = f.joint('ant', [0, 0.755, 0.04], head);
  f.tube({
    path: [
      [0, 0.75, 0.04, 0.018],
      [0, 0.768, 0.04, 0.009],
      [0.004, 0.83, 0.035, 0.0085],
    ],
    joint: ant,
    rings: 20,
    sides: 10,
    dye: IVORY,
  });
  box(f, {
    at: [0.005, 0.85, 0.034],
    size: [0.024, 0.024, 0.024],
    soft: 0.3,
    us: 24,
    vs: 16,
    joint: ant,
    dye: '#f0702a',
    gloss: 1,
  });

  // a tail of bent wire with a pale end
  const tail = f.joint('tail', [0, 0.1, -0.23], body);
  f.tube({
    path: [
      [0, 0.09, -0.2, 0.014],
      [0, 0.1, -0.27, 0.0115],
      [0.0, 0.2, -0.335, 0.0115],
      [0, 0.3, -0.31, 0.0115],
      [0, 0.39, -0.365, 0.0115],
    ],
    joint: tail,
    rings: 50,
    sides: 12,
    dye: TEAL,
  });
  f.ball({ at: [0, 0.41, -0.378], r: 0.028, joint: tail, dye: IVORY, gloss: 1, tone: 1.2 });
  return {
    form: f,
    pose: (t, m, act, { joy = 0 } = {}) => {
      const glad = Math.max(act, joy);
      const bark = glad * Math.max(0, Math.sin(glad * 15 + t * 2));
      m('body', -0.05 * bark, 0, 0);
      m('head', -0.08 - 0.2 * bark - 0.12 * glad, 0.1 * Math.sin(t * 0.8), 0.1 + 0.05 * Math.sin(t * 0.6));
      m('jaw', 0.08 + 0.42 * bark, 0, 0);
      m('earL', 0, 0, -0.1 * Math.sin(t * 1.7) - 0.5 * bark);
      m('earR', 0.1 * Math.sin(t * 1.3), 0, -0.12 * Math.sin(t * 1.9) + 0.2 * bark);
      m('ant', 0, 0, 0.1 * Math.sin(t * 5) * (0.2 + glad));
      m('tail', 0, 0, (0.15 + 0.5 * glad) * Math.sin(t * 9));
      looks(m, blinks(t + 1.7), glad > 0.5 && joy > 0.2);
    },
  };
}
