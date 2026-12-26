/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Things that stay where they are: the microphone nobody is standing at, the reading glass in the index hall, the table in the back
   room, and the one who takes in everybody whose parent process is gone. */
import { LT } from './pal.js';
import { Clay, turn } from './clay.js';
import { botch } from './folk.js';
const { PI, abs } = Math;
const steel = { ramp: 'steel', k: 1.1, shine: 0.8, tight: 14 },
  dark = { ramp: 'steel', k: 0.6, shine: 0.5 },
  brass = { ramp: 'gold', k: 1.05, shine: 0.8, tight: 12 },
  ink = { lit: LT.black },
  cream = { lit: LT.cream },
  wood = { ramp: 'wood', k: 1.05, shine: 0.15, bump: [0.4, 0.3] },
  plum = { ramp: 'violet', k: 1.25, t: 0.14, shine: 0.22, tight: 9, bump: [0.3, 0.4], blot: [0.08, 0.16] },
  red = { ramp: 'brick', k: 1.1, shine: 0.3 },
  teal = { ramp: 'teal', k: 1.1, shine: 0.3 };
export function mic() {
  const c = new Clay();
  c.egg([0, 0, 2], [17, 17, 3], dark)
    .limb([0, 0, 3], [0, 0, 60], 1.6, 1.6, steel)
    .limb([0, 0, 58], [0, 0, 63], 2.8, 2.8, dark)
    .limb([0, 1, 62], [0, 5, 72], 3, 4.4, dark)
    .egg([0, 7, 79], [6.6, 6.6, 8.4], steel);
  for (let i = -2; i <= 2; i++)
    c.ring([0, 7, 79 + i * 2.6], 6.7 - abs(i) * 0.9, 0.5, dark, turn(0, PI / 2, 0));
  return c.ring([0, 7, 74], 6.4, 1.1, brass, turn(0, PI / 2, 0)).limbs(
    [
      [0, -1, 58],
      [-6, -4, 40],
      [-3, -3, 20],
      [-14, -6, 2],
      [-32, -4, 1.4],
    ],
    [1, 1, 1, 1, 1],
    dark,
    0.6,
  );
}
/* hangs from a rail. What is behind it really does look bigger: see main.js */
export function glass() {
  const c = new Clay();
  c.ring([0, 0, 34], 30, 3.6, brass)
    .ring([0, 0, 34], 25.6, 1.2, dark)
    .limb([0, 0, 66], [0, 0, 84], 5, 4, wood)
    .limb([0, 0, 84], [0, 0, 180], 1.3, 1.3, steel)
    .box([0, 0, 182], [16, 8, 5], 1.4, dark);
  return c.both((s) => c.ring([s * 9, 6, 188], 4, 1.6, brass));
}
export function table() {
  const c = new Clay();
  c.box([0, 0, 30], [38, 17, 2], 0.8, wood);
  for (const x of [-32, 32]) for (const y of [-12, 12]) c.limb([x, y, 0], [x, y, 29], 2, 2.4, wood);
  c.limb([-14, 0, 33], [-14, 0, 47], 8, 7, steel)
    .limb([-14, 0, 48], [-14, 0, 51], 7.4, 3, dark)
    .ring([-24, 0, 41], 5, 1.4, dark)
    .limb([-6, 2, 42], [-1, 5, 47], 2, 1.2, steel);
  for (const [x, y, m] of [
    [10, 6, red],
    [22, -4, cream],
    [28, 8, teal],
  ])
    c.limb([x, y, 33], [x, y, 40], 4, 4.2, m)
      .ring([x + 5.4, y, 37], 2.4, 0.8, m)
      .egg([x, y + 0.4, 41.6], [3.3, 3.3, 0.8], ink);
  return c;
}
// Botch on his break
export const resting = ({ mood = 'ok' } = {}) => botch({ look: 0, whole: true, mood, throws: 0.4 });
/* number one. She never sleeps, and she never leaves anybody behind */
export function init({ look = 0, blink = 0 } = {}) {
  const c = new Clay();
  c.egg([0, 0, 34], [44, 32, 34], plum, 8).egg([0, 0, 76], [27, 23, 25], plum, 12);
  c.both((s) => {
    c.limbs(
      [
        [s * 36, 6, 44],
        [s * 47, 20, 26],
        [s * 34, 32, 16],
      ],
      [10, 8, 9],
      plum,
      5,
    );
    for (const j of [-1, 0, 1]) c.limb([s * 34 + j * 4, 38, 14], [s * 32 + j * 4, 41, 10], 3, 2.4, plum, 1.4);
    const X = s * 10;
    if (blink) c.limb([X - 4.6, 21.4, 80], [X + 4.6, 21.4, 80], 1.2, 1.2, ink);
    else
      c.egg([X, 19, 80], [6.4, 4, 7.4], cream)
        .egg([X + look * 1.6, 22.4, 79], [3, 1.6, 4.2], ink)
        .egg([X + look * 1.6 - 1.2, 23.8, 81], 1.2, cream);
    c.limb([X - s * 4.4, 21, 89], [X + s * 5, 18.6, 88], 1.5, 1.4, { ramp: 'violet', k: 0.5 }).egg(
      [s * 9, -4, 100],
      [8, 7, 6],
      plum,
      4,
    );
  });
  return c
    .limbs(
      [
        [-6, 23, 68],
        [0, 24, 66],
        [6, 23, 68],
      ],
      [1, 1.1, 1],
      ink,
    )
    .ring([0, 0, 58], 22, 2.4, brass, turn(0, PI / 2 - 0.12, 0))
    .egg([0, 27, 50], [9, 2.4, 9], brass)
    .box([0, 29.6, 50], [1.4, 1, 5.4], 0.3, ink)
    .box([-1.7, 29.6, 53.6], [1.6, 1, 1.2], 0.3, ink)
    .box([0, 29.6, 45], [3.4, 1, 1], 0.3, ink);
}
