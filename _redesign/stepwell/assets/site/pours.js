/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Anything that pours down the stairs: sand in May, water in July.
import { smooth } from './kit/shape.js';
import { motes } from './kit/nature.js';
import { falls } from './falls.js';

export function* pours({ w, D }) {
  const sand = falls(w, {
      cover: 0.5,
      wide: [0.5, 1.5],
      speed: 2,
      color: [0.92, 0.58, 0.28],
      grain: 1,
      seed: 6,
      reach: 0.1,
    }),
    storm = motes(w, {
      n: Math.round(2600 * D),
      box: [34, 18, 34],
      size: [0.012, 0.05],
      fall: [9, -0.6, 2.4],
      drift: 0.8,
      color: [0.95, 0.6, 0.32],
      alpha: 0.5,
      glow: false,
      streak: 0.035,
      near: 0.6,
    }),
    sp = w.part({
      from: 3.45,
      to: 4.8,
      update(dt, u) {
        sand.userData.u.uAmt.value = smooth(3.5, 3.9, u) * smooth(4.8, 4.4, u);
        sand.light(w.light);
        storm.userData.u.uA.value = 0.55 * sand.userData.u.uAmt.value;
      },
    });
  sp.group.add(sand, storm);
  w.shake = 0;
  yield 4;
}
