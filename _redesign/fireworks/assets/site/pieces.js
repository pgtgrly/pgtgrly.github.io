/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fountains, a waterfall off the bridge, a shell for the water: pieces more than one part of the programme uses.
import { clamp, mix } from './kit/shape.js';
import { PLACE } from './city.js';
import { SALT, pick } from './stars.js';

export const pieces = {
  // a shell for the water: half of it above the river, half of it mirrored
  splash(x, z) {
    const E = this.sky.eye,
      k = clamp(Math.hypot(x - E[0], E[1], z - E[2]) / 330, 0.06, 1.3),
      at = [x, 0.6, z];
    this.flash([x, 2 * k, z], 16 * k, 3, 0.1);
    this.add({
      kind: 0,
      stuff: 2,
      at,
      v: [0, 12 * k, 0],
      c0: SALT.gold,
      c1: pick(this.r, [SALT.green, SALT.red, SALT.ice]),
      n: 260 * this.mult,
      segs: 9,
      speed: 85 * k,
      drag: 2.4,
      g: 9 * k,
      life: 1.7,
      shut: 0.6,
      T: 2800,
      X: [0, 0, 0, 0.1],
      gain: 1.6,
      lamp: {
        p: [x, 6 * k, z],
        c0: [1, 0.6, 0.24],
        c1: [1, 0.5, 0.3],
        I: 7,
        life: 1.7,
        rise: 0.1,
        R: 34 * k,
      },
    });
    this.smoke([x, 4 * k, z], 4, 10 * k, 16 * k);
    this.noise(at, 'burst', 0.5);
  },
  gerb(
    x,
    y,
    z,
    {
      dir = [0, 1, 0],
      spread = 0.2,
      speed = 60,
      life = 1.7,
      n = 2200,
      secs = 6,
      T = 2900,
      gain = 0.6,
      c0,
      c1,
      stuff = 1,
      lamp,
    } = {},
  ) {
    return this.add({
      kind: 6,
      stuff,
      at: [x, y, z],
      v: [spread, 0, 0],
      X: [...dir, secs],
      n: n * this.drip,
      segs: 4,
      speed,
      life,
      drag: 1.3,
      g: 13,
      shut: 0.28,
      gain,
      T,
      c0,
      c1,
      wide: 1.1,
      end: secs + life + 1.2,
      lamp,
    });
  },
  // gold pouring off the whole length of the bridge
  falls(secs = 9, gain = 0.62, n = 17000) {
    const B = PLACE.bridge;
    for (const o of [-9]) {
      const a = B.at(70, o, B.y - 1),
        b = B.at(B.L - 120, o, B.y - 1);
      this.add({
        kind: 9,
        stuff: 1,
        at: a,
        v: b.map((v, i) => v - a[i]),
        X: [0, 0, 0, secs],
        n: n * this.drip,
        segs: 4,
        life: 2.1,
        drag: 0.9,
        g: 9,
        shut: 0.34,
        gain,
        T: 3300,
        wide: 1.05,
        end: secs + 3.2,
      });
      for (const k of [0.25, 0.7])
        this.lamp({
          p: a.map((v, i) => mix(v, b[i], k)),
          c0: [1, 0.74, 0.42],
          c1: [1, 0.74, 0.42],
          I: 5,
          life: secs + 2,
          rise: 1,
          R: 40,
        });
    }
  },
};
