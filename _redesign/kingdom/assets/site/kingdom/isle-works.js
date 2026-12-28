/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second island: the studio's mark as tall as a cliff, and the word it blows up.
import { smooth, noise } from '../kit/shape.js';
import { groundAt, stamp, lamp } from './engine.js';
import { list, spelling, tilesFor } from '../words.js';
import { blocks, marks, mark, F } from './letters.js';
import { beam, washing, scaffold, barrel, hay } from './bricks.js';

export function works(K) {
  const {
    narrow,
    R,
    smoke,
    acts,
    carts,
    spots,
    lit,
    hold,
    free,
    act,
    lay,
    pick,
    cols,
    step,
    way,
    near,
    homes,
    wood,
    booth,
    main,
  } = K;
  const B = K.isles[1];
  const ora = cols(['#e98a3f', '#f09a4a', '#f5ab58', '#f2a050']),
    top = cols(['#f7be6e', '#f3b060', '#fbcb80']),
    [bx, bz] = narrow ? [30.2, -6.6] : [33.95, -5.8],
    pl = 2.4;
  lay(1, (x, z, e) => {
    if (e > 1) return null;
    const back = smooth(-9.2, -13.6, z + 1.2 * noise(x * 0.2, z * 0.2, 4) + 0.12 * (x - 29)),
      h = step(4 * back, 1);
    return { h: e > 0.94 && !h ? 0.5 : 1 + h, c: h ? pick(ora, x, z) : pick(top, x, z), k: 0 };
  });
  {
    const r = 4.75,
      f = 4.7,
      cx = bx - f * 0.7071 + 0.2,
      cz = bz - f * 0.7071 - 0.2,
      cy = 1 + r * 0.866,
      d = [0.6124, 0.5, 0.6124],
      put = (R0, h, off, c, k, t) =>
        B.put('disc', cx + d[0] * off, cy + d[1] * off, cz + d[2] * off, R0 * 2, h, R0 * 2, c, k, t, {
          rx: Math.PI / 3,
          ry: Math.PI / 4,
        });
    put(r, 0.5, -0.5, '#d8cfc0', 24, 0.75);
    put(r, 0.04, 0, '#f4f0e6', 26, 0.8);
    put(r * 0.826, 0.1, 0.02, '#ff5a1f', 26, 0.95);
    spots.sign = [cx, cy, cz];
    {
      const s = (cx - cz) * 0.7071,
        v = cy * 0.866 - (cx + cz) * 0.3536;
      marks.push([s - r, s + r + 1, v - r, v + r]);
    } // the sign leans back so it faces you as a true circle
    for (const s of [-1, 1])
      for (const e of [0.2, 0.62]) {
        const X = cx + s * r * e * 0.7071 - d[0] * 1.1,
          Z = cz - s * r * e * 0.7071 - d[2] * 1.1,
          Y = cy + r * 0.3 - 0.5;
        beam(B, [X - 2.4, 1, Z - 2.4], [X, Y, Z], 0.22, '#8b5a3c', 6, 0.7);
      }
    [
      [3.1, 0.8, '#f4f0e6'],
      [2.5, 0.8, '#ff5a1f'],
      [1.9, 0.8, '#f4f0e6'],
    ].forEach(([q, h, c], i) => {
      B.put('disc', bx, 1 + i * 0.8, bz, q * 2, h, q * 2, c, 3, 0.7 + i * 0.12);
    });
    for (let i = 0; i < 6; i++)
      B.put('box', bx - 0.2, 1 + i * 0.4, bz + 3.6 - i * 0.32, 0.9, 0.4, 0.4, '#e2d8c6', 2, 0.9);
    stamp(bx - 3, bz - 3, bx + 3, bz + 3, 1.8);
    stamp(bx - 1.9, bz - 1.9, bx + 1.9, bz + 1.9, 1 + pl);
    spots.bomb = [bx, 1 + pl, bz];
    hold(bx - 7.6, bz - 7.6, bx + 4, bz + 4.6);
    lamp(bx, bz, 9, 0.7);
    const lx = cx + 3.6 + 0.6,
      lz = cz - 3.2 + 0.6;
    if (!narrow) {
      scaffold(B, acts, 1, lx + 0.9, lz - 0.4, groundAt(lx, lz), 1, 1.6, 4.4, 0.85);
    }
    acts.push(
      { k: 'work', id: 1, x: bx - 1.6, y: 1.8, z: bz + 2.2, ry: 2.4, t: 1.2, c: 2, ph: 1 },
      { k: 'wave', id: 1, x: bx + 2.3, y: 1.8, z: bz + 1.2, ry: 0.9, t: 1.3, c: 3, ph: 2 },
    );
  }
  const game = list.find((app) => app.spell?.[0]);
  const { before } = spelling(game),
    tiles = tilesFor(game),
    guest = game?.guest;
  const N = tiles.length,
    late = N - before.length,
    T = (narrow ? 2.1 : 2.6) * Math.min(1, 5.2 / (N + 0.2)),
    wx = narrow ? 24.3 : 26.38,
    wz = narrow ? -2.35 : 1.18;
  spots.word = {
    x: wx,
    z: wz,
    y: 1,
    size: T,
    pitch: T * 1.07,
    gap: narrow ? 1 : 1.4,
    first: before.length,
    fizz: guest === 'fizz',
    letters: tiles.map((k) => blocks(F[k.letter] ? k.letter : 'O')),
  };
  if (N) {
    mark([wx, 1, wz], [wx, 1 + T, wz], [wx + T * (N + 1), 1, wz], [wx + T * (N + 1), 1 + T, wz]);
    hold(wx - 1.4, wz - 2.2, wx + T * (N + 0.35) + 4, wz + 2.4);
  }
  if (late) {
    const w = spots.word,
      x0 = wx + w.first * w.pitch + w.gap,
      L = late * w.pitch;
    B.put('box', x0 + L / 2 - 0.2, 1.22, wz - 0.38, L + 0.5, 0.16, 1.15, '#a8744a', 6, 0.9);
    for (const a of [0.4, L - 0.8])
      for (const b of [0.24, -1])
        B.put('can', x0 + a, 1.3, wz + b, 0.56, 0.12, 0.56, '#6b4438', 6, 0.95, { rx: Math.PI / 2 });
    beam(B, [x0 + L, 1.32, wz - 0.4], [x0 + L + 1.1, 1.8, wz - 0.4], 0.09, '#6b4438', 6, 0.95);
    act(1, 'push', x0 + L + 1.4, wz - 0.4, -1.57, { t: 1.2, y: 1 });
    act(1, 'push', x0 + L + 1.3, wz + 0.2, -1.57, { t: 1.25, y: 1 });
  }
  {
    const [x, z] = narrow ? [19.4, -7.8] : [18.9, -9.9],
      y = 1;
    B.put('box', x, y - 0.5, z, 5, 4.4, 3.6, '#4a4358', 3, 0.8);
    B.put('box', x, y + 3.8, z, 5.3, 0.2, 3.9, '#f4f0e6', 2, 0.92);
    B.put('gable', x, y + 4, z, 4, 1.7, 5.4, '#ff5a1f', 4, 1, { ry: Math.PI / 2 });
    for (let i = 0; i < 3; i++)
      B.put('box', x - 1.7 + i * 1.3, y + 1.9, z + 1.82, 0.8, 1.1, 0.06, '#ffb45c', 5, 1.1);
    for (let i = 0; i < 2; i++)
      B.put('box', x + 2.52, y + 1.9, z - 0.8 + i * 1.5, 0.06, 1.1, 0.8, '#ffb45c', 5, 1.1);
    B.put('box', x + 1.2, y, z + 1.82, 1.2, 1.3, 0.06, '#2b2636', 6, 1);
    for (const [a, h] of [
      [-1.7, 6.6],
      [-0.2, 7.6],
    ]) {
      B.put('can', x + a, y, z - 1, 0.95, h, 0.95, '#5a5268', 3, 1.05);
      B.put('can', x + a, y + h, z - 1, 1.2, 0.4, 1.2, '#f4f0e6', 2, 1.15);
      smoke.push([x + a, y + h + 0.6, z - 1, 1.2]);
    }
    stamp(x - 2.5, z - 1.8, x + 2.5, z + 1.8, y + 4.6);
    hold(x - 3.4, z - 2.8, x + 3.6, z + 3);
    // the belt that carries new letter tiles out of the works
    const y1 = 1.55,
      zz = z + 4.4;
    B.put('box', x + 1.2, 1.4, z + 3.2, 1, 0.16, 3, '#3a3546', 2, 1.1);
    for (const b of [2.2, 3.4, 4.5])
      for (const a of [0.8, 1.6]) B.put('box', x + a, 1, z + b, 0.1, 0.4, 0.1, '#8d8fa3', 2, 1.1);
    spots.belt = [x + 1.2, y1 + 0.02, z + 1.8, zz];
    for (const [a, b, h] of [
      [2.6, 4.2, 0],
      [3.3, 4.6, 0],
      [2.9, 4.4, 0.56],
      [2.5, 5, 0],
    ]) {
      B.put('box', x + a, 1 + h, z + b, 0.56, 0.56, 0.56, h ? '#ffc93c' : '#fff6e2', 11, 1.4, {
        ry: b * 0.4,
      });
    }
    act(1, 'work', x + 0.2, z + 4.9, 1.2, { y: 1 });
    act(1, 'stand', x + 3.4, z + 5.6, 2.6, { y: 1 });
    hold(x, z + 1.5, x + 4.6, z + 6.2);
  }
  {
    const [tx, tz] = narrow ? [38, -13] : [32.6, -15.2],
      ty = Math.max(1, groundAt(tx, tz));
    B.put('box', tx, ty - 3, tz, 2.4, 6.6, 2.4, '#4a4358', 3, 0.95);
    B.put('box', tx, ty + 3.6, tz, 2.9, 0.36, 2.9, '#f4f0e6', 2, 1.1);
    B.put('pyr', tx, ty + 3.9, tz, 3, 1.9, 3, '#ff5a1f', 4, 1.2);
    spots.clock = [tx + 1.22, ty + 2.2, tz];
    B.put('can', tx + 1.2, ty + 2.2, tz, 2, 0.1, 2, '#f4f0e6', 2, 1.2, { rz: -Math.PI / 2 });
    stamp(tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2, ty + 4);
    hold(tx - 2, tz - 2, tx + 2, tz + 2);
  }
  // Botch and Fetch, between the works and the bomb, with a pile of blocks and somewhere to stack them
  spots.duo = narrow
    ? { botch: [24.6, -5.4], pile: [23.4, -3.1], stack: [27.4, -4.6], fetch: [21.4, -1.6] }
    : { botch: [22.9, -5.7], pile: [21.3, -2.5], stack: [26.7, -5.1], fetch: [24.6, -1.8] };
  {
    const { botch, stack } = spots.duo;
    hold(botch[0] - 2.4, botch[1] - 2.4, stack[0] + 1.6, botch[1] + 5);
  }
  way(
    narrow
      ? [
          [20, 5],
          [22.6, 1],
          [37, 1],
          [38, 5.4],
        ]
      : [
          [19.6, 5.4],
          [20.4, -3.4],
          [26.4, -0.6],
          [38.6, -0.6],
          [40, 5.8],
        ],
    0.7,
    24,
  );
  booth(B, 1, narrow ? 39 : 37.9, narrow ? -4.6 : -3.2, 1, 2, 1.3);
  carts.push({ p: main, s: 57, v: 1, load: 2 });
  if (!narrow) {
    booth(B, 1, 25.6, 8.6, 0, 3, 1.3);
    for (const [x, z] of [
      [30.4, 8.6],
      [31, 8.1],
      [30.9, 9],
    ])
      barrel(B, x, 1, z, 1.4);
    hold(29.6, 7.4, 31.8, 9.6);
    washing(B, [18.4, 1, 1.4], [21.4, 1, 1.4], 2, 1.6, R);
    hold(18, 0.8, 21.8, 2);
    act(1, 'sleep', 33.4, 8.6, 1.5, { y: 1.12 });
    hay(B, 34, 1, 8.9, 1.4);
    hold(32.4, 7.8, 35.4, 9.8);
    act(1, 'sit', 23.2, 1.2, 0.6, { y: 1 });
  }
  homes(
    B,
    1,
    narrow ? 4 : 8,
    (x, z) => groundAt(x, z) < 3 && (z > 7.6 || x < 22 || x > 38),
    (x, z, r) => ({
      h: 1.2 + r() * 0.9,
      wall: ['#fff3e0', '#ffe0c0'][(r() * 2) | 0],
      roof: ['#ff5a1f', '#4a4358', '#f4f0e6'][(r() * 3) | 0],
      t: 1 + r() * 0.7,
    }),
  );
  wood(B, 1, 30, ['cactus', 'cactus', 'gold', 'gold']);
  for (let i = 0; i < 40; i++) {
    const x = 29 + (R() * 2 - 1) * 14,
      z = -4 + (R() * 2 - 1) * 14,
      y = groundAt(x, z);
    if (y > 0.9 && free(x, z, 0.4) && near(x, z) > 1.2) {
      const s = 0.3 + R() * 0.6;
      B.put('box', x, y - 0.1, z, s, s * 0.8, s, pick(ora, x, z), 2, 0.9, { ry: R() * 3 });
    }
  }
  for (const p of [
    [18, 7],
    [24, 7],
    [30, 7.2],
    [36.5, 7],
    [40, -2],
    [38.6, -8],
  ])
    if (groundAt(...p) > 0.9) lit(B, ...p, 1.5);
  lamp(18.9, -7, 7, 0.8);
}
