/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first island: the city whose wall is a name, with the keep going up inside it and a market in front.
import { noise } from '../kit/shape.js';
import { hex, groundAt, stamp, lamp } from './engine.js';
import { wide, wall } from './letters.js';
import { tower, tree, washing, scaffold, barrel, crate, hay } from './bricks.js';

export function city(K) {
  const {
    narrow,
    R,
    paths,
    acts,
    carts,
    cranes,
    thuds,
    spots,
    lit,
    hold,
    act,
    lay,
    pick,
    cols,
    way,
    homes,
    wood,
    booth,
    lost,
  } = K;
  const A = K.isles[0];
  const green = cols(['#79bb4e', '#8cc957', '#9fd463', '#b2db6e']),
    sand = hex('#f5dfa9'),
    pave = cols(['#ecd9c4', '#e6d0ba']),
    c0 = narrow ? 0.3 : 0.42,
    c1 = narrow ? 0.457 : 0.42,
    X0 = narrow ? -0.6 : -2.4,
    Z0 = -2.4,
    W1 = wide('PRANAV') * c0,
    W2 = wide('GARG') * c1,
    KX = narrow ? -9.7 : -8.7,
    KZ = narrow ? -7.2 : -8.2;
  lay(0, (x, z, e) => {
    if (e > 1) return null;
    const k = Math.max(Math.abs(x - KX), Math.abs(z - KZ)) + 1.1 * noise(x * 0.3, z * 0.3, 1),
      h = k < 3.5 ? 2 : k < 4.8 ? 1 : 0;
    if (e > 0.93) return { h: 0.5, c: sand, k: 1 };
    return {
      h: 1 + h,
      c:
        h ||
        (x < 0.5 && z < 0.5 && x > -17 && z > -15 && k < 6.3) ||
        (!narrow && x > -0.5 && z > -0.5 && x < 7 && z < 9)
          ? pave[(Math.floor(x) + Math.floor(z)) & 1]
          : pick(green, x, z),
    };
  });
  if (narrow) {
    wall(A, 'PRANAV', { x: -W1 - 0.6, z: 0, c: c0, depth: 0.6, delay: 0.05 });
    wall(A, 'GARG', { x: -9.9, z: 7.6, c: c1, depth: 0.8, delay: 0.25 });
    hold(-W1 - 2, -4.4, 0, 1.6);
    hold(-11, 2.8, 5.8, 9.4);
  } else {
    wall(A, 'PRANAV', { x: X0 - W1, z: 0, c: c0, depth: 0.55, delay: 0.05 });
    wall(A, 'GARG', { x: 0, z: Z0, along: 'z', c: c1, depth: 0.55, delay: 0.3 });
    hold(-W1 - 5, -5.4, 1, 5);
    hold(-5.4, -W2 - 5, 5, 1);
  }
  const hedge = (x0, z0, x1, z1, h, t = 0.5) => {
    const L = Math.max(x1 - x0, z1 - z0),
      ax = x1 - x0 > z1 - z0;
    for (let i = 0; i < L; i += 1.5) {
      const s = Math.min(1.5, L - i),
        hh = h + 0.14 * ((i / 1.5) % 2);
      A.put(
        'box',
        ax ? x0 + i + s / 2 : (x0 + x1) / 2,
        1,
        ax ? (z0 + z1) / 2 : z0 + i + s / 2,
        ax ? s : x1 - x0,
        hh,
        ax ? z1 - z0 : s,
        (i / 1.5) % 2 ? '#2f7f4c' : '#2a7546',
        10,
        t + i * 0.012,
      );
    }
    stamp(x0, z0, x1, z1, 1 + h);
  };
  if (narrow) {
    hedge(-W1 - 1, -1.9, -0.2, -1, 3.35);
    hedge(-10.3, 5.7, 5.4, 6.4, 4.8);
    tower(A, 0.5, -0.7, 1, 0.7, 3.4, { t: 0.6, flagged: '#ff5a5f' });
  } else {
    hedge(X0 - W1 - 0.5, -2.2, -1.2, -1.1, 4.75);
    hedge(-2.2, Z0 - W2 - 0.5, -1.1, -2.2, 4.75);
    tower(A, -3.6, -3.6, 1, 0.8, 6.2, { t: 0.55, flagged: '#ff5a5f', storeys: 2, stone: '#e8c6b8' });
    tower(A, X0 - W1 - 1.7, -1.7, 1, 0.8, 4.2, { t: 0.6, flagged: '#ffd257', stone: '#e8c6b8' });
    tower(A, -1.7, Z0 - W2 - 1.7, 1, 0.8, 4.2, { t: 0.7, flagged: '#ffd257', stone: '#e8c6b8' });
  }
  {
    // the keep: it goes up in storeys, and each one lands with a thump
    const y = 3,
      st = '#ecc9ba',
      put = (s, a, b, d, w, h, e, c, k, t, o) => A.put(s, KX + a, y + b, KZ + d, w, h, e, c, k, t, o),
      crown = (w, b, t, q = 5) => {
        for (let i = 0; i < q; i++)
          for (const s of [-1, 1]) {
            const a = -w / 2 + 0.18 + (i * (w - 0.36)) / (q - 1);
            put('box', a, b, s * (w / 2 - 0.12), 0.36, 0.32, 0.24, st, 2, t);
            put('box', s * (w / 2 - 0.12), b, a, 0.24, 0.32, 0.36, st, 2, t);
          }
      };
    A.put('box', KX, 0.6, KZ, 5.4, 2.7, 5.4, '#e3cbc2', 3, 0.5);
    put('box', 0, 0, 0, 4.3, 1.5, 4.3, st, 3, 0.7);
    put('box', 0, 1.4, 0, 4.42, 0.14, 4.42, '#e9cfc8', 2, 0.85);
    put('box', 0, 1.5, 0, 4.2, 1.3, 4.2, st, 3, 0.92);
    put('box', 0, 2.8, 0, 4.5, 0.3, 4.5, '#f6ded6', 2, 1.02);
    crown(4.5, 3.1, 1.1, 6);
    for (const [a, b, h, c, t] of [
      [-2.2, 2.2, 3.5, '#ff6b5e', 0.85],
      [2.2, 2.2, 3.9, '#ffcf56', 0.95],
      [2.2, -2.2, 4.4, '#ff6b5e', 1.05],
      [-2.2, -2.2, 4.8, '#ffcf56', 1.12],
    ])
      tower(A, KX + a, KZ + b, y, 0.74, h, { roof: c, t, storeys: 2, rh: 1.8, dt: 0.14, stone: st });
    put('box', -0.1, 3.1, -0.1, 2.9, 1.7, 2.9, st, 3, 1.2);
    crown(3.1, 4.8, 1.34, 4);
    put('box', -0.1, 4.7, -0.1, 3.1, 0.14, 3.1, '#e9cfc8', 2, 1.3);
    tower(A, KX - 0.1, KZ - 0.1, y + 4.7, 0.95, 1.9, {
      stone: st,
      roof: '#3f63d8',
      t: 1.42,
      rh: 2.7,
      flagged: '#ffd257',
      ring: true,
    });
    for (const [a, b] of [
      [-0.9, 1.36],
      [0.7, 1.36],
      [1.36, -0.6],
      [1.36, 0.7],
    ])
      put('box', a, 3.7, b, b === 1.36 ? 0.34 : 0.08, 0.62, b === 1.36 ? 0.08 : 0.34, '#2d3560', 5, 1.35);
    put('box', 0, -1, 2.72, 1.3, 1.6, 0.1, '#5a3547', 6, 0.8);
    put('gable', 0, 0.6, 2.72, 1.3, 0.6, 0.1, '#5a3547', 6, 0.85);
    put('box', 0, 2, 2.62, 2.1, 0.16, 1, '#ffd9cf', 2, 1.15);
    for (let i = -0.95; i <= 0.96; i += 0.38) put('box', i, 2.16, 3.06, 0.08, 0.36, 0.08, '#ffd257', 2, 1.2);
    put('box', 0, 2.5, 3.06, 2.1, 0.07, 0.1, '#ffd257', 2, 1.22);
    put('box', 0, 1.6, 2.14, 0.62, 1.1, 0.08, '#7a3f55', 6, 1.1);
    for (const s of [-1.25, 1.25]) {
      put('box', s, 0.1, 2.17, 0.62, 1.9, 0.05, '#ff5a5f', 9, 1.3, { sway: 0.004 });
      put('box', s, 0.5, 2.2, 0.3, 0.3, 0.04, '#ffd257', 2, 1.35);
      put('box', 2.17, 0.1, s, 0.05, 1.9, 0.62, '#3f63d8', 9, 1.3, { sway: 0.004 });
    }
    for (const a of [-1.3, 0, 1.3])
      for (const b of [0.5, 1.75]) put('box', 2.13, b, a, 0.06, 0.56, 0.32, '#2d3560', 5, 1.1);
    spots.king = [KX, y + 2.16, KZ + 2.72];
    stamp(KX - 2.15, KZ - 2.15, KX + 2.15, KZ + 2.15, y + 3);
    stamp(KX - 1.5, KZ - 1.5, KX + 1.5, KZ + 1.5, y + 4.8);
    hold(KX - 4.3, KZ - 4.3, KX + 4.3, KZ + 4.6);
    lamp(KX, KZ + 3.4, 5, 0.9);
    for (const [t, b, w] of [
      [0.7, 0, 3],
      [0.92, 1.5, 2.6],
      [1.2, 3.1, 2.1],
      [1.42, 4.8, 1.6],
    ])
      thuds.push([0, t + 0.2, KX, y + b, KZ, w]);
    scaffold(A, acts, 0, KX + 3.45, KZ + 0.6, y - 1, 1, 2.6, 4.4, 0.62);
    cranes.push({
      id: 0,
      x: KX + 4.6,
      y: 1,
      z: KZ - 3.4,
      h: 7.6,
      r: 4.4,
      a0: 4.3,
      a1: 5.5,
      ph: 1,
      t: 0.45,
      c: '#fff0ee',
    });
    hold(KX + 3.8, KZ - 4.4, KX + 5.6, KZ - 2.4);
    acts.push({
      k: 'point',
      id: 0,
      x: KX + 4.6,
      y: groundAt(KX + 4.6, KZ + 3.4),
      z: KZ + 3.4,
      ry: 3.6,
      t: 0.5,
      c: 2,
      ph: 0,
    });
  }
  // streets
  const main = narrow
    ? way(
        [
          [-15, 3.2],
          [6, 3.2],
          [15, 3.4],
          [21, 5.4],
          [40, 5.4],
        ],
        0.85,
        34,
      )
    : way(
        [
          [-22.5, 6.2],
          [5.4, 6.2],
          [8, 4.25],
          [15, 4.2],
          [21, 5.8],
          [40, 5.8],
        ],
        0.95,
        48,
      );
  way(
    narrow
      ? [
          [6, 3.2],
          [6, -15],
          [-4, -18.4],
          [-15.5, -19.6],
          [-15.5, -37.8],
        ]
      : [
          [5.9, 5.8],
          [5.9, -15.6],
          [2, -19],
          [-4, -19.6],
          [-15.5, -19.6],
          [-15.5, -37.8],
        ],
    0.9,
    30,
  );
  way(
    [
      [narrow ? 6 : 5.4, narrow ? 3.2 : 6.2],
      [0.8, 9],
      [0.8, 19],
      [2.6, 25],
      [2, 34.9],
      [-20, 34.9],
    ],
    0.9,
    40,
  );
  way(
    narrow
      ? [
          [-15.4, -2.8],
          [-4.6, -2.8],
          [-4.4, -13],
          [-15.4, -13],
          [-15.4, -2.8],
        ]
      : [
          [-15.4, -3.9],
          [-4.6, -4.4],
          [-3.9, -13.6],
          [-15.4, -13.8],
          [-15.4, -3.9],
        ],
    0.6,
    26,
  );
  if (narrow)
    way(
      [
        [-15, 10],
        [2, 10],
      ],
      0.7,
      12,
    );
  if (!narrow) {
    paths.push(
      {
        pts: [
          [X0 - W1, -1.65],
          [-3, -1.65],
        ],
        people: 4,
        guard: true,
        y: 5.8,
      },
      {
        pts: [
          [-1.65, -3],
          [-1.65, Z0 - W2],
        ],
        people: 3,
        guard: true,
        y: 5.8,
      },
    );
    acts.push({
      k: 'sleep',
      id: 0,
      x: X0 - W1 + (7 + 1.5 + 7 + 1.5 + 3.5) * c0,
      y: 1 + 10 * c0 + 0.1,
      z: -0.3,
      ry: Math.PI / 2,
      t: 1.3,
      c: 0,
      ph: 1,
    });
  } else
    acts.push({
      k: 'sleep',
      id: 0,
      x: -9.9 + (7 + 1.5 + 3.5) * c1,
      y: 1 + 10 * c1 + 0.1,
      z: 7.2,
      ry: Math.PI / 2,
      t: 1.3,
      c: 0,
      ph: 1,
    });
  // the market, right under the letters
  if (narrow) {
    booth(A, 0, 2.8, 0.9, 0, 0, 1.2);
    booth(A, 0, 2.8, -2.4, 0, 1, 1.3);
  } else {
    [-20.4, -17, -13.6, -10.2, -6.8, -3.4].forEach((x, i) => booth(A, 0, x, 3.9, 0, i, 1.1 + i * 0.09));
    booth(A, 0, 3.8, -5.4, 1, 3, 1.4);
    booth(A, 0, 3.8, -9, 1, 0, 1.5);
  }
  {
    const [x, z] = narrow ? [8, -3] : [-1.6, 8.6],
      y = groundAt(x, z);
    if (y > 0.9) {
      A.put('disc', x, y, z, 3, 0.42, 3, '#f1ddd2', 3, 1.2);
      A.put('disc', x, y + 0.3, z, 2.6, 0.16, 2.6, '#58c3d8', 2, 1.3);
      A.put('can', x, y, z, 0.4, 1.5, 0.4, '#f1ddd2', 3, 1.35);
      A.put('disc', x, y + 1.4, z, 1.3, 0.2, 1.3, '#f1ddd2', 2, 1.4);
      A.put('disc', x, y + 1.52, z, 1.1, 0.1, 1.1, '#58c3d8', 2, 1.4);
      stamp(x - 1.2, z - 1.2, x + 1.2, z + 1.2, y + 0.4);
      spots.water = [x, y + 1.6, z];
      hold(x - 2, z - 2, x + 2, z + 2);
      act(0, 'sit', x + 0.4, z + 1.35, 0.2, { y: y + 0.3 });
      act(0, 'sit', x + 1.4, z + 0.2, 1.5, { y: y + 0.3 });
      act(0, 'wave', x - 1.9, z + 1, 1.4);
    }
  }
  for (const [x, z] of narrow
    ? []
    : [
        [-15.4, 8.5],
        [-7.6, 8.4],
      ]) {
    hay(A, x, 1, z, 1.5);
    hold(x - 1, z - 1, x + 1.6, z + 1);
  }
  if (!narrow) {
    act(0, 'sleep', -7.3, 8.4, 0.6, { y: 1.98 });
    for (const [x, z] of [
      [-11.6, 8.3],
      [-11, 8.8],
      [-11.2, 7.9],
    ])
      barrel(A, x, 1, z, 1.6);
    crate(A, -4.9, 1, 8.4, 1.6, 0.7, 0.3);
    crate(A, -4.4, 1, 8.9, 1.65, 0.6, 0.8);
    crate(A, -4.8, 1.56, 8.5, 1.7, 0.5, 0.1);
    hold(-12.4, 7.4, -10.4, 9.6);
    hold(-5.6, 7.6, -3.7, 9.6);
  }
  const roofs = ['#3f63d8', '#3f63d8', '#5b7be6', '#ff6b5e', '#ffcf56'],
    walls = ['#fff3ee', '#ffe3d8', '#fff8e8', '#e4ecff'];
  homes(
    A,
    0,
    narrow ? 30 : 38,
    (x, z) => (narrow ? z < -3.5 || x > 7 : (x < -5 && z < -5) || (x > 7 && z < 1) || z < Z0 - W2 - 3),
    (x, z, r) => ({
      h: 1.25 + r() * 1.4,
      wall: walls[(r() * 4) | 0],
      roof: roofs[(r() * 5) | 0],
      t: 0.8 + Math.hypot(x - KX, z - KZ) * 0.055 + r() * 0.35,
      beam: r() < 0.4,
    }),
  );
  if (!narrow) {
    washing(A, [-16.4, 1, -6.4], [-12.9, 1, -6.4], 2.3, 1.7, R);
    washing(A, [7.6, 1, 2.6], [7.6, 1, -1], 1.7, 1.8, R);
  }
  {
    const [x, z] = narrow ? [-14, -14] : [-18.4, -9.6],
      y = groundAt(x, z);
    if (y > 0.9) {
      spots.mill = [x, z];
      A.put('can', x, y, z, 2, 3.8, 2, '#fff3ee', 3, 1.2);
      A.put('cone', x, y + 3.8, z, 2.4, 1.5, 2.4, '#ff6b5e', 4, 1.35);
      stamp(x - 1, z - 1, x + 1, z + 1, 4.6);
      hold(x - 2, z - 2, x + 2, z + 3);
    }
  }
  carts.push(
    { p: main, s: 3, v: 1.1, load: 0 },
    { p: main, s: 16, v: -1, load: 1 },
    { p: main, s: 47, v: -1.05, load: 3 },
  );
  wood(A, 0, narrow ? 46 : 70, ['blossom', 'round', 'round', 'tall', 'round'], 0.9);
  for (const p of narrow
    ? [
        [-12, 2],
        [-4, 2],
        [4, 1.8],
        [-10, 9.4],
        [0, 9.4],
      ]
    : [
        [-18.7, 4.4],
        [-11.9, 4.4],
        [-5.1, 4.4],
        [0.6, 4.4],
        [4.4, -1.6],
        [4.4, -11.6],
        [4.4, -15],
        [-5, -5.6],
        [-14.4, -5.4],
      ])
    if (groundAt(...p) > 0.9) lit(A, ...p, 1.6);
  if (lost) {
    for (let i = -2; i < 24; i++)
      for (let j = -4; j < 5; j++) {
        const e = Math.hypot((i - 11) / 13, j / 4.4) + 0.3 * noise(i * 0.3, j * 0.3, 7);
        if (e > 1) continue;
        const h = e > 0.72 ? 0.5 : 1,
          X = i + 25,
          Z = j + 32;
        stamp(X, Z, X + 1, Z + 1, h, true);
        A.put(
          'box',
          X + 0.5,
          -1.4,
          Z + 0.5,
          1,
          h + 1.4,
          1,
          h > 0.6 ? green[(i + j) & 1] : sand,
          h > 0.6 ? 0 : 1,
          0.2,
        );
      }
    wall(A, '404', { x: 28.6, z: 32.6, c: 0.62, depth: 0.7, delay: 0.5 });
    tree(A, 26.4, 32.6, 1, 1.2, 'tall', 1, R);
    tree(A, 44.4, 31, 1, 0.9, 'blossom', 1, R);
    act(0, 'wave', 43, 33.4, 0.8, { y: 1 });
    act(0, 'sleep', 33, 34.2, 1.2, { y: 1.05 });
  }

  Object.assign(K, { main, W1, W2 });
}
