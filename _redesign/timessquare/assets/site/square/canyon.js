/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The walls of the canyon: every building dark above and covered in signs below, and the great screens that light the street.
import { K } from './stuff.js';
import { AD } from './ads.js';
import { WALL, Z0 } from './place.js';

export function* canyon({ b, g, r, y, S, lay, curb, panel, catwalk }) {
  const run = (side, from, to, list) => {
    let at = 0;
    const len = Math.abs(to - from);
    for (const f of list) {
      const ww = f[0];
      if (at + ww > len + 0.5) break;
      b.to(side * WALL, 0, side < 0 ? from - at : to + at, (-side * Math.PI) / 2);
      f[1](ww);
      for (const [x, n] of [
        [ww, 1],
        [0, -1],
      ]) {
        const q = [
          [x, 0, 0.2],
          [x, 0, -30],
          [x, 5.4, -30],
          [x, 5.4, 0.2],
        ];
        b.face(n > 0 ? q : q.reverse(), [n, 0, 0], '#5a4d47', K.stone);
        for (let i = 0; i < 4; i++) {
          const z0 = -2 - i * 7,
            e = [
              [x + n * 0.04, 0.7, z0],
              [x + n * 0.04, 0.7, z0 - 5.4],
              [x + n * 0.04, 4.1, z0 - 5.4],
              [x + n * 0.04, 4.1, z0],
            ];
          b.face(
            n > 0 ? e : e.reverse(),
            [n, 0, 0],
            '#1b1c20',
            K.shop,
            [-1, -1, 1, 1],
            60 + i * 7,
            Math.round((5.4 / 8) * 255),
            Math.round((3.4 / 8) * 255),
          );
        }
      }
      at += ww;
    }
  };
  const tower = (o) => (ww) => y.tower(ww, { depth: 30, ground: 'shop', gh: 5.4, base: 0, steps: 1, ...o }),
    glass = (h, col = '#20242c') =>
      tower({ kind: K.curtain, h, col, trim: '#2a2d34', cw: 1.7, ch: 3.6, sign: ['shoes', 'coffee'] }),
    stone = (h, col) => tower({ h, col, trim: col, sign: ['deli', 'diner'] });
  run(-1, 60, -23, [
    [24, glass(74)],
    [31, stone(52, '#5a4d47')],
    [28, glass(96, '#1a222a')],
  ]);
  run(1, 60, -23, [
    [25, glass(88, '#1d1f28')],
    [40, stone(46, '#544a48')],
    [18, glass(70)],
  ]);
  yield;
  // where the side street goes: on, between more buildings, with its own lights
  for (const s of [-1, 1]) {
    g.to(0, 0, 0);
    lay(
      Math.min(s * (WALL + 1), s * 112),
      Z0 - 2,
      Math.max(s * (WALL + 1), s * 112),
      -23,
      0.01,
      '#232428',
      K.road,
    );
    for (const [z0, z1] of [
      [-90, Z0 + 0.5],
      [-23, 40],
    ])
      curb(Math.min(s * (WALL + 1), s * 112), z0, Math.max(s * (WALL + 1), s * 112), z1);
    b.to(s * 112, 0, s > 0 ? -58 : -8, (-s * Math.PI) / 2);
    y.tower(50, {
      depth: 12,
      h: 58,
      col: '#5a4d47',
      trim: '#6a5d56',
      ground: 'shop',
      gh: 5.4,
      base: 0,
      steps: 1,
      sign: ['records', 'pizza', 'jazz'],
    });
    for (const [zz, turn] of [
      [Z0 - 2, 0],
      [-23, Math.PI],
    ]) {
      const x0 = turn ? (s > 0 ? 112 : -64) : s > 0 ? 64 : -112;
      b.to(x0, 0, zz, turn);
      y.tower(48, {
        depth: 14,
        h: 44,
        col: '#4d423f',
        trim: '#5d504a',
        ground: 'shop',
        gh: 5.4,
        base: 0,
        steps: 1,
        sign: ['noodles', 'diner', 'coffee'],
      });
    }
    for (let i = 0; i < 4; i++) (y.b.to(0, 0, 0), y.mast(s * (46 + i * 17), i % 2 ? -25 : Z0 + 0.6, s * 3));
  }
  yield;
  // signs all the way down: the further, the smaller and the more of them
  const clutter = (side) => {
    let z = -44;
    while (z > -226) {
      const ww = 9 + r() * 8,
        q = side < 0 ? z : z - ww;
      b.to(side * WALL, 0, q, (-side * Math.PI) / 2);
      const mid = ww / 2;
      let h = 6.4 + r() * 1.5;
      const big = (z < -46 && z > -70) || (z < -80 && z > -102) || (z < -112 && z > -140);
      while (h < 34 + r() * 14) {
        const hh = 2.2 + r() * 7,
          w2 = ww * (0.55 + r() * 0.4),
          i = 5 + Math.floor(r() * 6);
        if (r() < 0.74) {
          if (!big || h > 38 || h + hh < 8)
            panel(i, mid, h, w2, hh, {
              px: 90,
              z: 0.4 + r() * 0.9,
              uv: [r() * 0.3, r() * 0.3, 0.7 + r() * 0.3, 0.7 + r() * 0.3],
              glow: z > -150 ? 0.9 : 0,
            });
        } else if (!big) {
          const s = y.pick(['pizza', 'records', 'noodles', 'diner', 'bagels', 'shoes', 'open']);
          b.wall(mid - w2 / 2, h, mid + w2 / 2, h + w2 * 0.21, 0.5, '#ffffff', K.sign, {
            seed: 1,
            a: S[s],
            b: 34,
          });
          y.lamp(mid, h + 1, 1.4, [18, 10, 9], 1, 14, [0, 0, 1]);
        }
        h += hh + 0.5 + r() * 1.6;
      }
      if (r() < 0.7)
        y.blade(
          side < 0 ? ww * 0.9 : ww * 0.1,
          7 + r() * 8,
          0.4,
          y.pick(['hotel', 'jazz', 'bar', 'eat']),
          7 + r() * 5,
          [20, 9, 9],
        );
      z -= ww + 0.4;
    }
  };
  run(-1, Z0 - 2, -240, [
    [22, stone(58, '#4d423f')],
    [30, glass(120, '#1b2029')],
    [24, stone(80, '#5d504a')],
    [34, glass(98)],
    [30, stone(66, '#4f4643')],
    [40, glass(130, '#1a1d26')],
  ]);
  run(1, Z0 - 2, -240, [
    [26, glass(104, '#1b1e27')],
    [20, stone(62, '#5a4e4b')],
    [34, stone(90, '#4c4442')],
    [28, glass(116)],
    [32, stone(70, '#574c48')],
    [40, glass(100, '#181c25')],
  ]);
  yield;
  clutter(-1);
  yield;
  clutter(1);
  yield;
  // the great ones, which light the street
  const L1 = (z) => b.to(-WALL, 0, z, Math.PI / 2),
    R1 = (z) => b.to(WALL, 0, z, -Math.PI / 2);
  L1(-46);
  panel(5, 10, 9, 18, 27, { film: AD.silk, gain: 1.5, light: true, z: 1.5 });
  catwalk(10, 9, 18, 2.4);
  L1(-82);
  panel(6, 8, 7, 15, 19, { film: AD.soda, gain: 1.4, light: true, z: 1.3 });
  L1(-114);
  panel(7, 11, 10, 20, 28, { film: AD.gold, gain: 1.3, light: true, z: 1.4 });
  R1(-68);
  panel(8, 11, 8, 21, 27, { film: AD.sunset, gain: 1.5, light: true, z: 1.5 });
  catwalk(11, 8, 21, 2.4);
  R1(-100);
  panel(9, 9, 7, 14, 20, { film: AD.card, gain: 1.2, light: true, z: 1.3 });
  R1(-138);
  panel(10, 12, 12, 20, 30, { film: AD.smoke, gain: 1.4, light: true, z: 1.4 });
  yield;
  return { L1 };
}
