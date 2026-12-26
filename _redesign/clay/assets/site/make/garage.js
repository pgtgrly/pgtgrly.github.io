/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The garage of the two: painted boards, a peg board with clay tools, jars, a tyre, a crate of lolly sticks for a table.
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
  clamp,
  noise,
  rng,
  Pile,
  many,
  G,
  put,
  clay,
  stuff,
} from './model.js';
import { stick, table, stand, card } from './bench.js';
import { bombLamp } from './lamp.js';

function room(scene) {
  const r = rng(8),
    j = (a) => (r() - 0.5) * a;
  // the floor: boards that were walked on
  const floor = new Pile();
  for (let i = -9; i <= 9; i++)
    for (let k = 0; k < 4; k++)
      floor.add(
        box(0.5, 0.08, 3.4, 0.014, 1),
        i * 0.512 + j(0.006),
        -0.042 + j(0.008),
        -3.4 + k * 3.42 + (i % 2) * 1.3 + j(0.02),
        j(0.003),
        j(0.004),
        j(0.01),
      );
  floor.into(scene, stuff('wood', '#8a5a34', { tone2: '#4c2c18', rough: 0.55, print: 1, marble: 1 }));
  // the wall: painted boards, sage above, dark green below, a rail between
  const low = new Pile(),
    high = new Pile();
  for (let i = -13; i <= 13; i++) {
    low.add(
      box(0.4, 1.5, 0.07, 0.016, 1),
      i * 0.408 + j(0.004),
      0.75,
      -2.62 + j(0.02),
      0,
      j(0.012),
      j(0.005),
    );
    high.add(
      box(0.4, 3.2, 0.06, 0.014, 1),
      i * 0.408 + j(0.004),
      3.1,
      -2.64 + j(0.016),
      0,
      j(0.012),
      j(0.004),
    );
  }
  low.into(scene, stuff('painted', '#1f5450', { tone2: '#123632', marble: 0.8, rough: 0.55 }));
  high.into(scene, stuff('painted', '#86a99b', { tone2: '#5f8379', marble: 0.7, rough: 0.62 }));
  new Pile()
    .add(box(11.5, 0.12, 0.13, 0.03, 3), 0, 1.5, -2.55)
    .add(box(11.5, 0.2, 0.08, 0.02, 2), 0, 0.1, -2.56)
    .into(scene, stuff('painted', '#efdfb8', { tone2: '#c8ab74', marble: 0.6 }));

  // the peg board and its tools, each over its own painted outline
  const peg = G(scene, 1.35, 2.22, -2.5);
  put(peg, box(1.9, 1.15, 0.05, 0.02, 2), stuff('paper', '#a9794a', { rough: 0.8 }));
  const steel = clay('#9aa3a6', { tone2: '#5e686c', rough: 0.42 }),
    red = clay('#b7291c', { tone2: '#7b150f' }),
    mustard = clay('#d9962a', { tone2: '#8f5a14' }),
    blue = clay('#2e5f86', { tone2: '#173a57' }),
    cream = clay('cream');
  put(
    peg,
    lump(
      (x, y, z) => {
        // a spanner
        let d = rod(x, y, z, [0, -0.3, 0], [0, 0.26, 0], 0.045, 0.05);
        d = smin(
          d,
          smax(ellip(x, y - 0.34, z, 0.13, 0.13, 0.06), -rbox(x, y - 0.43, z, 0.05, 0.1, 0.2, 0.02), 0.02),
          0.04,
        );
        return smin(d, smax(ring(x, z, y + 0.35, 0.075, 0.042), Math.abs(z) - 0.05, 0.02), 0.03);
      },
      [0.16, 0.5, 0.07],
      0.018,
      { seed: 101, thumbs: 6 },
    ),
    steel,
    -0.62,
    0,
    0.07,
    0,
    0,
    0.08,
  );
  put(
    peg,
    lump((x, y, z) => rod(x, y, z, [0, -0.36, 0], [0, 0.2, 0], 0.05, 0.038), [0.07, 0.45, 0.07], 0.018, {
      seed: 102,
      thumbs: 4,
    }),
    mustard,
    -0.16,
    0,
    0.08,
    0,
    0,
    -0.05,
  );
  put(
    peg,
    lump(
      (x, y, z) =>
        smin(
          rbox(x + 0.06, y, z, 0.13, 0.075, 0.07, 0.03),
          rbox(x - 0.12, y - 0.005, z, 0.09, 0.05 - 0.2 * Math.max(0, x - 0.1), 0.055, 0.02),
          0.03,
        ),
      [0.24, 0.1, 0.09],
      0.016,
      { seed: 103, thumbs: 4 },
    ),
    steel,
    -0.15,
    0.27,
    0.08,
    0,
    0,
    -0.05,
  );
  put(
    peg,
    lump(
      (x, y, z) =>
        smax(
          rbox(x, y, z, 0.32, 0.11 + 0.1 * x, 0.018, 0.012),
          -0.012 * Math.sin(x * 60) - 0.1 - 0.1 * x - y,
          0.01,
        ),
      [0.34, 0.17, 0.04],
      0.017,
      { seed: 104, thumbs: 3 },
    ),
    steel,
    0.42,
    0.18,
    0.07,
    0,
    0,
    0.05,
  );
  put(
    peg,
    lump(
      (x, y, z) => smax(rbox(x, y, z, 0.11, 0.14, 0.04, 0.04), -rbox(x, y, z, 0.045, 0.07, 0.2, 0.03), 0.02),
      [0.13, 0.16, 0.06],
      0.016,
      { seed: 105, thumbs: 4 },
    ),
    red,
    0.76,
    0.24,
    0.08,
  );
  for (const [x, s, m] of [
    [0.2, 106, red],
    [0.42, 107, blue],
    [0.64, 108, mustard],
  ]) {
    // screwdrivers
    put(
      peg,
      lump(
        (a, b, c) => rod(a, b, c, [0, 0, 0], [0, 0.13, 0], 0.045, 0.036),
        [0.06, 0.2, 0.06],
        0.016,
        { seed: s, thumbs: 3 },
        [0, 0.06, 0],
      ),
      m,
      x,
      -0.18,
      0.08,
    );
    put(
      peg,
      roll(
        [
          [x, -0.18, 0.08],
          [x, -0.42, 0.08],
        ],
        0.016,
        { sides: 8, bumps: 0.02 },
      ),
      clay('#a9a59c', { rough: 0.8, print: 0.3 }),
    );
  }
  // a shelf of jars and tins, and what they keep in them
  const shelf = G(scene, -1.55, 2.02, -2.4);
  new Pile()
    .add(box(2.7, 0.07, 0.42, 0.015, 2), 0, 0, 0)
    .add(box(0.06, 0.24, 0.34, 0.015, 2), -1.05, -0.14, -0.02)
    .add(box(0.06, 0.24, 0.34, 0.015, 2), 1.05, -0.14, -0.02)
    .into(shelf, stuff('wood', '#a87343', { tone2: '#5f3a1f' }));
  const tins = [red, cream, blue, mustard, clay('#4f7d5a', { tone2: '#2b4a34' }), red, cream, blue];
  let x = -1.2;
  tins.forEach((m, i) => {
    const R = 0.1 + r() * 0.055,
      H = 0.12 + r() * 0.12;
    x += R;
    put(
      shelf,
      lump(
        (a, b, c) => smin(disc(a, b, c, R, H, 0.035), disc(a, b - H, c, R * 1.06, 0.03, 0.02), 0.012),
        [R + 0.03, H + 0.05, R + 0.03],
        0.018,
        { seed: 120 + i, thumbs: 6, deep: 0.014, wide: 0.09 },
      ),
      m,
      x,
      0.035 + H,
      0.02 + j(0.05),
      0,
      r() * 6,
    );
    x += R + 0.035 + r() * 0.05;
  });
  // a window with the evening in it
  const win = G(scene, -3.05, 2.15, -2.5);
  put(win, box(1.02, 1.02, 0.03, 0.01, 2), stuff('glow', '#fff', { glow: [0.1, 0.2, 0.42] }), 0, 0, -0.03);
  // outside: a hill, a small house with a light on, and the moon
  put(
    win,
    lump(
      (x, y, z) =>
        smax(ellip(x, y, z, 0.62, 0.34, 0.05), Math.max(Math.abs(x + 0.12) - 0.49, 0.03 - y), 0.01),
      [0.62, 0.34, 0.06],
      0.02,
      { seed: 131, thumbs: 4 },
    ),
    stuff('glow', '#fff', { glow: [0.012, 0.035, 0.06] }),
    0.12,
    -0.52,
    0.0,
  );
  put(
    win,
    box(0.13, 0.13, 0.03, 0.01, 1),
    stuff('glow', '#fff', { glow: [0.03, 0.03, 0.05] }),
    0.2,
    -0.14,
    0.02,
  );
  put(win, box(0.045, 0.05, 0.02, 0.005, 1), stuff('glow', '#fff', { glow: [6, 3, 0.8] }), 0.2, -0.14, 0.04);
  put(
    win,
    new T.SphereGeometry(0.085, 20, 12).scale(1, 1, 0.2),
    stuff('glow', '#fff', { glow: [1.9, 1.75, 1.3] }),
    -0.26,
    0.27,
    0,
  );
  const bars = new Pile();
  for (const [a, b, w, h] of [
    [0, 0.52, 1.18, 0.1],
    [0, -0.52, 1.24, 0.11],
    [-0.54, 0, 0.1, 1.05],
    [0.54, 0, 0.1, 1.05],
    [0, 0, 0.055, 1],
    [0, 0, 1, 0.055],
  ])
    bars.add(box(w, h, 0.12, 0.02, 2), a, b, 0.03);
  bars.into(win, stuff('painted', '#efdfb8', { tone2: '#c8ab74', marble: 0.5 }));
  // small bulbs on a wire, right across
  const L = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24,
      q = (t * 3) % 1;
    L.push([-4.4 + t * 8.8, 3.12 - 0.3 * 4 * q * (1 - q), -2.1 + Math.sin(t * 9) * 0.08]);
  }
  put(
    scene,
    roll(L, 0.014, { sides: 6, steps: 140, bumps: 0, ends: false }),
    stuff('metal', '#2a2622', { rough: 0.6 }),
  );
  many(
    scene,
    new T.SphereGeometry(0.047, 12, 8),
    stuff('glow', '#fff', { glow: [11, 5.6, 1.7] }),
    L.filter((_, i) => i % 2).map(([a, b, c]) => [a, b - 0.07, c]),
  );

  // a tyre against the wall, a tool chest, a spare head light
  put(
    scene,
    lump(
      (x, y, z) =>
        smax(
          ring(x, y, z, 0.42, 0.17),
          -(Math.abs(Math.sin(Math.atan2(z, x) * 13)) * 0.05 + 0.55 - Math.hypot(x, z)) * 0 - 1,
          0.01,
        ) +
        0.012 * Math.sin(Math.atan2(z, x) * 26) * clamp((Math.hypot(x, z) - 0.45) * 9),
      [0.62, 0.19, 0.62],
      0.024,
      { seed: 140, thumbs: 9 },
    ),
    clay('black', { rough: 0.6, tone2: '#3a3740', marble: 0.5 }),
    -2.55,
    0.56,
    -2.15,
    1.35,
    0.25,
    0,
  );
  put(
    scene,
    lump((x, y, z) => disc(x, y, z, 0.3, 0.07, 0.05), [0.32, 0.09, 0.32], 0.02, { seed: 141, thumbs: 6 }),
    cream,
    -2.55,
    0.56,
    -2.13,
    1.35,
    0.25,
    0,
  );
  const chest = G(scene, 2.55, 0, -1.75, 0, -0.35, 0);
  for (let i = 0; i < 3; i++) {
    put(
      chest,
      lump((x, y, z) => rbox(x, y, z, 0.52, 0.17, 0.3, 0.05), [0.55, 0.2, 0.33], 0.024, {
        seed: 145 + i,
        thumbs: 9,
        deep: 0.018,
      }),
      red,
      j(0.02),
      0.18 + i * 0.345,
      i === 1 ? 0.1 : 0,
    );
    put(
      chest,
      lump((x, y, z) => rod(x, y, z, [-0.13, 0, 0], [0.13, 0, 0], 0.03, 0.03), [0.18, 0.05, 0.05], 0.014, {
        seed: 148 + i,
        thumbs: 3,
      }),
      mustard,
      0,
      0.18 + i * 0.345,
      i === 1 ? 0.43 : 0.33,
    );
  }
}

// the crate the lamp stands on
function crate(scene) {
  const p = new Pile(),
    r = rng(5),
    j = (a) => (r() - 0.5) * a,
    W = 1.02,
    D = 0.86,
    H = 0.4;
  for (let i = 0; i < 6; i++)
    p.add(
      stick(W + 0.1, 0.136),
      j(0.025),
      H - 0.03 + j(0.004),
      -D / 2 + 0.075 + i * 0.142,
      0,
      j(0.022),
      j(0.006),
    );
  for (const z of [-1, 1])
    for (let i = 0; i < 2; i++)
      p.add(
        stick(W + 0.02, 0.136),
        j(0.03),
        0.1 + i * 0.185,
        (z * D) / 2 + z * 0.01,
        Math.PI / 2,
        0,
        j(0.02),
      );
  for (const x of [-1, 1])
    for (let i = 0; i < 2; i++)
      p.add(
        stick(D - 0.02, 0.136).rotateY(Math.PI / 2),
        (x * W) / 2 - x * 0.03,
        0.1 + i * 0.185,
        0,
        0,
        0,
        Math.PI / 2,
      );
  p.into(scene, stuff('wood', '#d9ae74', { tone2: '#b3804a', rough: 0.62, print: 0.8 }));
}

export function garage() {
  const scene = G(null);
  room(scene);
  crate(scene);
  const lamp = bombLamp(0.42);
  lamp.position.set(0.02, 0.395, 0.02);
  lamp.rotation.set(0.02, -0.12, -0.035);
  scene.add(lamp);
  // the paint tin that Botch sits on
  const tin = clay('#5b7f8d', { tone2: '#34525f' });
  put(
    scene,
    lump(
      (x, y, z) =>
        smin(
          disc(x, y, z, 0.33, 0.24, 0.03),
          Math.min(disc(x, y - 0.235, z, 0.35, 0.025, 0.02), disc(x, y + 0.225, z, 0.345, 0.022, 0.02)),
          0.012,
        ),
      [0.37, 0.28, 0.37],
      0.019,
      { seed: 160, thumbs: 11, deep: 0.014 },
    ),
    tin,
    -1.12,
    0.265,
    -0.24,
  );
  put(
    scene,
    lump(
      (x, y, z) =>
        smax(
          disc(x, y, z, 0.337, 0.075 + 0.03 * noise(Math.atan2(z, x) * 1.7, 4, 1), 0.01),
          -disc(x, y, z, 0.322, 0.5, 0.01),
          0.004,
        ),
      [0.35, 0.12, 0.35],
      0.018,
      { seed: 161, thumbs: 4, deep: 0.006 },
    ),
    clay('#e9b13c', { tone2: '#c47b1b' }),
    -1.12,
    0.3,
    -0.24,
  );

  // what lies about: nuts, a bolt, an oil can, crumbs of clay
  const nut = (s) =>
    lump(
      (x, y, z) =>
        smax(
          Math.max(Math.abs(x), Math.abs(x * 0.5 + z * 0.866), Math.abs(x * 0.5 - z * 0.866)) - 0.09,
          Math.max(Math.abs(y) - 0.04, 0.045 - Math.hypot(x, z)),
          0.02,
        ),
      [0.12, 0.06, 0.12],
      0.009,
      { seed: s, thumbs: 4, deep: 0.007, wide: 0.05, lump: 0.005, slow: 6 },
    );
  const steel = clay('#8f989b', { tone2: '#5e686c', rough: 0.42 });
  put(scene, nut(210), steel, 0.36, 0.045, 0.98, 0, 0.4);
  put(scene, nut(211), clay('#c9892b', { tone2: '#8a5716' }), -0.28, 0.045, 1.22, 0, 0.9);
  put(scene, nut(212), steel, 1.72, 0.045, 0.62, 0, 0.2);
  put(
    scene,
    lump(
      (x, y, z) =>
        smin(
          rod(x, y, z, [-0.17, 0, 0], [0.17, 0, 0], 0.04, 0.04) + 0.005 * Math.sin(x * 110),
          rbox(x + 0.18, y, z, 0.045, 0.08, 0.08, 0.02),
          0.012,
        ),
      [0.25, 0.1, 0.1],
      0.01,
      { seed: 213, thumbs: 3, deep: 0.006, wide: 0.06, lump: 0.004 },
    ),
    steel,
    -0.62,
    0.075,
    1.12,
    0,
    0.5,
    0,
  );
  const crumbs = new Pile(),
    r = rng(77);
  for (let i = 0; i < 70; i++) {
    const a = 0.008 + r() * r() * 0.022;
    crumbs.add(
      new T.IcosahedronGeometry(a, 1).scale(1, 0.7, 1.2),
      (r() - 0.5) * 3.6,
      a * 0.55,
      0.45 + r() * 1.3,
      r() * 3,
      r() * 6,
      0,
    );
  }
  crumbs.into(scene, clay('#c2551f', { print: 0.3 }));
  // past the edge of the set: the table, the lamps, the box of mouths
  const out = G(scene, 0, 0, 0, 0, 0, 0, 'out');
  table(out, -0.085);
  stand(out, [-4.95, 4.75, 3.7], [0, 1.1, -0.2], 0.62);
  stand(out, [4.25, 3.9, -1.75], [0, 1.2, 0], 0.42);
  card(out, 2.1, -0.075, 5.1, -0.32);
  return scene;
}
