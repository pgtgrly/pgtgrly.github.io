/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The kitchen table: a typewriter far too big for whoever uses it, and out of the back of it a sheet of paper that runs
// over the table towards us and off the edge. What it says is on the page, laid over it.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import {
  rbox,
  ellip,
  disc,
  smin,
  smax,
  lump,
  roll,
  clamp,
  noise,
  rng,
  smooth,
  Pile,
  G,
  put,
  many,
  clay,
  stuff,
} from './model.js';

export const SHEET = { wide: 3, flat: 1.14, inked: 3.1 }; // how wide the paper is, where it starts to lie flat, and how much of it the machine has typed on

// the paper, seen from the side: up out of the roller, over, down to the table, and on. Returns points and how far along they are
const run = (long) => {
  const c = new T.CatmullRomCurve3(
      [
        [0.62, -0.62],
        [0.98, -0.66],
        [1.26, -0.45],
        [1.32, -0.05],
        [1.14, 0.32],
        [0.74, 0.62],
        [0.27, 0.86],
        [0.05, SHEET.flat],
        [0.035, SHEET.flat + 0.4],
      ].map(([y, z]) => new T.Vector3(0, y, z)),
      false,
      'centripetal',
    ),
    p = c.getSpacedPoints(46);
  for (let z = SHEET.flat + 0.7; z < SHEET.flat + long; z += 0.3)
    p.push(new T.Vector3(0, 0.035 + 0.01 * Math.sin(z * 2.3), z));
  return p;
};
function paper(long) {
  const p = run(long),
    nx = 10,
    P = [],
    U = [],
    I = [];
  let s = 0;
  p.forEach((q, i) => {
    if (i) s += q.distanceTo(p[i - 1]);
    for (let k = 0; k <= nx; k++) {
      const u = k / nx;
      P.push(
        (u - 0.5) * SHEET.wide,
        q.y + 0.012 * noise(u * 3, s * 1.2, 2) * (q.z < SHEET.flat ? 1 : 0.3),
        q.z,
      );
      U.push(u, 1 - s / SHEET.inked);
      if (i && k) {
        const a = i * (nx + 1) + k;
        I.push(a - 1, a, a - nx - 1, a - 1, a - nx - 1, a - nx - 2);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

export function desk({ stacked }) {
  const scene = G(null),
    r = rng(44),
    j = (a) => (r() - 0.5) * a;
  // the table: four broad boards, scrubbed for years
  const top = new Pile();
  for (let i = -5; i <= 4; i++)
    top.add(box(1.28, 0.12, 9.5, 0.02, 1), (i + 0.5) * 1.29, -0.06 + j(0.006), 0.6, 0, j(0.002));
  top.into(scene, stuff('wood', '#a9764a', { tone2: '#63401f', rough: 0.45, marble: 1, print: 0.9 }));

  // the machine, from behind. x: where it stands
  const m = G(scene, 0, 0, -0.35, 0, 0, 0, 'machine'),
    teal = clay('#2c7a78', { tone2: '#154a4c', marble: 0.5, gloss: 0.4, rough: 0.5, print: 1.3 }),
    cream = clay('cream', { gloss: 0.2 }),
    black = clay('black', { gloss: 0.5, tone2: '#2c2932' }),
    steel = stuff('metal', '#a9a59c', { rough: 0.32, metal: 1 });
  const hull = (x, y, z) => {
    const slope = 0.26 + 0.34 * smooth(-0.75, 0.05, z); // low where the keys are, high where the type is
    return smax(rbox(x, y - 0.32, z, 2.0 - 0.14 * y, 0.36, 0.78, 0.2), y - slope - 0.12, 0.12);
  };
  put(
    m,
    lump(
      (x, y, z) => smax(hull(x, y, z), -rbox(x, y - 0.75, z - 0.12, 1.5, 0.24, 0.26, 0.1), 0.05),
      [2.04, 0.4, 0.82],
      0.034,
      { seed: 700, thumbs: 26, deep: 0.025, wide: 0.2 },
      [0, 0.32, 0],
    ),
    teal,
  );
  put(
    m,
    lump((x, y, z) => rbox(x, y, z, 0.62, 0.1, 0.03, 0.05), [0.66, 0.13, 0.05], 0.022, {
      seed: 701,
      thumbs: 6,
      deep: 0.007,
      wide: 0.08,
    }),
    cream,
    0,
    0.3,
    0.785,
    -0.04,
  );
  for (const x of [-1.7, 1.7])
    for (const z of [-0.55, 0.6]) put(m, new T.CylinderGeometry(0.1, 0.12, 0.08, 14), black, x, 0.03, z);
  // the carriage runs from side to side: a roller, two knobs, a lever, a bar that holds the paper
  const car = G(m, 0, 0.72, -0.12, 0, 0, 0, 'carriage');
  put(
    car,
    new T.CylinderGeometry(0.13, 0.13, 3.9, 26).rotateZ(Math.PI / 2),
    clay('#26242b', { gloss: 0.25, print: 0.6 }),
    0,
    0,
    0,
    0,
    0,
    0,
    { live: true },
  );
  for (const s of [-1, 1]) {
    put(
      car,
      lump(
        (x, y, z) =>
          smax(Math.hypot(y, z) - 0.165 - 0.008 * Math.cos(Math.atan2(y, z) * 14), Math.abs(x) - 0.07, 0.03),
        [0.08, 0.18, 0.18],
        0.02,
        null,
      ),
      black,
      s * 2.1,
      0,
      0,
      0,
      0,
      0,
      { live: true },
    );
    put(
      car,
      new T.CylinderGeometry(0.03, 0.03, 0.22, 10).rotateZ(Math.PI / 2),
      steel,
      s * 1.98,
      0,
      0,
      0,
      0,
      0,
      { live: true },
    );
  }
  put(
    car,
    roll(
      [
        [1.8, 0.03, 0.02],
        [1.98, 0.24, 0.1],
        [2.1, 0.52, 0.16],
      ],
      0.036,
      { sides: 8, steps: 12, bumps: 0.02 },
    ),
    steel,
    0,
    0,
    0,
    0,
    0,
    0,
    { live: true },
  );
  put(
    car,
    new T.CylinderGeometry(0.018, 0.018, 3.7, 8).rotateZ(Math.PI / 2),
    steel,
    0,
    0.15,
    -0.02,
    0,
    0,
    0,
    { live: true },
  );
  // keys, on the far side, in rows that go up like steps
  const keys = [],
    rings = [];
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 11; i++) {
      const at = [(i - 5) * 0.235 + (k % 2) * 0.09, 0.36 + k * 0.085 - 0.06, -1.02 + k * 0.155, 0.3];
      keys.push([...at, j(0.3), 0, 1]);
      rings.push([...at, 0, 0, 1]);
    }
  many(
    m,
    lump((x, y, z) => disc(x, y, z, 0.083, 0.024, 0.02), [0.09, 0.03, 0.09], 0.02, {
      seed: 705,
      thumbs: 2,
      deep: 0.006,
      wide: 0.06,
    }),
    cream,
    keys,
  );
  many(m, new T.TorusGeometry(0.088, 0.011, 6, 20).rotateX(Math.PI / 2), steel, rings);
  put(m, box(2.6, 0.12, 0.72, 0.03, 1), black, 0, 0.2, -0.78, 0.45);
  // a letter's arm, on its way to the paper
  const arm = G(m, 0, 0.5, 0.1, 0, 0, 0, 'arm');
  put(arm, box(0.03, 0.34, 0.03, 0.006, 1), steel, 0, 0.17, 0, 0, 0, 0, { live: true });
  put(arm, box(0.09, 0.08, 0.05, 0.01, 1), steel, 0, 0.36, 0, 0, 0, 0, { live: true });

  // the paper
  const sheet = G(scene, 0, 0, 0, 0, 0, 0, 'paper');
  put(
    sheet,
    paper(stacked ? 7 : 6),
    stuff('card', '#efe5c9', { name: 'sheet', both: true, soft: 0.4 }),
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'sheet' },
  );

  // breakfast: a mug with a wisp of wool, a plate with toast, a pot of pencils
  const mug = G(scene, stacked ? 1.72 : -2.35, 0, stacked ? 0.3 : 1.35, 0, stacked ? 0.3 : 2.4, 0);
  put(
    mug,
    lump(
      (x, y, z) =>
        smin(
          smax(disc(x, y, z, 0.27, 0.25, 0.05), -disc(x, y - 0.06, z, 0.22, 0.24, 0.05), 0.02),
          Math.max(Math.hypot(Math.hypot(x - 0.28, y) - 0.14, z) - 0.042, 0.2 - x),
          0.03,
        ),
      [0.48, 0.28, 0.3],
      0.024,
      { seed: 710, thumbs: 9, deep: 0.012, wide: 0.09 },
      [0.09, 0, 0],
    ),
    clay('#d9962a', { tone2: '#8f5a14', gloss: 0.3 }),
    0,
    0.26,
    0,
  );
  put(
    mug,
    lump(
      (x, y, z) => disc(x, y, z, 0.225, 0.02, 0.01) + 0.006 * noise(x * 14, 1, z * 14),
      [0.24, 0.03, 0.24],
      0.024,
      null,
    ),
    clay('#3a1a0c', { tone2: '#5b2c14', gloss: 0, rough: 0.95, print: 0.2 }),
    0,
    0.42,
    0,
  );
  // the steam, three tufts of wool that get smaller
  for (const [x, y, k] of [
    [0.02, 0.58, 1],
    [0.09, 0.8, 0.72],
    [0.02, 0.97, 0.5],
  ])
    put(
      mug,
      lump(
        (a, b, c) =>
          Math.hypot(a, b * 1.1, c) -
          0.13 * k +
          0.05 * k * noise((a / k) * 13 + y * 9, (b / k) * 13, (c / k) * 13),
        [0.17 * k, 0.16 * k, 0.17 * k],
        0.026 * k,
        null,
      ),
      stuff('wool', '#f2ece0', { rough: 1, soft: 0.6 }),
      x,
      y,
      0,
      y * 3,
      y * 5,
      0,
      { ghost: true },
    );
  if (!stacked) {
    const plate = G(scene, -3.1, 0, 0.35, 0, 0.4, 0);
    put(
      plate,
      lump(
        (x, y, z) => {
          const q = Math.hypot(x, z);
          return Math.abs(y - 0.03 - 0.09 * smooth(0.3, 0.55, q)) - 0.022 + Math.max(0, q - 0.56) * 1.4;
        },
        [0.6, 0.09, 0.6],
        0.032,
        { seed: 712, thumbs: 8, deep: 0.007 },
        [0, 0.07, 0],
      ),
      clay('#e8e2d0', { tone2: '#b9c9c4', gloss: 0.5 }),
    );
    put(
      plate,
      lump(
        (x, y, z) =>
          smax(
            smin(rbox(x, y, z, 0.25, 0.05, 0.2, 0.05), ellip(x, y, z + 0.17, 0.28, 0.05, 0.11), 0.04),
            -(Math.hypot(x - 0.25, z - 0.2) - 0.13),
            0.02,
          ),
        [0.3, 0.07, 0.3],
        0.022,
        { seed: 713, thumbs: 7, deep: 0.01, wide: 0.08 },
      ),
      clay('#d59a52', { tone2: '#9c5f24' }),
      0,
      0.1,
      0,
      0.05,
      0.5,
      0.06,
    );
    put(
      plate,
      lump((x, y, z) => ellip(x, y, z, 0.13, 0.03, 0.1), [0.15, 0.05, 0.12], 0.018, {
        seed: 714,
        thumbs: 3,
        deep: 0.006,
      }),
      clay('#e8c04a', { gloss: 0.9 }),
      -0.02,
      0.17,
      -0.02,
      0,
      0.2,
      0.05,
    );
  }
  const pot = G(scene, stacked ? -1.75 : 2.75, 0, stacked ? 0.15 : -0.2);
  put(
    pot,
    lump(
      (x, y, z) => smax(disc(x, y, z, 0.24, 0.3, 0.04), -disc(x, y - 0.1, z, 0.19, 0.3, 0.03), 0.02),
      [0.27, 0.33, 0.27],
      0.026,
      { seed: 716, thumbs: 9, deep: 0.014, wide: 0.1 },
    ),
    clay('#b7411f', { tone2: '#6f1f10' }),
    0,
    0.3,
    0,
  );
  [
    ['#f3a63c', -0.1, 0.1, 0.14],
    ['#2f9088', 0.12, 0.02, -0.16],
    ['#efdfb8', 0.0, -0.12, 0.05],
    ['#d23a2a', 0.06, 0.12, -0.05],
  ].forEach(([tone, x, z, lean], i) => {
    const p = G(pot, x, 0.16, z, lean * 0.7, i, -lean * 1.4);
    put(p, new T.CylinderGeometry(0.036, 0.036, 0.95, 6), clay(tone, { print: 0.6 }), 0, 0.42, 0);
    put(p, new T.CylinderGeometry(0.004, 0.036, 0.11, 6), stuff('wood', '#e0bd84'), 0, 0.95, 0);
  });
  // balls of paper: first tries
  const ball = lump(
    (x, y, z) =>
      Math.hypot(x, y, z) -
      0.15 +
      0.05 * Math.abs(noise(x * 13, y * 13, z * 13)) +
      0.02 * noise(x * 26, y * 26, z * 26),
    [0.16, 0.16, 0.16],
    0.021,
    null,
  );
  many(
    scene,
    ball,
    stuff('paper', '#efe5c9'),
    (stacked
      ? [
          [1.78, 0.12, 1.5],
          [-1.8, 0.12, 2.4],
        ]
      : [
          [-1.85, 0.12, 2.5],
          [2.35, 0.12, 1.1],
          [-3.3, 0.12, 1.9],
          [2.9, 0.12, 2.3],
        ]
    ).map(([x, y, z], i) => [x, y, z, i, i * 2, i * 3, 0.85 + 0.12 * i]),
  );

  // the kitchen behind it: a window with rain on it, tiles, a shelf with a clock
  const wall = -3.4;
  put(
    scene,
    box(14, 7, 0.1, 0.01, 1),
    stuff('painted', '#d9c79a', { tone2: '#b99a5e', marble: 0.7, rough: 0.7 }),
    0,
    1.5,
    wall,
  );
  const tile = lump((x, y, z) => rbox(x, y, z, 0.265, 0.265, 0.04, 0.03), [0.28, 0.28, 0.06], 0.045, {
      seed: 720,
      thumbs: 3,
      deep: 0.007,
      lump: 0.01,
    }),
    tiles = [];
  for (let i = -10; i <= 10; i++)
    for (let k = 0; k < 4; k++)
      tiles.push([
        i * 0.555 + j(0.012),
        -1.0 + k * 0.555 + j(0.012),
        wall + 0.08,
        j(0.03),
        j(0.03),
        j(0.03),
        1,
        r() < 0.1 ? '#e3b04a' : ['#6fa79b', '#7db3a4', '#5f9a92'][Math.floor(r() * 3)],
      ]);
  many(scene, tile, clay('#ffffff', { tone2: '#cfe6d8', gloss: 0.55, rough: 0.45, print: 0.6 }), tiles);
  const win = G(scene, stacked ? -0.4 : -2.2, 2.55, wall + 0.1);
  put(win, box(2.5, 2.0, 0.02, 0.005, 1), stuff('glow', '#fff', { glow: [0.62, 0.8, 0.95] }));
  put(
    win,
    new T.PlaneGeometry(2.5, 2.0),
    stuff('film', '#fff', { gloss: 0.35, both: true, print: 3 }),
    0,
    0,
    0.05,
  );
  const bars = new Pile();
  for (const [a, b, w, h] of [
    [0, 1.05, 2.8, 0.13],
    [0, -1.05, 2.95, 0.15],
    [-1.3, 0, 0.13, 2.1],
    [1.3, 0, 0.13, 2.1],
    [0, 0, 0.08, 2],
    [0, 0.1, 2.5, 0.08],
  ])
    bars.add(box(w, h, 0.14, 0.02, 1), a, b, 0.05);
  bars.into(win, stuff('painted', '#efe3c4', { tone2: '#c8ab74', marble: 0.6 }));
  const drops = [];
  for (let i = 0; i < 60; i++)
    drops.push([j(2.3), j(1.8), 0.06, 0, 0, 0, [0.6 + r() * 0.6, 0.8 + r() * 1.8, 0.4]]);
  many(
    win,
    new T.SphereGeometry(0.022, 8, 6),
    stuff('clay', '#a9cbd6', { gloss: 2, rough: 0.2, print: 0, soft: 1 }),
    drops,
    { ghost: true },
  );
  put(
    scene,
    box(2.5, 0.08, 0.5, 0.02, 1),
    stuff('wood', '#8a5a34', { tone2: '#4c2c18' }),
    2.6,
    2.1,
    wall + 0.28,
  );
  put(
    scene,
    lump(
      (x, y, z) =>
        Math.min(
          smin(disc(x, z, y, 0.42, 0.14, 0.06), rbox(x, y + 0.42, z, 0.3, 0.07, 0.14, 0.04), 0.05),
          Math.hypot(x, y - 0.47, z) - 0.07,
        ),
      [0.46, 0.56, 0.2],
      0.03,
      { seed: 722, thumbs: 10, deep: 0.014 },
    ),
    clay('#c8412c', { tone2: '#7b150f' }),
    2.2,
    2.66,
    wall + 0.3,
  );
  put(
    scene,
    lump((x, y, z) => disc(x, z, y, 0.33, 0.02, 0.015), [0.35, 0.35, 0.03], 0.026, {
      seed: 723,
      thumbs: 4,
      deep: 0.004,
    }),
    cream,
    2.2,
    2.66,
    wall + 0.45,
  );
  new Pile()
    .add(box(0.03, 0.22, 0.02, 0.004, 1), 2.2, 2.76, wall + 0.48)
    .add(box(0.03, 0.16, 0.02, 0.004, 1), 2.26, 2.63, wall + 0.48, 0, 0, 1.1)
    .into(scene, black);
  for (const [x, s, tone] of [
    [2.95, 724, '#2e5f86'],
    [3.35, 725, '#e3b04a'],
  ])
    put(
      scene,
      lump(
        (a, b, c) => smin(disc(a, b, c, 0.17, 0.24, 0.04), disc(a, b - 0.26, c, 0.18, 0.035, 0.02), 0.01),
        [0.2, 0.31, 0.2],
        0.03,
        { seed: s, thumbs: 6 },
      ),
      clay(tone),
      x,
      2.4,
      wall + 0.3,
    );
  // a lamp on a bent arm
  const lamp = G(scene, stacked ? 1.62 : 2.55, 0, stacked ? -0.95 : -1.15);
  put(
    lamp,
    lump((x, y, z) => disc(x, y, z, 0.32, 0.06, 0.05), [0.35, 0.08, 0.35], 0.026, { seed: 730, thumbs: 6 }),
    clay('#c8412c', { gloss: 0.4 }),
    0,
    0.06,
    0,
  );
  put(
    lamp,
    roll(
      [
        [0, 0.05, 0],
        [0.18, 0.8, -0.1],
        [0.12, 1.5, -0.1],
        [-0.35, 1.95, 0.1],
        [-0.55, 1.86, 0.18],
      ],
      0.03,
      { sides: 8, steps: 30, bumps: 0.02 },
    ),
    steel,
  );
  const shade = G(lamp, -0.68, 1.75, 0.24, 0.35, -0.3, 0.45);
  put(
    shade,
    lump(
      (x, y, z) => {
        const R = 0.12 + 0.26 * clamp((0.2 - y) / 0.4);
        return smax(Math.abs(Math.hypot(x, z) - R) - 0.036, Math.abs(y) - 0.2, 0.02);
      },
      [0.44, 0.22, 0.44],
      0.023,
      { seed: 731, thumbs: 8, deep: 0.012 },
    ),
    clay('#c8412c', { gloss: 0.4 }),
    0,
    0,
    0,
    0,
    0,
    0,
    { ghost: true },
  );
  put(shade, new T.SphereGeometry(0.1, 14, 10), stuff('glow', '#fff', { glow: [14, 9.5, 4.6] }), 0, -0.05, 0);
  return scene;
}
