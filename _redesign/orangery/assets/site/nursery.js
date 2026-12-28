/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crown is fixed to the trunk, the watering can rocks forward and the fruit ripens on its own stems.

import { PI, sin, cos, ease } from './paintbox.js';
import { gardeners } from './gardeners.js';
import { topiary } from './topiary.js';
import { petal } from './canopy.js';

export function nursery(plant, bee) {
  const pair = gardeners(plant),
    bush = topiary(plant, bee);
  let count = 0,
    touched = -10,
    lifted = 0,
    changed = -10,
    way = 1;
  const opened = (s) =>
    s.calm ? count % 2 : lifted + ((count % 2) - lifted) * ease((s.t - touched - 0.4) / 1.21);
  return {
    press(s) {
      lifted = opened(s);
      touched = s.t;
      count++;
    },
    change(s, d) {
      count = lifted = 0;
      touched = -10;
      changed = s.t;
      way = d;
    },
    draw(s) {
      const { c, app, calm } = s;
      const age = s.t - touched;
      const t = calm ? 0 : s.t;
      const up = calm ? count % 2 : ease(age / 0.53) * (1 - ease((age - 1.7) / 0.9));
      const pour = calm ? up : ease((age - 0.12) / 0.46) * (1 - ease((age - 1.54) / 0.94));
      const change = calm ? 0 : sin(PI * ease((s.t - changed) / 0.42)) * way;
      bush.roots(c);
      pair.pots(c);
      bush.hedge(c, app, t, change, up);
      pair.tend(c, t, up, pour, app?.guest === 'fizz');
      pair.bench(c);
      bush.row(c, app, t, opened(s), up);
      if (!calm && age < 3) {
        for (let j = 0; j < 13; j++) {
          const p = (age * 0.34 + 0.73 * j) % 1;
          const x = 217 * cos(j * 2.49) + 68 * sin(j + p * 7);
          c.save();
          c.globalAlpha *= sin(p * PI) * up;
          petal(c, x, -190 + 410 * p, t + j, 1.13);
          c.restore();
        }
      }
    },
  };
}
