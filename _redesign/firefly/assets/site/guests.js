/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whoever taps is one more firefly, a golden one. It goes on where the finger was, stays there and keeps the beat, and at
// the end all of them are found again in the valley (valley.js).
import { flash } from './beat.js';
import { sin, clip } from './paintbox.js';
import { GOLD } from './moods.js';

const MOST = 26;

export function guests() {
  let list = [];
  return {
    get list() {
      return list;
    },
    add(x, y, z, t, wide) {
      list.push({ x, y, z, t, wide, turn: list.length * 1.7 });
      if (list.length > MOST) list = list.slice(-MOST);
    },
    draw(T, t, clock) {
      const on = flash(clock.at(t), clock.every);
      for (const p of list) {
        const age = t - p.t,
          // the first moment, and from then on with the others
          new_ = clip(age * 11) * (1 - clip((age - 0.45) / 0.9)),
          b = Math.max(new_ * 1.2, age > 1.2 ? on : 0, 0.16);
        const x = p.x + sin(t * 0.8 + p.turn) * p.wide * 0.35,
          y = p.y + sin(t * 1.1 + p.turn * 2) * p.wide * 0.3;
        T.light(x, y, p.z, p.wide * (1 + new_ * 1.2), GOLD, b, {
          throws: p.wide * (3 + new_ * 5),
          power: 0.55,
          warm: true,
          least: 4,
        });
      }
    },
  };
}
