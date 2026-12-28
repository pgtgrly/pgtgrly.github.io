/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's shop window. It stands on a cake stand, and every turn of the stand is the next of the studio's apps:
// its sign is painted anew, and its picture is cut out of clay and stood in the window.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { GLYPH, distance } from '../kit/strokes.js';
import {
  rbox,
  ellip,
  disc,
  rod,
  smin,
  smax,
  lump,
  bake,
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
import { toys } from './toys.js';
import { bombLamp } from './lamp.js';

export const TOP = 1.16, // how high the stand is
  TILE = 0.31,
  CRANK = { wide: [2.02, 0.55], phone: [0.92, 1.75] };

// how far from the edge of a drawing made of closed lines, less than 0 inside it
const cut = (loops) => {
  const E = [];
  for (const l of loops) l.forEach((p, i) => E.push([...p, ...l[(i + 1) % l.length]]));
  return (x, y) => {
    let d = 1e9,
      odd = false;
    for (const [a, b, c, e] of E) {
      const X = c - a,
        Y = e - b,
        t = clamp(((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1e-9));
      d = Math.min(d, (x - a - X * t) ** 2 + (y - b - Y * t) ** 2);
      if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) odd = !odd;
    }
    return (odd ? -1 : 1) * Math.sqrt(d);
  };
};
// a tile with a letter on it, both of clay
function tile(parent, letter, i, x, size) {
  const g = G(parent, x, TOP + (TILE / 2) * size + 0.005, 1.5, 0, 0, 0, `tile${i}`),
    [w, strokes] = GLYPH[letter] ?? GLYPH.A,
    far = distance(strokes.map((s) => s.map(([a, b]) => [(a - w / 2) * 0.17, (b - 0.5) * 0.15])));
  g.scale.setScalar(size);
  put(
    g,
    lump(
      (a, b, c) => rbox(a, b, c, TILE / 2, TILE / 2, 0.075, 0.045),
      [TILE / 2 + 0.01, TILE / 2 + 0.01, 0.09],
      0.017,
      { seed: 800 + i, thumbs: 6, deep: 0.01, wide: 0.08 },
    ),
    clay('#f1dcae', { tone2: '#cfa55e', seed: i + 3 }),
    0,
    0,
    0,
    0,
    0,
    0,
    { live: true },
  );
  put(
    g,
    lump((a, b, c) => smax(far(a, b) - 0.024, Math.abs(c) - 0.026, 0.016), [0.13, 0.12, 0.03], 0.0085, {
      seed: 820 + i,
      thumbs: 3,
      deep: 0.004,
      wide: 0.05,
      lump: 0.004,
      slow: 7,
    }),
    clay(['#b83a10', '#1d6a68', '#9c3a12'][i % 3]),
    0,
    0,
    0.085,
    0,
    0,
    0,
    { live: true },
  );
}
// a small guest who belongs to one of the apps
function penguin(parent) {
  const g = G(parent, 0, 0, 0, 0, 0, 0, 'guest'),
    navy = clay('#20303f', { tone2: '#3b5268', gloss: 0.25 }),
    live = { live: true };
  put(
    g,
    lump(
      (x, y, z) =>
        smin(ellip(x, y - 0.2, z, 0.16, 0.2, 0.145), ellip(x, y - 0.4, z, 0.125, 0.12, 0.12), 0.06),
      [0.18, 0.27, 0.17],
      0.018,
      { seed: 840, thumbs: 6, deep: 0.01, wide: 0.08 },
      [0, 0.27, 0],
    ),
    navy,
    0,
    0,
    0,
    0,
    0,
    0,
    live,
  );
  put(
    g,
    lump(
      (x, y, z) =>
        smin(
          ellip(x, y - 0.18, z - 0.06, 0.115, 0.155, 0.1),
          ellip(x, y - 0.4, z - 0.05, 0.09, 0.075, 0.085),
          0.03,
        ),
      [0.13, 0.24, 0.12],
      0.016,
      { seed: 841, thumbs: 4, deep: 0.006, wide: 0.07 },
      [0, 0.27, 0.06],
    ),
    clay('#f4ead0'),
    0,
    0,
    0,
    0,
    0,
    0,
    live,
  );
  put(
    g,
    lump(
      (x, y, z) => smax(rod(x, y, z, [0, 0, 0], [0, -0.01, 0.075], 0.036, 0.008), Math.abs(y) - 0.026, 0.01),
      [0.045, 0.04, 0.09],
      0.0095,
      null,
    ),
    clay('#efa335', { gloss: 0.3 }),
    0,
    0.395,
    0.125,
    0,
    0,
    0,
    live,
  );
  for (const s of [-1, 1]) {
    put(
      g,
      new T.SphereGeometry(0.0165, 10, 8),
      clay('black', { gloss: 1.4 }),
      s * 0.047,
      0.435,
      0.118,
      0,
      0,
      0,
      live,
    );
    put(
      g,
      lump((x, y, z) => ellip(x, y, z, 0.03, 0.12, 0.07), [0.04, 0.13, 0.08], 0.0145, {
        seed: 843 + s,
        thumbs: 2,
        deep: 0.004,
      }),
      navy,
      s * 0.165,
      0.22,
      0,
      0,
      0,
      s * 0.45,
      live,
    );
    put(
      g,
      lump((x, y, z) => ellip(x, y, z, 0.055, 0.022, 0.075), [0.07, 0.03, 0.09], 0.0125, null),
      clay('#efa335'),
      s * 0.07,
      0.015,
      0.07,
      0,
      s * 0.3,
      0,
      live,
    );
  }
}

export function shop({ stacked, tiles, marks, guest, motions }) {
  const scene = G(null),
    r = rng(55),
    j = (a) => (r() - 0.5) * a,
    live = { live: true };
  // a sheet of paper, bent up behind: no corner, no horizon
  const cove = new T.PlaneGeometry(40, 34, 1, 60),
    A = cove.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const s = A.getY(i) + 17, // along the paper, from the front edge
      R = 4,
      flat = 17.5,
      a = clamp((s - flat) / (R * 1.5708)) * 1.5708;
    A.setXYZ(
      i,
      A.getX(i),
      s < flat ? 0 : R - R * Math.cos(a) + Math.max(0, s - flat - R * 1.5708),
      14 - Math.min(s, flat) - (s > flat ? R * Math.sin(a) : 0),
    );
  }
  cove.computeVertexNormals();
  put(scene, cove, stuff('paper', '#8fc7bd', { rough: 0.9 }));
  // hills and clouds cut out of paper, one behind the other
  const hills = [
    ['#6fb0a6', -5.0, 2.0, 9],
    ['#4d938c', -4.2, 1.35, 11],
    ['#f0b36a', -4.6, 2.9, 1],
  ];
  hills.forEach(([tone, z, tall, n], i) => {
    const s = new T.Shape().moveTo(-11, 0);
    if (n === 1) {
      const c = new T.Shape();
      c.absarc(stacked ? -1.6 : 3.4, stacked ? 5.6 : 4.3, 0.8, 0, Math.PI * 2);
      put(
        scene,
        new T.ExtrudeGeometry(c, { depth: 0.03, bevelEnabled: false, curveSegments: 20 }),
        stuff('paper', tone),
        0,
        0,
        z,
      );
      return;
    }
    for (let k = 0; k <= 60; k++) {
      const x = -11 + (k / 60) * 22;
      s.lineTo(x, tall * (0.62 + 0.38 * Math.sin(x * 0.62 + i * 2.4) + 0.12 * Math.sin(x * 1.9 + i)));
    }
    s.lineTo(11, 0).lineTo(-11, 0);
    put(scene, new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), stuff('paper', tone), 0, 0, z);
  });

  // the stand: a foot, a stem, a plate with a wavy edge. The plate turns
  const china = clay('#efe6d2', { tone2: '#c9d5cb', gloss: 0.75, rough: 0.5, marble: 0.2 });
  put(
    scene,
    lump(
      (x, y, z) =>
        smin(
          smin(
            disc(x, y - 0.07, z, 0.95, 0.07, 0.06),
            Math.hypot(x, z) -
              0.17 -
              0.12 * Math.cos(y * 7) -
              0.5 * Math.max(0, 0.35 - y) ** 2 -
              0.5 * Math.max(0, y - 0.8),
            0.14,
          ),
          disc(x, y - 0.5, z, 0.3, 0.05, 0.05),
          0.1,
        ) +
        Math.max(0, y - 1.05) * 2,
      [0.98, 0.56, 0.98],
      0.045,
      { seed: 860, thumbs: 16, deep: 0.016 },
      [0, 0.54, 0],
    ),
    china,
  );
  const turn = G(scene, 0, 0, 0, 0, 0, 0, 'turn');
  const R = 2.12;
  put(
    turn,
    lump(
      (x, y, z) => {
        const a = Math.atan2(z, x),
          q = Math.hypot(x, z),
          edge = R + 0.045 * Math.cos(a * 22);
        return smin(
          smax(Math.abs(y) - 0.07, q - edge, 0.05),
          Math.hypot(q - edge + 0.04, y + 0.02) - 0.095,
          0.04,
        );
      },
      [R + 0.13, 0.14, R + 0.13],
      0.046,
      { seed: 861, thumbs: 26, deep: 0.014 },
    ),
    china,
    0,
    TOP - 0.06,
    0,
    0,
    0,
    0,
    live,
  );

  // the shop
  const house = G(turn, 0, TOP, -0.15),
    wall = clay('#e25a1c', { name: 'wall', tone2: '#b83a10', marble: 0.5, print: 1.2 }),
    cream = clay('#f3e6c6', { tone2: '#d3b57c' }),
    pale = stuff('wood', '#d9ae74', { tone2: '#a87437' }),
    W = 1.45,
    H = 2.15;
  put(
    house,
    lump(
      (x, y, z) => {
        let d = rbox(x, y, z, W, H / 2, 0.16, 0.06);
        d = smax(d, -rbox(x + 0.42, y - 0.02, z, 0.78, 0.5, 1, 0.07), 0.02); // the window
        return smax(d, -rbox(x - 0.93, y + 0.4, z, 0.31, 0.76, 1, 0.1), 0.02); // the door
      },
      [W + 0.02, H / 2 + 0.02, 0.18],
      0.04,
      { seed: 870, thumbs: 30, deep: 0.022 },
    ),
    wall,
    0,
    H / 2,
    0,
    0,
    0,
    0,
    live,
  );
  const frame = (x, y, w, h, t = 0.055) => {
    const p = new Pile();
    for (const s of [-1, 1])
      p.add(box(w + t * 2, t * 1.6, 0.12, 0.025, 2), x, y + s * h, 0.17).add(
        box(t * 1.6, h * 2, 0.12, 0.025, 2),
        x + s * w,
        y,
        0.17,
      );
    return p;
  };
  frame(-0.42, H / 2 + 0.02, 0.78, 0.5)
    .add(box(1.76, 0.08, 0.3, 0.03, 2), -0.42, H / 2 - 0.53, 0.26)
    .into(house, stuff('painted', '#f3e6c6', { tone2: '#d3b57c', marble: 0.5 }), live);
  // behind the glass: a lit box with room for one thing
  put(
    house,
    box(1.62, 1.06, 0.04, 0.01, 1),
    stuff('glow', '#fff', { glow: [1.25, 0.84, 0.43] }),
    -0.42,
    H / 2 + 0.02,
    -0.42,
    0,
    0,
    0,
    live,
  );
  put(house, box(1.6, 0.05, 0.6, 0.01, 1), pale, -0.42, H / 2 - 0.49, -0.12, 0, 0, 0, live);
  marks.forEach((loops, i) => {
    const far = cut(loops),
      g = G(house, -0.42, H / 2 - 0.05, 0.0, 0, 0, 0, `mark${i}`);
    put(
      g,
      lump(
        (x, y, z) => smax(far(x / 0.8, y / 0.8) * 0.8 - 0.01, Math.abs(z) - 0.085, 0.05),
        [0.43, 0.43, 0.1],
        0.0175,
        { seed: 880 + i, thumbs: 13, deep: 0.012, wide: 0.1, lump: 0.008 },
      ),
      clay({ attract: '#c62519', orbit: '#45308a', pour: '#00779c' }[motions[i]] ?? '#e25a1c', {
        name: `mark${i}`,
        tone2: { attract: '#ec7241', orbit: '#9951b5', pour: '#00ada3' }[motions[i]] ?? '#f3a63c',
        marble: 0.5,
      }),
      0,
      0,
      0,
      0,
      0,
      0,
      live,
    );
  });
  put(
    house,
    new T.PlaneGeometry(1.56, 1),
    stuff('film', '#fff', { gloss: 0.035, both: true, print: 0.8 }),
    -0.42,
    H / 2 + 0.02,
    0.13,
  );
  // the door, a handle, a mat
  const door = G(house, 0.93, 0.72, 0.03);
  put(
    door,
    lump(
      (x, y, z) =>
        smax(
          rbox(x, y, z, 0.29, 0.72, 0.06, 0.07),
          -Math.min(
            smax(Math.hypot(x, y - 0.33) - 0.17, 0.04 - Math.abs(z), 0.02),
            smax(rbox(x, y + 0.36, z, 0.18, 0.22, 1, 0.05), 0.045 - Math.abs(z), 0.02),
          ),
          0.02,
        ),
      [0.31, 0.74, 0.08],
      0.03,
      { seed: 890, thumbs: 11, deep: 0.013 },
    ),
    clay('#1d6a68', { name: 'door', tone2: '#134443' }),
    0,
    0,
    0,
    0,
    0,
    0,
    live,
  );
  put(
    door,
    new T.CircleGeometry(0.17, 20),
    stuff('glow', '#fff', { glow: [1.5, 1, 0.5] }),
    0,
    0.33,
    0.045,
    0,
    0,
    0,
    live,
  );
  put(
    door,
    new T.SphereGeometry(0.04, 12, 8),
    clay('#d99a34', { gloss: 0.6 }),
    -0.22,
    0.02,
    0.1,
    0,
    0,
    0,
    live,
  );
  put(
    turn,
    lump((x, y, z) => rbox(x, y, z, 0.34, 0.02, 0.17, 0.02), [0.36, 0.03, 0.19], 0.026, {
      seed: 891,
      thumbs: 5,
      deep: 0.007,
    }),
    clay('#8a6a34'),
    0.93,
    TOP + 0.02,
    0.25,
    0,
    0.06,
    0,
    live,
  );
  // an awning in stripes, each a strip of clay with a round end
  const strip = lump(
      (x, y, z) => {
        const drop = smax(
            Math.abs(z - 0.62) - 0.032,
            Math.max(-0.36 - 0.075 * Math.sqrt(Math.max(0, 1 - (x / 0.145) ** 2)) - y, y + 0.27),
            0.02,
          ),
          slope = Math.abs(y + 0.28 * (z / 0.6)) - 0.026;
        return smax(smin(smax(slope, Math.max(-z, z - 0.63), 0.02), drop, 0.03), Math.abs(x) - 0.147, 0.02);
      },
      [0.16, 0.29, 0.36],
      0.026,
      { seed: 893, thumbs: 4, deep: 0.007 },
      [0, -0.24, 0.32],
    ),
    stripes = [[], []];
  for (let i = -4; i <= 4; i++) stripes[(i + 4) % 2].push([i * 0.303, H - 0.17, 0.13, 0, 0, j(0.02)]);
  many(house, strip, clay('#ffffff', { name: 'stripe', tone2: '#e8d6ae', print: 1 }), stripes[0], live);
  many(house, strip, cream, stripes[1], live);
  // the sign over it, painted for each app, and a roof line with two buns on it
  put(
    house,
    box(2.72, 0.62, 0.1, 0.03, 2),
    stuff('painted', '#22353f', { tone2: '#14222a' }),
    0,
    H + 0.2,
    0.1,
    -0.06,
    0,
    0,
    live,
  );
  put(
    house,
    new T.PlaneGeometry(2.56, 0.48).rotateX(-0.06),
    stuff('card', '#22353f'),
    0,
    H + 0.2,
    0.158,
    0,
    0,
    0,
    { name: 'sign', live: true },
  );
  put(
    house,
    roll(
      [
        [-1.5, 0, 0],
        [0, 0.03, 0],
        [1.5, 0, 0],
      ],
      0.075,
      { sides: 10, steps: 30, seed: 5 },
    ),
    cream,
    0,
    H + 0.55,
    0.05,
    0,
    0,
    0,
    live,
  );
  many(
    house,
    lump(
      (x, y, z) => smin(ellip(x, y, z, 0.13, 0.1, 0.13), Math.hypot(x, y - 0.1, z) - 0.055, 0.04),
      [0.15, 0.17, 0.15],
      0.026,
      { seed: 895, thumbs: 5 },
      [0, 0.03, 0],
    ),
    clay('#efa335', { gloss: 0.4 }),
    [
      [-1.36, H + 0.66, 0.05],
      [1.36, H + 0.66, 0.05, 0, 1],
    ],
    live,
  );
  // the back is plain: ply, two struts and a clamp. You see it once in every turn
  put(house, box(2.86, H + 0.45, 0.04, 0.005, 1), pale, 0, (H + 0.45) / 2, -0.47, 0, 0, 0, live);
  const struts = new Pile();
  for (const s of [-1, 1])
    struts
      .add(box(0.09, 2.2, 0.09, 0.01, 1), s * 1.0, 1.0, -0.86, 0.36)
      .add(box(0.09, 0.09, 1.0, 0.01, 1), s * 1.0, 0.05, -0.9);
  struts.into(house, stuff('wood', '#c69a60', { tone2: '#8a5c30' }), live);
  // two bay trees in pots
  for (const x of [-1.72, 1.72]) {
    const g = G(turn, x, TOP, 0.35);
    put(
      g,
      lump(
        (a, b, c) => smax(disc(a, b - 0.13, c, 0.17 + 0.2 * (b - 0.1) * 0.5, 0.14, 0.03), 0, 0.001),
        [0.21, 0.15, 0.21],
        0.028,
        { seed: 897, thumbs: 5, deep: 0.01 },
        [0, 0.13, 0],
      ),
      clay('#b7411f', { tone2: '#6f1f10' }),
      0,
      0,
      0,
      0,
      x,
      0,
      live,
    );
    put(
      g,
      lump(
        (a, b, c) =>
          smin(
            Math.hypot(a, b - 0.82, c) - 0.26 + 0.03 * noise(a * 9, b * 9, c * 9),
            rod(a, b, c, [0, 0.2, 0], [0, 0.7, 0], 0.035),
            0.04,
          ),
        [0.3, 0.46, 0.3],
        0.034,
        { seed: 898, thumbs: 16, deep: 0.024, wide: 0.1 },
        [0, 0.66, 0],
      ),
      clay('#4f7d3a', { tone2: '#8fae4a', marble: 0.8 }),
      0,
      0,
      0,
      0,
      x,
      0,
      live,
    );
  }

  // a crank at the side, for whoever wants to be useful
  const [cx, cz] = stacked ? CRANK.phone : CRANK.wide,
    crank = G(scene, cx, 0.62, cz, 0, 0.95, 0, 'crank');
  put(
    scene,
    roll(
      [
        [0.1, 0.62, 0.03],
        [cx * 0.6, 0.62, cz * 0.6],
        [cx, 0.62, cz],
      ],
      0.05,
      { sides: 9, steps: 14, bumps: 0.02, ends: false },
    ),
    stuff('wood', '#d9ae74', { tone2: '#a87437', marble: 0 }),
  );
  put(
    crank,
    roll(
      [
        [0, 0, 0],
        [0, 0, 0.14],
        [0, 0.26, 0.17],
        [0, 0.27, 0.42],
      ],
      0.036,
      { sides: 9, steps: 22, bumps: 0.02 },
    ),
    stuff('metal', '#8b8782', { rough: 0.35, metal: 1 }),
    0,
    0,
    0,
    0,
    0,
    0,
    live,
  );
  put(
    crank,
    lump((x, y, z) => rod(x, y, z, [0, 0, -0.08], [0, 0, 0.08], 0.066, 0.058), [0.08, 0.08, 0.16], 0.018, {
      seed: 899,
      thumbs: 3,
      deep: 0.007,
      wide: 0.06,
    }),
    clay('#d23a2a'),
    0,
    0.27,
    0.4,
    0,
    0,
    0,
    live,
  );

  // what only a game with letters brings: its tiles, the lamp that used to be a bomb, and what comes out of it
  const lamp = bombLamp(0.42);
  lamp.scale.setScalar(0.62);
  // a phone is narrow: there the row is pushed to the left, and long words are cut from smaller tiles
  const size = stacked ? Math.min(1, 5.6 / (tiles.length || 1)) : 1,
    step = (TILE + 0.03) * size,
    right = stacked ? 0.82 : 0.12 + (tiles.length * step) / 2,
    left = tiles.length ? right - Math.max(tiles.length, 3) * step : -0.6;
  lamp.position.set(stacked ? left - (guest ? 0.68 : 0.3) : left - 0.45, TOP + 0.01, 1.32);
  lamp.traverse((o) => o.isMesh && (o.userData.live = !o.userData.ghost));
  turn.add(lamp);
  [...tiles].forEach((c, i) => tile(turn, c, i, right - (tiles.length - i - 0.5) * step, size));
  if (guest === 'fizz') penguin(turn);
  toys(turn, TOP, stacked, motions);
  // the bang: a star of lacquer on wires, then a great deal of cotton wool
  put(
    scene,
    bake(
      (x, y, z) => {
        const q = Math.hypot(x, y, z) || 1e-4,
          n = Math.max(
            ...[
              [1, 0.2, 0.1],
              [-0.8, 0.6, 0.2],
              [0.1, 1, 0.2],
              [0.6, 0.8, -0.3],
              [-0.4, -0.7, 0.5],
              [0.7, -0.6, 0.3],
              [-1, -0.1, -0.2],
              [0.1, 0.2, 1],
              [-0.3, 0.75, 0.6],
              [0.55, 0.4, 0.75],
            ].map(([a, b, c]) => (x * a + y * b + z * c) / q / Math.hypot(a, b, c)),
          );
        return (q - 0.26 - 0.72 * Math.max(0, (n - 0.86) / 0.14) ** 1.5) * 0.45;
      },
      [-1, -0.85, -0.7],
      [1, 1.02, 1.02],
      0.05,
    ),
    stuff('glow', '#fff', { glow: [11, 5.2, 1.2] }),
    0,
    0,
    0,
    0,
    0,
    0,
    { name: 'burst', off: true },
  );
  const puff = G(scene, 0, 0, 0, 0, 0, 0, 'puff'),
    q = rng(8),
    ball = [0, 1].map((k) =>
      bake(
        (x, y, z) =>
          Math.hypot(x, y, z) -
          0.36 +
          0.1 * noise(x * 5 + k * 9, y * 5, z * 5) +
          0.06 * noise(x * 12, y * 12, z * 12),
        [-0.5, -0.5, -0.5],
        [0.5, 0.5, 0.5],
        0.05,
        { crease: 0.1 },
      ),
    );
  for (let i = 0; i < 9; i++)
    put(
      puff,
      ball[i % 2],
      stuff('wool', i % 3 ? '#efe7d8' : '#a89a8c', { rough: 1, soft: 0.6 }),
      (q() - 0.5) * 1.5,
      q() * 1.1,
      (q() - 0.3) * 0.7,
      q() * 6,
      q() * 6,
      0,
      { name: `wool${i}`, off: true, live: true },
    );
  return scene;
}
