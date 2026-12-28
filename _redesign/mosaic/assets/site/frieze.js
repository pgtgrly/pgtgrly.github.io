/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hooked waves and olive crowns that recur across the floor.
import { cubic, courses, gemstone, plate, lay } from './artisan.js';
import { cos, sin, PI, line, place } from './paintbox.js';
import {
  deep,
  pale,
  gold,
  pomp,
  wave,
  surf,
  pool,
  shell,
  night,
  saffron,
  lapis,
  olive,
  herb,
} from './stones.js';

// Swell with a hooked end. Each crest is turned into the next, so
// changing its height also changes the apparent direction of flow.
export function crest(p) {
  const { c } = p;
  const a = cubic(-141, 63, -56, 64, 15, -117, 110, -6);
  const b = cubic(-141, 67, -56, 66, 39, 64, 110, 8);
  courses(p, a, b, 21, [pale, surf, wave, pool, lapis, deep]);
  p.stripe((t) => [-73 + 128 * t, 49 - 36 * sin(PI * t), 9 * sin(t * PI)], shell, 12);
  c.save();
  c.translate(66, -2);
  const f = (t) => {
    const r = 56 - t * 51,
      j = -1.35 + 7.72 * t;
    return [r * cos(j), 1.04 * r * sin(j), 18 - 11 * t];
  };
  p.stripe(f, night, 30);
  p.stripe(
    (t) => {
      const [x, y, h] = f(t);
      return [x, y, h * 0.72];
    },
    (t) => (t % 4 ? pale : surf),
    28,
  );
  gemstone(c, 56, -27, 6, pale, wave);
  gemstone(c, 60, -45, 3.7, gold, pool);
  c.restore();
}
// A line of relief waves and the brighter rim that moves across it.
export function breakers(rate) {
  return plate(-157, -79, 294, 167, rate, crest);
}
export function whitecaps(c, model, t, x, y, n, d = 0.77) {
  for (let i = 0; i < n; i++) {
    const q = i - (n - 1) / 2;
    const a = 0.124 * q;
    const f = 1 - 0.087 * Math.abs(q);
    lay(
      c,
      model,
      x + d * (q * 167 + 8 * sin(t + q * 0.76)),
      y + d * (9 * sin(t * 1.36 + q * 0.87) - 16 * q * q),
      -a,
      d * f,
    );
  }
}

// Branches of green glass take the place of a cap or crown.
export function laurel(p, c, ink = olive) {
  line(c, 'M-136 7 Q-24 -28 132 -12', night, 11);
  line(c, 'M-136 7 Q-24 -28 132 -12', gold, 5);
  for (let j = 0; j < 6; j++) {
    const x = -117 + j * 42,
      y = (0.15 * (x + 20) ** 2) / 152 - 16;
    for (const side of [-1, 1]) {
      place(c, x, y, side * (0.82 - 0.057 * j) - 0.06, 0.86, () => {
        const a = cubic(0, 0, 26, -14, 48, -26, 74, 0);
        const b = cubic(0, 0, 21, 8, 56, 31, 74, 0);
        courses(p, a, b, 6, [pale, herb, ink], night, 3);
      });
    }
    gemstone(c, x + 7, y, 6, saffron, pomp);
  }
}
