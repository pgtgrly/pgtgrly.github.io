/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All of them at night, round the one light. Each turns its back to it, so it goes in circles, and always a little too far
import { mix, sin, cos, hypot, TAU, random } from './paintbox.js';
import { step as part } from './hours.js';
import { unit, cross, minus } from './forms.js';

export function flock(bugs, shop, many, fine) {
  const dice = random(991),
    all = Array.from({ length: many }, (_, i) => ({
      kind: i % 5,
      r: 2.6 + dice() ** 0.8 * (fine ? 12 : 9),
      a: dice() * TAU,
      tip: (dice() - 0.5) * 2.4,
      w: (0.5 + dice() * 0.7) * (dice() > 0.3 ? 1 : -1),
      hue: dice(),
      size: 0.46 + dice() * 0.34,
      p: dice() * 9,
    }));
  const spark = (hue) => [0.5 + 0.5 * cos(TAU * hue), 0.5 + 0.5 * cos(TAU * (hue - 0.33)), 0.5 + 0.5 * cos(TAU * (hue - 0.67))]; // prettier-ignore
  return {
    // lamp: where the light is. wild: 1 just after somebody has frightened them
    draw({ u, t }, lamp, wild) {
      const come = part(u, 3.1, 3.4),
        go = part(u, 3.72, 3.95);
      if (come <= 0 || go >= 1) return;
      for (const b of all) {
        const place = (q) => {
          const r = b.r * mix(3.2, 1, come) * (1 + go * 3 + wild * 1.6) + 0.7 * sin(q * 1.7 + b.p),
            a = b.a + q * b.w,
            z = sin(a) * r * 0.85;
          return [
            lamp[0] + cos(a) * r,
            lamp[1] + 0.2 + sin(b.tip) * z + 0.6 * sin(q * 2.3 + b.p * 3) - (1 - come) * 8,
            lamp[2] + cos(b.tip) * z,
          ];
        };
        const p = place(t);
        if (p[2] > -4) continue;
        const z = unit(minus(p, place(t + 0.05))),
          // its back to the light
          away = unit(minus(p, lamp)),
          x = unit(cross(unit([away[0] * 0.5, 1 + away[1] * 0.5, away[2] * 0.5]), z)),
          y = cross(z, x),
          k = b.size,
          m = [x[0] * k, y[0] * k, z[0] * k, p[0], x[1] * k, y[1] * k, z[1] * k, p[1], x[2] * k, y[2] * k, z[2] * k, p[2]]; // prettier-ignore
        bugs.put(b.kind, m, { open: 0.9, hue: b.hue, glow: 0.14 });
        bugs.wings(m, [1, 1, 0.3 + 0.7 * sin(t * 40 + b.p), 0.75]);
        shop.mote(
          p[0],
          p[1],
          p[2] + 0.3,
          k * 1.7,
          spark(b.hue),
          (0.16 * 60) / (60 + hypot(...minus(p, lamp)) ** 2),
          0,
        );
      }
    },
  };
}
