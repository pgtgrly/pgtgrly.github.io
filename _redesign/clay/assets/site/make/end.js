/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The party when it is all done: the bare table, the lamps left on, a string of paper flags, the box of mouths, and a card
// with where to go next. Crumbs of every colour the film was made of.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { disc, smin, lump, roll, noise, rng, Pile, G, put, many, clay, stuff } from './model.js';
import { stick, table, stand, card } from './bench.js';

// the card with the links: its middle, how big it is, how far it leans back, which way it faces
export const BOARD = {
  wide: { at: [-2.05, 1.42, -0.35], w: 2.6, h: 2.05, lean: -0.1, turn: 0.22 },
  phone: { at: [0, 3.75, -1.5], w: 3.47, h: 2.88, lean: -0.06, turn: 0 },
};

export function end({ stacked }) {
  const scene = G(null),
    r = rng(66),
    j = (a) => (r() - 0.5) * a,
    { at, w, h, lean, turn } = stacked ? BOARD.phone : BOARD.wide;
  table(scene, 0, { wide: 24, deep: 19, z: -0.5 });
  // the room behind: dark, with one long shelf nobody can quite make out
  put(
    scene,
    box(30, 16, 0.2, 0.01, 1),
    stuff('painted', '#2c4a50', { tone2: '#16292e', marble: 0.8 }),
    0,
    4,
    -9.5,
  );
  const behind = new Pile();
  for (let i = 0; i < 26; i++)
    behind.add(
      box(0.3 + r() * 0.4, 0.5 + r() * 1.3, 0.5, 0.03, 1),
      -10 + i * 0.8 + j(0.2),
      1.6 + j(0.1),
      -8.6,
      0,
      j(0.3),
    );
  behind.into(scene, clay('#a4552a', { tone2: '#d9962a' }));
  stand(scene, stacked ? [-2.5, 5.2, -3.0] : [-4.9, 3.7, -3.4], [0.4, 0.9, 0], 0.55);
  stand(scene, stacked ? [2.7, 4.6, -3.2] : [4.4, 3.4, -3.2], [0.4, 0.9, 0], 0.5);

  // the card, held up by two sticks in two lumps of clay
  const board = G(scene, ...at, lean, turn, 0, 'board');
  put(
    board,
    box(w + 0.24, h + 0.22, 0.05, 0.02, 2),
    stuff('wood', '#c69a60', { tone2: '#8a5c30' }),
    0,
    0,
    -0.05,
  );
  put(board, box(w, h, 0.02, 0.006, 1), stuff('paper', '#f1e6c8', { tone2: '#e2d0a4', rough: 0.85 }));
  const tape = stuff('paper', '#e9b13c', { rough: 0.7 });
  for (const [x, y, a] of [
    [-1, 1, 0.7],
    [1, 1, -0.75],
    [-1, -1, -0.8],
    [1, -1, 0.72],
  ])
    put(
      board,
      box(0.42, 0.13, 0.008, 0.003, 1),
      tape,
      x * (w / 2 - 0.02),
      y * (h / 2 - 0.02),
      0.018,
      0,
      0,
      a,
    );
  const long = at[1] + h / 2;
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.25);
    put(
      board,
      stick(long, 0.15, 0.04)
        .rotateX(Math.PI / 2)
        .rotateZ(Math.PI / 2),
      stuff('wood', '#d9ae74', { tone2: '#a87437' }),
      x,
      h / 2 - long / 2,
      -0.1,
    );
    const foot = [at[0] + x * Math.cos(turn), 0, at[2] - x * Math.sin(turn) - at[1] * Math.sin(-lean) * -1];
    put(
      scene,
      lump(
        (a, b, c) =>
          smin(
            Math.hypot(a, b * 1.35, c) - 0.24 + 0.02 * noise(a * 9, b * 9, c * 9),
            disc(a, b, c, 0.27, 0.05, 0.04),
            0.05,
          ),
        [0.32, 0.24, 0.32],
        0.028,
        { seed: 900 + s, thumbs: 9, deep: 0.022, wide: 0.1 },
        [0, 0.12, 0],
      ),
      clay(s < 0 ? '#2b8a83' : '#c8412c'),
      ...foot,
    );
  }

  // the mouths, to be picked
  const pick = card(scene, stacked ? 0 : 1.55, 0.006, stacked ? 1.95 : 2.15, stacked ? 0 : -0.12);
  if (stacked) pick.scale.setScalar(1.25);

  // flags of paper on a string, and what is left of the clay
  const line = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30,
      q = (t * 2) % 1;
    line.push([
      -6.5 + t * 13,
      (stacked ? 5.6 : 4.0) - 0.7 * 4 * q * (1 - q) * 0.9,
      -3.2 + 0.2 * Math.sin(t * 8),
    ]);
  }
  put(scene, roll(line, 0.016, { sides: 6, steps: 90, bumps: 0, ends: false }), stuff('paper', '#e8dcb4'));
  const flag = new T.ExtrudeGeometry(
      new T.Shape().moveTo(-0.17, 0).lineTo(0.17, 0).lineTo(0, -0.38).lineTo(-0.17, 0),
      { depth: 0.01, bevelEnabled: false },
    ),
    hues = ['#e25a1c', '#efe1bb', '#2b8a83', '#e9b13c', '#b3261d'];
  many(
    scene,
    flag,
    stuff('paper', '#ffffff'),
    line.slice(1, -1).map(([x, y, z], i) => [x, y - 0.01, z, 0.1, j(0.5), j(0.1), 1, hues[i % 5]]),
  );
  const crumbs = [[], [], []],
    lumps = [0, 1, 2].map((k) =>
      lump(
        (x, y, z) =>
          Math.hypot(x * (1 + 0.25 * k), y * 1.2, z) - 0.15 + 0.035 * noise(x * 11 + k * 7, y * 11, z * 11),
        [0.19, 0.16, 0.19],
        0.022,
        { seed: 910 + k, thumbs: 5, deep: 0.02, wide: 0.07 },
      ),
    );
  for (let i = 0; i < 46; i++) {
    const s = 0.1 + r() ** 3 * 0.95,
      x = j(9),
      z = stacked ? j(7) : 0.6 + j(6);
    if (Math.abs(x) < 2.6 && z > -1 && z < 3.4 && s > 0.22) continue;
    crumbs[i % 3].push([x, 0.1 * s, z, j(6), j(6), j(6), s, [...hues, '#53405a', '#4f7d3a'][i % 7]]);
  }
  crumbs.forEach((l, k) => l.length && many(scene, lumps[k], clay('#ffffff', { marble: 0.2 }), l));
  // three rolls, ready for the next one, and a knife made of a lolly stick
  [
    ['#e25a1c', 0],
    ['#2b8a83', 0.3],
    ['#efe1bb', 0.15],
  ].forEach(([tone, up], i) =>
    put(
      scene,
      roll(
        [
          [-0.5, 0, 0],
          [0, 0.01, 0.02],
          [0.5, 0, 0],
        ],
        0.15,
        { sides: 12, steps: 16, seed: 30 + i, bumps: 0.08 },
      ),
      clay(tone),
      stacked ? -1.5 : 3.1,
      up === 0.15 ? 0.4 : 0.15,
      stacked ? 1.4 + up * 1.1 : -0.9 + up * 1.1,
      0,
      0.4 + j(0.08),
    ),
  );
  put(
    scene,
    stick(1.1, 0.14, 0.03),
    stuff('wood', '#d9ae74', { tone2: '#a87437' }),
    stacked ? 1.6 : 2.9,
    0.02,
    stacked ? 1.9 : 0.9,
    0,
    0.9,
  );

  // paper hats, one each
  for (const [name, tone, size] of [
    ['hatB', '#e9b13c', 1],
    ['hatF', '#c8412c', 0.62],
  ]) {
    const g = G(scene, 0, 0, 0, 0, 0, 0, name);
    put(
      g,
      new T.ConeGeometry(0.24 * size, 0.52 * size, 24, 1, true),
      stuff('paper', tone, { both: true }),
      0,
      0.26 * size,
      0,
      0,
      0,
      0,
      { live: true },
    );
    put(
      g,
      lump((x, y, z) => Math.hypot(x, y, z) - 0.075 * size, [0.09, 0.09, 0.09], 0.014, {
        seed: 920,
        thumbs: 4,
        deep: 0.01,
        wide: 0.05,
      }),
      clay('#efe1bb'),
      0,
      0.54 * size,
      0,
      0,
      0,
      0,
      { live: true },
    );
  }
  return scene;
}
