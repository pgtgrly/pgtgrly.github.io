/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the garage: one long passage of shelves with thousands of jars on them, and a light in one.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import {
  rbox,
  ellip,
  disc,
  smax,
  lump,
  roll,
  clamp,
  noise,
  rng,
  Pile,
  G,
  put,
  many,
  clay,
  stuff,
} from './model.js';

export const TIERS = [0.14, 0.86, 1.52, 2.16, 2.78, 3.38, 3.96],
  NEAR = 3.4,
  FAR = -19;
// a jar is thrown on a wheel: [radius, height] all the way up
const POTS = [
  [
    [0, 0],
    [0.13, 0],
    [0.155, 0.03],
    [0.165, 0.16],
    [0.16, 0.28],
    [0.12, 0.345],
    [0.105, 0.37],
    [0.125, 0.395],
    [0.12, 0.41],
    [0, 0.41],
  ],
  [
    [0, 0],
    [0.1, 0],
    [0.13, 0.02],
    [0.155, 0.12],
    [0.13, 0.27],
    [0.088, 0.36],
    [0.085, 0.43],
    [0.11, 0.455],
    [0.105, 0.47],
    [0, 0.47],
  ],
  [
    [0, 0],
    [0.14, 0],
    [0.16, 0.02],
    [0.16, 0.23],
    [0.14, 0.27],
    [0.13, 0.29],
    [0.145, 0.31],
    [0.14, 0.325],
    [0, 0.325],
  ],
];
const GLAZE = [
  '#7a3b1c',
  '#2d5057',
  '#8a6a34',
  '#53301f',
  '#3f5b45',
  '#a4552a',
  '#c9b68a',
  '#263a4a',
  '#6d2a20',
  '#94835c',
];
const pot = (k, round, away = 0) => {
  const g = new T.LatheGeometry(
      POTS[k]
        .filter((_, i) => !away || i % (away + 1) !== 1 || i === 1)
        .map(([x, y]) => new T.Vector2(Math.max(x, 0.0001), y)),
      round,
    ),
    A = g.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const x = A.getX(i),
      y = A.getY(i),
      z = A.getZ(i),
      s = 1 + 0.03 * noise(x * 9 + k, y * 12, z * 9);
    A.setXYZ(i, x * s, y, z * s);
  }
  g.computeVertexNormals();
  return g;
};
// a cloth over the neck, with a string round it
const cloth = (round) => {
  const g = new T.LatheGeometry(
      [
        [0.0001, 0.035],
        [0.08, 0.034],
        [0.108, 0.015],
        [0.112, -0.03],
        [0.108, -0.036],
        [0.13, -0.085],
      ].map(([x, y]) => new T.Vector2(x, y)),
      round,
    ),
    A = g.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const a = Math.atan2(A.getZ(i), A.getX(i)),
      low = clamp(-A.getY(i) / 0.08),
      s = 1 + 0.13 * low * Math.cos(a * 5);
    A.setXYZ(i, A.getX(i) * s, A.getY(i), A.getZ(i) * s);
  }
  g.computeVertexNormals();
  return g;
};
const top = (k) => POTS[k].at(-1)[1],
  neck = (k) => POTS[k].at(-2)[0];

export function cellar({ small }) {
  const scene = G(null),
    r = rng(21),
    j = (a) => (r() - 0.5) * a,
    // jars by how far away they are: near ones are rounder
    pots = [0, 1, 2].map(() => [[], [], []]),
    corks = [],
    cloths = [[], []],
    tags = [];
  for (const side of [-1, 1])
    TIERS.forEach((y, tier) => {
      for (let z = NEAR; z > FAR; z -= 0.375 + r() * 0.05) {
        if (side > 0 && tier === 2 && Math.abs(z + 1.35) < 0.36) continue; // the place of the one with the light
        if (r() < 0.035) continue; // somebody has taken this one
        const k = Math.floor(r() * 3),
          x = side * (1.72 + j(0.07)),
          s = 0.92 + r() * 0.22,
          turn = r() * 6.3,
          at = [x, y, z + j(0.05), j(0.05), turn, j(0.05), s, GLAZE[Math.floor(r() * GLAZE.length)]],
          away = z > (small ? -2.2 : -4) ? 0 : z > (small ? -7 : -10) ? 1 : 2,
          close = z > (small ? -5 : -7);
        pots[away][k].push(at);
        if (close || r() < 0.4)
          (r() < 0.6 ? corks : cloths[+(away > 0)]).push([
            x,
            y + top(k) * s,
            z,
            j(0.1),
            turn,
            j(0.1),
            [(neck(k) / 0.1) * s, s, (neck(k) / 0.1) * s],
            null,
          ]);
        if (close && r() < 0.75)
          tags.push([
            x - side * 0.168 * s,
            y + 0.17 * s,
            z,
            0,
            -side * 1.57 + j(0.3),
            j(0.16),
            s * (0.8 + r() * 0.4),
          ]);
      }
    });
  const glaze = { tone2: '#1c0f08', marble: 0.5, gloss: 0.22, rough: 0.6, print: 0.6, soft: 0.05 };
  for (let k = 0; k < 3; k++) {
    (small ? [10, 6, 5] : [16, 8, 5]).forEach((round, i) =>
      many(scene, pot(k, round, i), clay('#ffffff', { ...glaze, seed: 50 + k }), pots[i][k]),
    );
  }
  for (const l of [corks, ...cloths]) l.forEach((c) => c.pop());
  many(
    scene,
    new T.CylinderGeometry(0.1, 0.09, 0.09, 9, 1).translate(0, 0.03, 0),
    stuff('paper', '#b98a56', { rough: 0.9 }),
    corks,
  );
  // a cloth tied over the neck
  cloths.forEach(
    (l, i) =>
      l.length && many(scene, cloth(i ? 8 : small ? 13 : 20), stuff('paper', '#d8c7a0', { rough: 0.95 }), l),
  );
  // labels, each with a few lines nobody can read
  many(scene, new T.BoxGeometry(0.15, 0.1, 0.008), stuff('paper', '#e4d6ae', { rough: 0.8 }), tags);
  many(
    scene,
    new T.PlaneGeometry(0.09, 0.009).translate(0, 0, 0.0025),
    stuff('paper', '#33241a'),
    tags.flatMap((t) =>
      [0.02, -0.005, -0.028].map((d, i) => [
        t[0] - Math.sign(t[0]) * 0.005,
        t[1] + d * t[6],
        t[2],
        0,
        t[4],
        t[5],
        t[6] * (i === 2 ? 0.6 : 1),
      ]),
    ),
    { ghost: true },
  );

  // the shelves
  const wood = new Pile();
  for (const s of [-1, 1]) {
    for (const y of TIERS)
      for (let z = NEAR + 0.3; z > FAR; z -= 3.05)
        wood.add(box(0.62, 0.06, 3.03, 0.012, 1), s * 1.8 + j(0.02), y - 0.032, z - 1.5, 0, 0, j(0.008));
    for (let z = NEAR + 0.3; z > FAR; z -= 1.525)
      wood
        .add(box(0.09, 4.6, 0.09, 0.012, 1), s * 1.46, 2.25, z, 0, 0, j(0.006))
        .add(box(0.09, 4.6, 0.09, 0.012, 1), s * 2.1, 2.25, z);
  }
  wood.into(scene, stuff('wood', '#7a4d2c', { tone2: '#3d2313', rough: 0.55, marble: 1 }));
  put(scene, box(0.1, 5, 24, 0.01, 1), clay('#2a1d18', { print: 0.5 }), -2.25, 2.3, -7.6);
  put(scene, box(0.1, 5, 24, 0.01, 1), clay('#2a1d18', { print: 0.5 }), 2.25, 2.3, -7.6);

  // flagstones: slabs cut with a knife and laid by eye
  const slab = lump((x, y, z) => rbox(x, y, z, 0.47, 0.06, 0.36, 0.045), [0.5, 0.08, 0.4], 0.06, {
      seed: 501,
      thumbs: 9,
      deep: 0.02,
      lump: 0.02,
    }),
    floor = [];
  for (let k = 0; k < 31; k++)
    for (let i = -2; i <= 2; i++)
      floor.push([
        i * 0.97 + (k % 2) * 0.48 + j(0.04),
        -0.06 + j(0.02),
        NEAR + 0.6 - k * 0.75 + j(0.03),
        j(0.02),
        j(0.06) + (r() < 0.5 ? Math.PI : 0),
        j(0.02),
        1,
        ['#8d8577', '#7d7468', '#9a8f7c', '#736d66'][Math.floor(r() * 4)],
      ]);
  many(scene, slab, clay('#ffffff', { tone2: '#4d4034', marble: 0.6 }), floor);
  put(scene, box(5, 0.05, 26, 0.01, 1), clay('#241812', { print: 0.4 }), 0, -0.13, -7.6);
  // a vault of thick ribs overhead
  const rib = roll(
      [
        [-2.3, 3.7, 0],
        [-1.75, 4.75, 0],
        [0, 5.35, 0],
        [1.75, 4.75, 0],
        [2.3, 3.7, 0],
      ],
      0.17,
      { sides: 9, steps: 26, seed: 6 },
    ),
    ribs = [];
  for (let z = 1.9; z > FAR; z -= 3.05) ribs.push([0, 0, z]);
  many(scene, rib, clay('#6a5a4c', { tone2: '#2f241c' }), ribs);
  const vault = new T.CylinderGeometry(2.55, 2.55, 24, 20, 1, true, Math.PI / 2, Math.PI).rotateX(
    Math.PI / 2,
  );
  put(scene, vault, clay('#4b3b30', { tone2: '#241812', both: true, print: 1.4 }), 0, 2.85, -7.6);

  // the far end: steps up to a door, and the evening coming in
  const end = G(scene, 0, 0, FAR + 0.2);
  // panes, darker towards the bottom, and the bars between them
  const steps = new Pile();
  [
    [0.1, 0.17, 0.27],
    [0.22, 0.36, 0.55],
    [0.4, 0.66, 1.02],
    [0.5, 0.86, 1.36],
  ].forEach((glow, i) => {
    for (const s of [-1, 1])
      put(
        end,
        box(0.7, 0.62, 0.03, 0.01, 1),
        stuff('glow', '#fff', { glow: glow.map((c) => c * (s < 0 ? 0.82 : 1)) }),
        s * 0.36,
        1.5 + i * 0.66,
        -0.3,
      );
    steps.add(box(1.6, 0.07, 0.12, 0.015, 1), 0, 1.17 + i * 0.66, -0.24, 0, 0, 0.01 * (i % 2 ? 1 : -1));
  });
  steps.add(box(0.09, 2.7, 0.13, 0.015, 1), 0.01, 2.5, -0.22);
  for (let i = 0; i < 6; i++) steps.add(box(1.9, 0.19, 0.3, 0.03, 1), 0, 0.1 + i * 0.19, 1.6 - i * 0.3);
  steps
    .add(box(1.3, 5, 0.3, 0.03, 1), -1.45, 2.3, 0)
    .add(box(1.3, 5, 0.3, 0.03, 1), 1.45, 2.3, 0)
    .add(box(1.7, 1.6, 0.3, 0.03, 1), 0, 4.45, 0);
  steps.into(end, clay('#7a6d60', { tone2: '#3b2f27' }));

  // the jar with the light in it: glass, a lid with holes, and a warm lump inside
  const one = G(scene, 1.66, TIERS[2], -1.35, 0, 0, 0, 'one');
  const glass = new T.LatheGeometry(
    [
      [0.0001, 0.005],
      [0.13, 0.005],
      [0.16, 0.03],
      [0.168, 0.1],
      [0.166, 0.3],
      [0.14, 0.355],
      [0.12, 0.37],
      [0.12, 0.42],
    ].map(([x, y]) => new T.Vector2(x, y)),
    40,
  );
  put(one, glass, stuff('film', '#fff', { gloss: 0.05, both: true, print: 0.5 }));
  put(
    one,
    lump(
      (x, y, z) =>
        Math.max(
          disc(x, y, z, 0.135, 0.035, 0.02),
          0.012 -
            Math.min(Math.hypot(x, z), Math.hypot(Math.abs(x) - 0.06, z), Math.hypot(x, Math.abs(z) - 0.06)),
        ),
      [0.15, 0.05, 0.15],
      0.014,
      { seed: 510, thumbs: 4, deep: 0.006, wide: 0.06, lump: 0.004 },
    ),
    clay('#b9822e', { gloss: 0.4, rough: 0.45 }),
    0,
    0.44,
    0,
    0,
    0,
    0,
    { ghost: true },
  );
  const core = G(one, 0, 0.17, 0, 0, 0, 0, 'core');
  put(
    core,
    lump(
      (x, y, z) => ellip(x, y, z, 0.062, 0.075, 0.062) + 0.006 * noise(x * 30, y * 30, z * 30),
      [0.08, 0.09, 0.08],
      0.013,
      null,
    ),
    stuff('glow', '#fff', { glow: [13, 7.6, 2.6] }),
  );
  // one that Botch has taken down to look into
  const held = G(scene, 0, 0, 0, 0, 0, 0, 'held');
  put(held, pot(1, 22), clay('#2d5057', { ...glaze, seed: 51 }), 0, -0.2, 0, 0, 0, 0, { live: true });
  put(
    held,
    new T.CylinderGeometry(0.075, 0.075, 0.01, 16),
    clay('#0b0706', { print: 0 }),
    0,
    0.272,
    0,
    0,
    0,
    0,
    { live: true },
  );
  // a broom, for a floor that has never been swept
  put(
    scene,
    roll(
      [
        [-1.25, 0.05, 1.2],
        [-1.32, 1.9, 1.02],
      ],
      0.028,
      { sides: 8, bumps: 0.02 },
    ),
    stuff('wood', '#b98a4e', { marble: 0 }),
  );
  put(
    scene,
    lump(
      (x, y, z) =>
        smax(rbox(x, y, z, 0.2 - 0.25 * y, 0.17, 0.07, 0.04), -0.006 * Math.sin(x * 90) - 0.19 - y, 0.01),
      [0.28, 0.2, 0.1],
      0.024,
      { seed: 512, thumbs: 3 },
    ),
    clay('#d9b04a', { tone2: '#8f6a1c' }),
    -1.24,
    0.17,
    1.21,
    0.09,
    0.4,
    0,
  );
  return scene;
}
