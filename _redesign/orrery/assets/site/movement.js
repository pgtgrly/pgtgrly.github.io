/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand-wound gear train. The winding spring and the release each drive their own lever.

import { PI, sin, cos, ease } from './paintbox.js';
import { gold, rose, silver, garnet, lake, pearl, arm, lens, sheet, plate, alloy, shade } from './forge.js';
import { transmission } from './wheels.js';
import { medallion, weights } from './medallion.js';
import { guest } from './fob.js';
import { clocksmiths } from './clocksmiths.js';

function frame(c) {
  for (let sign of [-1, 1]) {
    arm(c, sign * 410, 163, sign * 364, -201, 50);
    arm(c, sign * 240, 154, sign * 317, -236, 36, silver);
    arm(c, sign * 366, -201, sign * 160, -283, 33);
    lens(c, sign * 366, -201, 27, lake);
    lens(c, sign * 317, -236, 21, garnet);
    arm(c, sign * 370, -201, sign * 473, -44, 17, rose);
    arm(c, sign * 473, -44, sign * 425, 164, 24, silver);
    lens(c, sign * 473, -44, 21, pearl);
    plate(c, sign * 362 - 80, 116, 160, 45, 12, alloy(c, 0, 116, 0, 164), shade, 2.8);
  }
}

export function movement() {
  const rack = sheet(1020, 519, frame, 1, 1, -56);
  const hands = clocksmiths(),
    dial = medallion(),
    row = weights();
  const gears = transmission(
    [
      [-1, 0, 72, 9, gold, garnet],
      [0, 0.468, 35, 7, rose, lake],
      [0, PI - 0.468, 35, 7, rose, lake],
      [1, -0.45, 18, 5, gold, pearl],
      [2, PI + 0.45, 18, 5, gold, pearl],
      [0, -0.66, 27, 5, silver, garnet],
      [0, PI + 0.66, 27, 5, silver, garnet],
    ],
    6.48,
    1,
  );
  let turn = 0,
    lead = 0,
    wound = 0,
    shifted = -42,
    last = -42,
    n = 0,
    direction = 1,
    open = 0;
  function reveal(s) {
    if (s.calm) return n % 2;
    const k = ease((s.t - last) / 0.85);
    return open + ((n % 2) - open) * k;
  }
  function wind(s) {
    if (s.calm) return turn;
    return lead + (turn - lead) * ease((s.t - shifted) / 0.87);
  }
  function rotate(s, d) {
    lead = wind(s);
    turn += d;
    shifted = s.t;
    direction = d;
  }
  return {
    press(s) {
      open = reveal(s);
      last = s.t;
      wound++;
      n++;
      rotate(s, 1);
    },
    change(s, d) {
      rotate(s, d);
      last = -42;
      open = n = wound = 0;
    },
    draw(s) {
      const { app, c } = s;
      const t = s.calm ? 0 : s.t;
      const x = wind(s);
      const t1 = s.t - last;
      const t2 = s.t - shifted;
      const flick = s.calm ? 0 : sin(PI * ease(t2 / 0.45)) * direction;
      const lift = s.calm
        ? wound % 2
        : sin(PI * ease(t1 / 1.36)) + 0.36 * ease(t2 / 0.22) * (1 - ease(t2 / 0.73));
      const r = 0.16 * t + 1.74 * x;
      rack(c);
      gears(c, 0, -99, r);
      dial(c, app, t, r, flick, lift);
      if (app?.guest === 'fizz') guest(c, t, lift);
      hands(c, s.calm ? 1.52 : t + 0.17 * cos(t), r, lift);
      row(c, app, t, r, reveal(s), lift);
    },
  };
}
