/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The village hall: a stage with a curtain that weighs a good deal, painted backdrops on battens, and a full house.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import {
  rbox,
  ellip,
  disc,
  ring,
  rod,
  smin,
  smax,
  lump,
  roll,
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

export const STAGE = 0.92, // how high the boards are
  WIDE = 3.15, // half of the opening
  TALL = 3.35; // from the boards to the arch

// a curtain: folds that are deep at the bottom and tied in at one place
function curtain(side, small) {
  const nx = small ? 56 : 84,
    ny = 34,
    g = new T.PlaneGeometry(1, 1, nx, ny),
    A = g.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const u = A.getX(i) + 0.5,
      v = A.getY(i) + 0.5, // 0 at the hem
      tie = Math.exp(-(((v - 0.36) / 0.13) ** 2)),
      wide = 1.6 * (1 - 0.55 * tie) * (0.86 + 0.14 * smooth(0.3, 1, v)),
      fold =
        Math.sin(u * 7 * Math.PI * 2 + Math.sin(v * 5) * 0.5) * (0.115 - 0.06 * tie) +
        0.03 * Math.sin(u * 17 * Math.PI + v * 3);
    A.setXYZ(
      i,
      side * (u * wide - 0.4),
      v * 3.9 + (v < 0.02 ? 0.02 * Math.sin(u * 40) : 0),
      fold + 0.02 * noise(u * 9, v * 6, side),
    );
  }
  if (side < 0)
    for (let i = 0, I = g.index; i < I.count; i += 3) {
      const a = I.getX(i);
      I.setX(i, I.getX(i + 1));
      I.setX(i + 1, a);
    }
  g.computeVertexNormals();
  return g;
}
// somebody from the village, seen from behind: a round back, a head, and one of four ways to wear hair or a hat
function person(k) {
  const f = (x, y, z) => {
    let d = smin(
      ellip(x, y - 0.22, z, 0.2 + 0.02 * k, 0.27, 0.16),
      ellip(x, y - 0.6, z, 0.145, 0.16, 0.145),
      0.06,
    );
    if (k === 0)
      d = Math.min(
        d,
        smin(ellip(x, y - 0.72, z, 0.16, 0.05, 0.16), ellip(x, y - 0.78, z, 0.07, 0.07, 0.07), 0.03),
      ); // a cap with a bobble
    if (k === 1) d = smin(d, ellip(x, y - 0.8, z + 0.02, 0.075, 0.075, 0.075), 0.025); // a bun
    if (k === 2)
      d = Math.min(d, disc(x, y - 0.7, z, 0.22, 0.018, 0.015), disc(x, y - 0.76, z, 0.12, 0.07, 0.04)); // a hat, which should be taken off
    if (k === 3)
      d = smin(
        d,
        Math.min(
          ellip(x - 0.13, y - 0.74, z, 0.05, 0.08, 0.035),
          ellip(x + 0.13, y - 0.74, z, 0.05, 0.08, 0.035),
        ),
        0.02,
      ); // ears
    return d;
  };
  return lump(
    f,
    [0.26, 0.47, 0.24],
    0.033,
    { seed: 600 + k, thumbs: 8, deep: 0.016, wide: 0.09, lump: 0.012 },
    [0, 0.43, 0],
  );
}

export function hall({ small, stacked, talks }) {
  const scene = G(null),
    r = rng(33),
    j = (a) => (r() - 0.5) * a,
    red = clay('#a3201f', { tone2: '#5c0f14', marble: 0.6, print: 1.3, gloss: 0.12, both: true }),
    gold = clay('#d99a34', { tone2: '#8c5415', gloss: 0.35, rough: 0.5 });
  // the boards, and the front of the stage
  const boards = new Pile();
  for (let i = -10; i <= 10; i++)
    boards.add(
      box(0.4, 0.07, 4.4, 0.012, 1),
      i * 0.41 + j(0.005),
      STAGE - 0.035 + j(0.005),
      -1.4,
      0,
      j(0.003),
    );
  boards.into(scene, stuff('wood', '#b5824c', { tone2: '#6e4424', rough: 0.42, marble: 1 }));
  put(
    scene,
    box(8.8, STAGE - 0.08, 0.1, 0.01, 1),
    stuff('painted', '#214a52', { tone2: '#12303a', marble: 0.8 }),
    0,
    STAGE / 2 - 0.04,
    0.74,
  );
  const trim = new Pile().add(box(8.9, 0.11, 0.17, 0.03, 2), 0, STAGE - 0.02, 0.78);
  for (let i = -5; i <= 5; i++)
    trim.add(box(0.07, STAGE - 0.1, 0.06, 0.02, 1), i * 0.82, STAGE / 2 - 0.05, 0.8);
  trim.into(scene, stuff('painted', '#efdfb8', { tone2: '#c8ab74', marble: 0.6 }));
  // footlights: shells with a bulb behind each, facing the stage
  const shell = new T.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)
      .rotateX(Math.PI / 2)
      .scale(1, 1, 0.7),
    lights = [-2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55].map((x) => [x, STAGE + 0.1, 0.72, 0.35, 0, 0]);
  many(scene, shell, stuff('metal', '#c79a54', { rough: 0.4, both: true }), lights, { ghost: true });
  many(
    scene,
    new T.SphereGeometry(0.05, 10, 8),
    stuff('glow', '#fff', { glow: [12, 7, 2.8] }),
    lights.map(([x, y, z]) => [x, y + 0.02, z - 0.06]),
  );

  // the arch: a flat piece of card, cut out and painted, with rolls of gold clay along the edge
  const S = new T.Shape();
  S.moveTo(-14, 0)
    .lineTo(-14, 9)
    .lineTo(8, 9)
    .lineTo(8, 0)
    .lineTo(WIDE, 0)
    .lineTo(WIDE, TALL - 0.75);
  S.absarc(WIDE - 0.75, TALL - 0.75, 0.75, 0, Math.PI / 2, false);
  S.lineTo(-WIDE + 0.75, TALL);
  S.absarc(-WIDE + 0.75, TALL - 0.75, 0.75, Math.PI / 2, Math.PI, false);
  S.lineTo(-WIDE, 0).lineTo(-14, 0);
  put(
    scene,
    new T.ExtrudeGeometry(S, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }),
    stuff('painted', '#2b5f63', { tone2: '#173b42', marble: 0.8 }),
    0,
    STAGE,
    0.42,
  );
  const edge = (o) => {
      const p = [
        [-WIDE - o, 0],
        [-WIDE - o, 1.4],
        [-WIDE - o, TALL - 0.75],
      ];
      for (let i = 1; i <= 5; i++)
        p.push([
          -WIDE + 0.75 - (0.75 + o) * Math.cos((i / 5) * 1.57),
          TALL - 0.75 + (0.75 + o) * Math.sin((i / 5) * 1.57),
        ]);
      return [
        ...p,
        [-1.2, TALL + o],
        [0, TALL + o],
        ...p
          .toReversed()
          .map(([x, y]) => [-x, y])
          .toSpliced(0, 0, [1.2, TALL + o]),
      ];
    },
    along = (o, y) => edge(o).map(([a, b]) => [a, b + STAGE, y]);
  put(scene, roll(along(0.07, 0.56), 0.085, { sides: 10, steps: 96, seed: 8 }), gold);
  put(scene, roll(along(0.33, 0.55), 0.04, { sides: 8, steps: 96, seed: 9 }), clay('cream'));
  // a shell over the middle, and buttons of clay round the arch
  put(
    scene,
    lump(
      (x, y, z) =>
        smax(
          ellip(x, y, z, 0.62, 0.46, 0.16) + 0.03 * Math.cos(Math.atan2(x, y + 0.42) * 17),
          -0.3 - y,
          0.03,
        ),
      [0.66, 0.5, 0.2],
      0.026,
      { seed: 620, thumbs: 9, deep: 0.012 },
    ),
    gold,
    0,
    STAGE + TALL + 0.42,
    0.6,
  );
  const buttons = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) buttons.push([s * (WIDE + 0.2), STAGE + 0.35 + i * 0.44, 0.58]);
  for (let i = 1; i < 7; i++)
    for (const s of [-1, 1]) buttons.push([s * (0.5 + i * 0.33), STAGE + TALL + 0.2, 0.58]);
  many(scene, new T.SphereGeometry(0.062, 12, 8).scale(1, 1, 0.6), clay('#c8412c', { print: 0.4 }), buttons);

  // curtains, a valance in five swags, ropes with a tassel
  for (const s of [-1, 1]) {
    const c = G(scene, s * WIDE, STAGE - 0.02, 0.08, 0, 0, 0, s < 0 ? 'curtainL' : 'curtainR');
    put(c, curtain(-s, small), red);
    put(
      c,
      roll(
        [
          [-s * 0.34, 1.4, -0.04],
          [-s * 0.3, 1.34, 0.2],
          [s * 0.05, 1.38, 0.24],
          [s * 0.4, 1.55, 0.05],
        ],
        0.05,
        { sides: 8, steps: 22 },
      ),
      gold,
    );
  }
  const swag = lump(
    (x, y, z) => {
      const a = Math.abs(x) / 0.72,
        low = -0.52 * (1 - a * a);
      return smax(
        Math.abs(z - 0.05 * Math.sin((y - low * 0.9) * 26 + 3 * a * a)) - 0.05,
        Math.max(y, low - y, Math.abs(x) - 0.74),
        0.03,
      );
    },
    [0.76, 0.29, 0.13],
    0.024,
    { seed: 630, thumbs: 6, deep: 0.01 },
    [0, -0.27, 0],
  );
  many(
    scene,
    swag,
    red,
    [-2.72, -1.36, 0, 1.36, 2.72].map((x, i) => [x, STAGE + TALL + 0.1, 0.24 + (i % 2) * 0.05]),
  );

  // the backdrops, each on a batten. They hang up in the dark until they are wanted
  const cloth = new T.PlaneGeometry(6.0, 3.5, 24, 14),
    P = cloth.attributes.position;
  for (let i = 0; i < P.count; i++)
    P.setZ(i, 0.035 * Math.sin(P.getX(i) * 2.1 + P.getY(i) * 0.8) + 0.02 * noise(P.getX(i), P.getY(i), 5));
  cloth.computeVertexNormals();
  for (let i = 0; i < Math.max(1, talks); i++) {
    const g = G(scene, 0, STAGE + 1.76, -2.25 - i * 0.09, 0, 0, 0, `drop${i}`);
    put(g, cloth, stuff('card', '#d8c49a', { name: `drop${i}`, both: true }), 0, 0, 0, 0, 0, 0, {
      name: 'cloth',
      live: true,
    });
    put(
      g,
      box(6.3, 0.09, 0.09, 0.02, 1),
      stuff('wood', '#c69a60', { tone2: '#8a5c30' }),
      0,
      1.78,
      0,
      0,
      0,
      0,
      { live: true },
    );
    put(
      g,
      box(6.2, 0.06, 0.06, 0.02, 1),
      stuff('wood', '#c69a60', { tone2: '#8a5c30' }),
      0,
      -1.76,
      0.02,
      0,
      0,
      0,
      { live: true },
    );
  }
  put(scene, box(11, 7, 0.1, 0.01, 1), clay('#0d1013', { print: 0.3 }), 0, 3.4, -3.6);

  // on the stage: a stand for the notes, a glass of water, and a microphone that is too low
  const desk = G(scene, stacked ? -1.86 : -2.62, STAGE, -0.1, 0, 0.5, 0);
  put(
    desk,
    lump(
      (x, y, z) =>
        smin(
          rbox(x, y - 0.95, z + (y - 0.95) * 0.6, 0.31, 0.035, 0.22, 0.03),
          smin(
            rod(x, y, z, [0, 0.06, 0], [0, 0.92, 0], 0.055, 0.045),
            disc(x, y - 0.03, z, 0.21, 0.035, 0.03),
            0.05,
          ),
          0.05,
        ),
      [0.35, 0.57, 0.3],
      0.028,
      { seed: 640, thumbs: 9 },
      [0, 0.55, 0],
    ),
    clay('#5b3420', { tone2: '#2c160c' }),
  );
  put(desk, box(0.36, 0.012, 0.25, 0.004, 1), stuff('paper', '#f3ead0'), 0, 1.01, 0.02, 0.5, 0.06, 0);
  // the pointer: a lolly stick with a pressed end
  put(
    scene,
    roll(
      [
        [0, 0, 0],
        [0, 0.62, 0],
        [0, 1.15, 0],
      ],
      0.02,
      { sides: 7, steps: 10, bumps: 0.02 },
    ),
    stuff('wood', '#e0bd84', { tone2: '#b88a50' }),
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'pointer', live: true },
  );
  // a pulley for the rope that Fetch pulls
  put(
    scene,
    lump(
      (x, y, z) => smax(ring(x, z, y, 0.1, 0.045), Math.hypot(x, y) - 0.15, 0.02),
      [0.16, 0.16, 0.06],
      0.018,
      { seed: 641, thumbs: 3, deep: 0.005 },
    ),
    clay('#8f989b'),
    stacked ? 1.62 : 2.5,
    STAGE + TALL - 0.42,
    -0.35,
    0,
    1.57,
    0,
  );

  // the house is full
  const who = [0, 1, 2, 3].map(person),
    coats = ['#3f5b45', '#2d5057', '#7a3b1c', '#8a6a34', '#53405a', '#a4552a', '#3a4a66', '#6d2a20'];
  for (let k = 0; k < 3; k++) {
    const all = [[], [], [], []];
    for (let i = 0; i < 9 + k; i++) {
      const x = (i - (8 + k) / 2) * 0.74 + j(0.16);
      if (k === 0 && Math.abs(x) < 0.3) continue;
      all[Math.floor(r() * 4)].push([
        x,
        0.32 - k * 0.12 + j(0.08),
        2.35 + k * 0.98 + j(0.1),
        j(0.1),
        j(0.6),
        j(0.16),
        0.92 + r() * 0.2,
        coats[Math.floor(r() * coats.length)],
      ]);
    }
    const g = G(scene, 0, 0, 0, 0, 0, 0, `row${k}`);
    all.forEach(
      (list, n) =>
        list.length &&
        many(g, who[n], clay('#ffffff', { tone2: '#d8b98a', marble: 0.3, seed: 60 + n }), list, {
          live: true,
        }),
    );
    put(
      scene,
      box(9.6, 0.09, 0.34, 0.02, 1),
      stuff('wood', '#7a4d2c', { tone2: '#3d2313' }),
      0,
      0.28 - k * 0.12,
      2.35 + k * 0.98,
    );
  }
  put(
    scene,
    box(12, 0.1, 7, 0.01, 1),
    stuff('wood', '#5a3a22', { tone2: '#2c190d', rough: 0.5 }),
    0,
    -0.1,
    4.2,
  );
  return scene;
}
