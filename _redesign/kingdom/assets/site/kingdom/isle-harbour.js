/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third island: the harbour the talks sailed to, ships nose to tail along one long quay.
import { smooth, noise } from '../kit/shape.js';
import { groundAt, stamp, lamp } from './engine.js';
import { wide, wall } from './letters.js';
import { washing, crate } from './bricks.js';

export function harbour(K) {
  const {
    narrow,
    talks,
    R,
    carts,
    cranes,
    spots,
    lit,
    hold,
    act,
    lay,
    pick,
    cols,
    step,
    way,
    homes,
    wood,
    booth,
  } = K;
  const C = K.isles[2];
  const sands = cols(['#f7dca0', '#f3d391', '#fbe6b4']),
    dune = cols(['#b9cf6c', '#cbd878', '#a8c763']),
    flags = cols(['#e4cfae', '#dcc5a2']),
    HX = narrow ? -21 : -19,
    HZ = -44,
    QZ = narrow ? HZ + 5.6 : HZ + 8.2,
    hc = narrow ? 0.33 : 0.34;
  lay(
    2,
    (x, z, e) => {
      if (e > 1 || z > QZ) return null;
      const back = step(4.4 * smooth(-3.4, -13, z - HZ + 1.2 * noise(x * 0.18, z * 0.18, 8)), 1),
        q = z > QZ - 3.6;
      return {
        h: 1 + back,
        c: q ? flags[(Math.floor(x) + Math.floor(z)) & 1] : back ? pick(dune, x, z) : pick(sands, x, z),
        k: back ? 0 : q ? 0 : 1,
      };
    },
    17.6,
    15,
  );
  wall(C, 'TALKS', {
    x: HX,
    z: HZ,
    c: hc,
    depth: 0.7,
    stone: '#1d3f9e',
    look: 1,
    crown: false,
    lit: false,
    delay: 0.5,
  });
  {
    const w = wide('TALKS') * hc;
    hold(HX - 1, HZ - 2.4, HX + w + 1, HZ + 1.2);
    for (let i = 0; i < w; i += 1)
      C.put('box', HX + i + 0.4, 1, HZ - 1.4, 0.16, 0.9 + 0.16 * (i % 2), 0.16, '#fff8ea', 2, 0.9);
    C.put('box', HX + w / 2, 1.62, HZ - 1.4, w, 0.1, 0.1, '#fff8ea', 2, 0.9);
    C.put('box', HX + 14, 0.7, QZ + 0.1, 33, 0.5, 0.5, '#c9a27c', 3, 0.6);
  }
  const quay = way(
    [
      [-15.5, QZ - 2],
      [HX + 30, QZ - 2],
    ],
    0,
    30,
  );
  way(
    [
      [-15.5, QZ - 2],
      [HX + 1, HZ + 2.4],
      [HX + 17, HZ + 2.4],
      [HX + 19, HZ - 6],
    ],
    0.8,
    20,
  );
  carts.push({ p: quay, s: 6, v: 0.9, load: 3 }, { p: quay, s: 19, v: -1, load: 0 });
  // the first three lie along the quay, any more ride at anchor behind them
  const berth = (i) => HX + (narrow ? 7.4 + 7.2 * i : 10.8 + 7.8 * i);
  spots.ships = talks
    .slice(0, 6)
    .map((_, i) => [berth(i % 3) + (i > 2 ? 3 : 0), QZ + 2.35 + (i > 2 ? 7 : 0)]);
  [0, 1, 2].forEach((i) => {
    const x = berth(i);
    for (const a of [-2.6, 2.2]) {
      C.put('can', x + a, 0.9, QZ - 0.35, 0.3, 0.62, 0.3, '#4a4058', 2, 1);
    }
    C.put('box', x - 0.4, 1.02, QZ + 0.7, 0.9, 0.1, 2, '#b98a5e', 6, 1.3, { rx: 0 });
    act(2, 'carry', x + 0.6, QZ - 1.1, 3.14, { y: 1 });
    act(2, 'wave', x - 1.4, QZ - 0.8, 3.3, { y: 1 });
    for (const [a, b, h] of [
      [1.6, -1.2, 0],
      [2.2, -1, 0],
      [1.9, -1.1, 0.48],
    ])
      crate(C, x + a, 1 + h, QZ + b, 1.2, 0.56, a, ['#c08a58', '#d9a771', '#a8744a'][(i + (h ? 1 : 0)) % 3]);
    hold(x + 1, QZ - 1.9, x + 2.8, QZ);
  });
  {
    const [x, z] = narrow ? [HX + 14.3, HZ - 1.1] : [HX + 15.6, HZ - 3.4],
      y = Math.max(1, groundAt(x, z));
    C.put('can', x, y - 0.6, z, 3.2, 0.9, 3.2, '#d9c4a4', 3, 0.7);
    C.put('can', x, y, z, 2, 5.6, 2, '#fffaf0', 3, 0.85);
    C.put('can', x, y + 1.3, z, 2.05, 1.05, 2.05, '#ef6f4f', 3, 0.95);
    C.put('can', x, y + 3.5, z, 2.03, 0.95, 2.03, '#ef6f4f', 3, 1.05);
    C.put('can', x, y + 5.6, z, 2.6, 0.24, 2.6, '#fffaf0', 2, 1.15);
    C.put('can', x, y + 5.84, z, 1.2, 1.1, 1.2, '#fff0c9', 8, 1.2);
    C.put('cone', x, y + 6.9, z, 1.9, 1.2, 1.9, '#ef6f4f', 4, 1.3);
    C.put('box', x, y, z + 1, 0.56, 0.95, 0.1, '#2f6fd0', 6, 1.1);
    spots.light = [x, y + 6.4, z];
    stamp(x - 1, z - 1, x + 1, z + 1, y + 5);
    hold(x - 1.8, z - 1.8, x + 1.8, z + 2);
    lamp(x, z, 9);
  }
  cranes.push({
    id: 2,
    x: berth(2) - 3.7,
    y: 1,
    z: QZ - 1.3,
    h: 5.2,
    r: 3.4,
    a0: 0.3,
    a1: 2.4,
    ph: 3,
    t: 0.9,
    c: '#c08a58',
    crate: true,
  });
  booth(C, 2, HX + 3.4, HZ + 4.9, 0, 1, 1.2);
  if (!narrow) {
    booth(C, 2, HX + 7.2, HZ + 4.9, 0, 3, 1.3);
    booth(C, 2, HX + 16.8, HZ + 4.4, 0, 2, 1.4);
    washing(C, [HX + 9.6, 1, HZ + 4.6], [HX + 13.4, 1, HZ + 4.6], 2, 1.6, R);
    hold(HX + 9, HZ + 4, HX + 14, HZ + 5.4);
  }
  for (const a of [4.4, 23]) act(2, 'fish', HX + a, QZ - 0.25, 0, { y: 0.72 });
  act(2, 'sleep', HX + 12.4, QZ - 1.5, 1.4, { y: 1.5 });
  for (const a of [11.8, 12.4, 13])
    C.put('box', HX + a, 1, QZ - 1.5, 0.7, 0.5, 0.7, '#d9c08a', 6, 1.3, { ry: a });
  hold(HX + 11, QZ - 2.4, HX + 14, QZ - 0.6);
  homes(
    C,
    2,
    narrow ? 20 : 27,
    (x, z) => z < HZ - (narrow ? 4 : 6) || (x > HX + 19 && z < QZ - 4),
    (x, z, r) => ({
      dome: r() < 0.2 && x > HX + 16,
      h: 1.15 + r() * 1.5,
      wall: '#fffaf0',
      roof: ['#ef6f4f', '#ef6f4f', '#f58a5c', '#f0b545'][(r() * 4) | 0],
      t: 0.8 + r() * 0.8,
    }),
  );
  wood(C, 2, 44, ['round', 'tall', 'round']);
  for (const p of [
    [HX + 1.4, HZ + 3.4],
    [HX + 8.8, HZ + 3.4],
    [HX + 15, HZ + 3.4],
    [HX + 21, HZ + 3],
    [HX + 5, QZ - 0.7],
    [HX + 13.6, QZ - 0.7],
  ])
    if (groundAt(...p) > 0.9) lit(C, ...p, 1.5);
}
