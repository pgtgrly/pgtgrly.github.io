/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth island: the library in the snow, and the streets of books where people live.
import { noise, TAU } from '../kit/shape.js';
import { hex, groundAt, stamp, lamp } from './engine.js';
import { wide, wall } from './letters.js';
import { tower, washing } from './bricks.js';

export function library(K) {
  const { narrow, R, smoke, paths, acts, thuds, spots, lit, hold, act, lay, pick, cols, way, homes, wood } =
    K;
  const D = K.isles[3];
  const snow = cols(['#e9f0fb', '#f3f7ff', '#ffffff', '#dfe8f7']),
    LX = narrow ? -21 : -19,
    LZ = narrow ? 33.4 : 32.5,
    lc = narrow ? 0.29 : 0.3,
    mx = narrow ? -14.2 : -10.9,
    mz = narrow ? 26 : 23.8,
    ice = narrow ? [-1.6, 29.4, 2.4] : [-1.8, 27.6, 2.9];
  lay(3, (x, z, e) => {
    if (e > 1) return null;
    if (Math.hypot(x - ice[0], z - ice[1]) < ice[2]) return { h: 1, c: hex('#9fd4ee'), k: 1 };
    const k = Math.max(Math.abs(x - mx), Math.abs(z - mz) * 1.15) + 1.2 * noise(x * 0.25, z * 0.25, 6),
      h = k < 3.2 ? 3 : k < 4.5 ? 2 : k < 5.8 ? 1 : 0;
    return { h: 1 + h, c: pick(snow, x, z), k: e > 0.93 && !h ? 1 : 0 };
  });
  {
    const w = wide('WRITING') * lc;
    hold(LX - 1, LZ - 2, LX + w + 1, LZ + 1.4);
    wall(D, 'WRITING', {
      x: LX,
      z: LZ,
      y: 1,
      c: lc,
      depth: 0.7,
      stone: '#5a2169',
      look: 2,
      crown: false,
      lit: false,
      snow: true,
      delay: 0.5,
    });
  }
  {
    // a library whose roof is an open book
    const y = groundAt(mx, mz),
      st = '#ecdcd6';
    D.put('box', mx, y - 0.6, mz, 5, 3.4, 3.8, st, 3, 0.75);
    D.put('box', mx, y + 2.7, mz, 5.3, 0.22, 4.1, '#d3b7ae', 2, 0.9);
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++)
        D.put(
          'box',
          mx + s * 0.04,
          y + 3.02 + k * 0.1,
          mz,
          s * 3.1,
          0.1,
          4.3,
          k ? '#fff8e8' : '#a5476a',
          k > 2 ? 26 : k ? 6 : 2,
          1 + k * 0.05,
          { rz: s * 0.2 },
        );
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++) {
        const q = 0.7 + (k % 2 ? 0 : 0.1),
          a = 1.45;
        D.put(
          'box',
          mx + s * (a * Math.cos(0.2) - 0.08),
          y + 3.4 + a * Math.sin(0.2) + 0.02,
          mz - 1.3 + k * 0.62,
          1.7 * q,
          0.06,
          0.16,
          '#8c7a9e',
          2,
          1.3,
          { rz: s * 0.2 },
        );
      }
    for (const a of [-1.9, -0.95, 0.95, 1.9]) {
      D.put('can', mx + a, y, mz + 2.2, 0.34, 2.5, 0.34, '#fff6ee', 2, 0.95);
    }
    D.put('box', mx, y + 2.4, mz + 2.2, 5, 0.3, 0.5, '#fff6ee', 2, 1.05);
    D.put('box', mx, y, mz + 1.94, 0.9, 1.6, 0.06, '#6d3f52', 6, 1);
    for (const a of [-1.4, 1.4]) D.put('box', mx + a, y + 0.7, mz + 1.94, 0.5, 1, 0.06, '#ffb45c', 5, 1.1);
    for (const b of [-1, 0.4]) D.put('box', mx + 2.52, y + 0.7, mz + b, 0.06, 1, 0.5, '#ffb45c', 5, 1.1);
    for (let i = 0; i < 3; i++)
      D.put('box', mx, y - 0.2 - i * 0.28, mz + 2.7 + i * 0.3, 5 - i * 0.4, 0.3, 0.5, '#f4eae4', 2, 0.9);
    tower(D, mx - 3.1, mz - 1, y - 1, 0.95, 6.4, {
      stone: st,
      roof: '#a5476a',
      kind: 12,
      t: 0.9,
      storeys: 3,
      flagged: '#ffd257',
    });
    hold(mx - 4.6, mz - 3, mx + 3.4, mz + 4.2);
    stamp(mx - 2.5, mz - 1.9, mx + 2.5, mz + 1.9, y + 3);
    lamp(mx, mz + 3, 7, 0.9);
  }
  way(
    [
      [LX + 1, LZ + 7.2],
      [LX + 16, LZ + 7.2],
      [2, 34.9],
    ],
    0.6,
    16,
  );
  paths.push({
    pts: Array.from({ length: 13 }, (_, i) => [
      ice[0] + Math.cos((i / 12) * TAU) * ice[2] * 0.62,
      ice[1] + Math.sin((i / 12) * TAU) * ice[2] * 0.62,
    ]),
    people: 7,
    skate: true,
    off: 0.7,
  });
  hold(ice[0] - ice[2], ice[1] - ice[2], ice[0] + ice[2], ice[1] + ice[2]);
  spots.books = (
    narrow
      ? [
          [3.4, 4.6],
          [8.2, 4.6],
          [13, 4.4],
          [6, 9.4],
          [11.2, 9.4],
        ]
      : [
          [4.7, 4.9],
          [9.3, 5],
          [13.9, 4.7],
          [8.4, 9.5],
          [13.2, 9.6],
        ]
  ).map(([a, b], i) => {
    const x = LX + a,
      z = LZ + b,
      y = Math.max(1, groundAt(x, z)),
      cc = ['#e2574c', '#2f8fd0', '#f0b23c', '#3e9d7b', '#8a5bc7'],
      w = 3.7,
      d = 2.7,
      h = 1.12,
      n = 1 + (i % 2 ? 0 : 1),
      t0 = 0.9 + i * 0.1;
    for (let k = 0; k < n; k++) {
      const Y = y + k * h,
        col = cc[(i + k * 2) % 5],
        s = k ? 0.88 : 1,
        T = t0 + k * 0.14;
      D.put('box', x, Y, z, w * s, 0.12, d * s, col, 2, T);
      D.put('box', x + 0.06, Y + 0.12, z, w * s - 0.24, h - 0.24, d * s - 0.2, '#fff6e2', 6, T);
      D.put('box', x, Y + h - 0.12, z, w * s, 0.12, d * s, col, 2, T);
      D.put('box', x - (w * s) / 2 + 0.06, Y, z, 0.13, h, d * s, col, 2, T);
    }
    const E = z + d / 2 - 0.1;
    D.put('box', x + 0.2, y + 0.12, E, 0.46, 0.84, 0.06, '#4a2f45', 6, t0 + 0.3);
    for (const q of [-1.2, -0.55, 0.95, 1.45])
      D.put('box', x + q, y + 0.4, E, 0.32, 0.44, 0.06, '#ffb45c', 5, t0 + 0.3);
    for (const q of [-0.7, 0, 0.7])
      D.put('box', x + w / 2 - 0.12, y + 0.4, z + q, 0.06, 0.44, 0.32, '#ffb45c', 5, t0 + 0.3);
    if (n > 1)
      for (const q of [-0.9, 0, 0.8])
        D.put('box', x + q, y + h + 0.36, z + d * 0.44 - 0.08, 0.3, 0.42, 0.06, '#ffb45c', 5, t0 + 0.4);
    D.put('box', x + 1, y + n * h, z - 0.6, 0.36, 0.8, 0.36, '#a86a5b', 3, t0 + 0.35);
    smoke.push([x + 1, y + n * h + 1, z - 0.6]);
    D.put('box', x + 1.4, y + 0.12, z + d / 2 + 0.5, 0.4, 0.07, 1, '#ff5a5f', 9, t0 + 0.35);
    const m = [x - 0.4, y + n * h + 0.01, z + 0.1];
    D.put('box', m[0], m[1] - 0.02, m[2], w * 0.56, 0.05, d * 0.5, '#fff6e2', 2, t0 + 0.4);
    for (let k = 0; k < 3; k++)
      D.put(
        'box',
        m[0],
        m[1],
        m[2] - 0.38 + k * 0.38,
        w * (k === 2 ? 0.24 : 0.42),
        0.06,
        0.12,
        cc[(i + (n - 1) * 2) % 5],
        2,
        t0 + 0.42,
      );
    D.put('box', x + 0.9, y + n * h, z + 0.75, 1.1, 0.1, 0.8, '#ffffff', 2, t0 + 0.44);
    stamp(x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + n * h);
    hold(x - w / 2 - 0.4, z - d / 2 - 0.4, x + w / 2 + 0.4, z + d / 2 + 1);
    lamp(x, z + 1.4, 3.6, 0.9);
    thuds.push([3, t0 + 0.2, x, y, z, 1.6]);
    return [x, y + n * h, z];
  });
  acts.push(
    {
      k: 'read',
      id: 3,
      x: spots.books[1][0] - 0.3,
      y: spots.books[1][1] + 0.06,
      z: spots.books[1][2] + 0.5,
      ry: 0.5,
      t: 1.8,
      c: 3,
      ph: 0,
    },
    {
      k: 'sleep',
      id: 3,
      x: spots.books[2][0] - 0.4,
      y: spots.books[2][1] + 0.1,
      z: spots.books[2][2] + 0.1,
      ry: 1.2,
      t: 1.8,
      c: 1,
      ph: 2,
      book: true,
    },
  );
  {
    const [x, z] = narrow ? [-3.6, 33.2] : [-3.4, 32.2];
    for (const [h, s] of [
      [0.45, 1.15],
      [1.2, 0.85],
      [1.78, 0.6],
    ])
      D.put('puff', x, 1 + h, z, s, s, s, '#ffffff', 7, 1.4 + h * 0.1);
    D.put('cone', x + 0.2, 2.78, z + 0.26, 0.09, 0.42, 0.09, '#ff8a3c', 2, 1.7, { rx: 1.4, ry: 0.7 });
    D.put('can', x, 3.02, z, 0.66, 0.06, 0.66, '#2b2636', 2, 1.7);
    D.put('can', x, 3.05, z, 0.42, 0.4, 0.42, '#2b2636', 2, 1.7);
    hold(x - 0.9, z - 0.9, x + 0.9, z + 0.9);
    act(3, 'wave', x + 1.3, z + 0.3, -1.2, { y: 1 });
    act(3, 'work', x - 0.9, z + 0.7, 1.9, { y: 1 });
  }
  spots.sled = [
    [mx + 2.6, mz + 3],
    [mx + 5, mz + 6],
  ];
  if (!narrow) washing(D, [LX + 16.2, 1, LZ + 5.4], [LX + 19, 1, LZ + 5.4], 1.9, 1.7, R, true);
  homes(
    D,
    3,
    6,
    (x, z) => (x > mx + 5 && z < 27) || (x < mx - 6 && z < 29),
    (x, z, r) => ({
      h: 1.2 + r() * 0.8,
      wall: '#f6e6e0',
      roof: ['#a5476a', '#4a6fd6'][(r() * 2) | 0],
      kind: 12,
      t: 1 + r() * 0.7,
    }),
  );
  wood(D, 3, 60, ['pine', 'snow', 'snow', 'snow']);
  for (const p of [
    [LX + 1.6, LZ + 3.3],
    [LX + 7, LZ + 3.2],
    [LX + 11.6, LZ + 3.2],
    [LX + 16.4, LZ + 3.3],
    [LX + 6, LZ + 8.4],
    [ice[0] - 3.2, ice[1] + 1.6],
  ])
    if (groundAt(...p) > 0.9) lit(D, ...p, 1.5);
}
