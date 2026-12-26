/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The red stair you are standing on, and what stands on the ground.
import { K } from './stuff.js';
import { STEEL } from './build.js';
import { Z0 } from './place.js';

export function street({ w, b, L, y, narrow, neon }) {
  b.to(0, 0, 0);
  const steps = 13,
    z1 = 1.4,
    run2 = 0.98;
  for (let i = 0; i < steps; i++)
    b.box(0, 0.15, z1 + run2 * (i + 0.5), 17, 0.27 * (i + 1), run2, '#a01014', K.red, { no: 'bu', ao: 200 });
  b.box(0, 0.15, z1 + run2 * steps + 3.5, 17, 0.27 * steps, 7, '#a01014', K.red, { no: 'u', ao: 90 });
  for (const s of [-1, 1]) {
    b.bar([s * 8.4, 1.2, z1], [s * 8.4, 1.2 + 0.27 * steps, z1 + run2 * steps], 0.035, STEEL);
    for (let i = 0; i <= steps; i += 2)
      b.box(s * 8.4, 0.15 + 0.27 * i, z1 + run2 * i, 0.05, 1.06, 0.05, STEEL, K.metal, { no: 'tu' });
  }
  L.add([0, 0.9, -1], [30, 1.6, 1.4], 4, 17, [0, 0.1, -1]);
  w.stairs = { steps, z1, run: run2, rise: 0.27 };
  /* on the ground */
  b.to(0, 0.15, 0);
  for (const z of [-20, 34, -52, -84, -120, -160]) {
    y.mast(-28, z, 5);
    y.mast(28, z - 6, -5);
  }
  y.signal(-12.2, -22.4, 1, 2, -5);
  y.signal(12.2, -22.4, 1, 0, 5);
  y.signal(-28, Z0 + 1.6, 1, 2, 5);
  y.signal(28, Z0 + 1.6, 1, 0, -5);
  y.hydrant(12, -9);
  y.basket(-11.6, -12);
  y.basket(11.8, 3);
  y.boxes(-31, -12, 3);
  y.cart(9.6, -15.5);
  b.to(0, 0, 0);
  y.stack(-23, -31);
  w.stackAt = [-23, 2.5, -31];
  for (const [x, z, n2, t] of [
    [-6, -19.4, 4, 0],
    [5, -20.4, 3, 0],
  ]) {
    b.to(x, 0.15, z, t);
    for (let i = 0; i < n2; i++) {
      const a = i * 2.35 - n2 * 1.17;
      for (const h of [0.18, 1.02]) b.box(a, h, 0, 2.2, 0.05, 0.05, '#8b9096', K.metal);
      for (let k = 0; k <= 11; k++)
        b.box(a - 1.07 + k * 0.194, 0.18, 0, 0.022, 0.86, 0.022, '#8b9096', K.metal, { no: 'tu' });
      for (const e of [-0.8, 0.8]) b.box(a + e, 0, 0, 0.05, 0.2, 0.6, '#8b9096', K.metal);
    }
  }
  if (!w.band) {
    const F = w.boards.lay('last', narrow ? 340 : 430, w.last.width);
    w.boards.hang(F, w.last.at, 0, 4, 3.5, 9);
    b.to(0, 0, w.last.at[2] - 0.06);
    neon(0, w.last.at[1] - F.h, F.m, F.h, 0, '#ffc93d', 0.2);
    L.add([0, w.last.at[1] - F.h / 2, w.last.at[2] + 3], [30, 22, 10], 6, 30, [0, 0, 1]);
  }
}
