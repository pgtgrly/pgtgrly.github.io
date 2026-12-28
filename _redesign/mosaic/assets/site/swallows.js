/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two swallows that lift off from the mouth of the amphora.
import { sin, oval, brush } from './paintbox.js';
import { cubic, courses, plate, lay, gemstone } from './artisan.js';
import {
  gold,
  night,
  deep,
  lapis,
  ink,
  basalt,
  sand,
  pale,
  shell,
  wave,
  pomp,
  madder,
  saffron,
  pool,
} from './stones.js';

function bird(p, c) {
  courses(p, cubic(-33, 10, -88, 1, -116, -16, -153, -47), cubic(-36, 18, -101, 15, -112, 1, -153, -47), 9, [
    pool,
    lapis,
    ink,
  ]);
  courses(p, cubic(-29, 18, -83, 12, -117, 34, -142, 51), cubic(-38, 24, -89, 23, -94, 30, -142, 51), 9, [
    ink,
    lapis,
    pale,
  ]);
  courses(
    p,
    cubic(-82, 14, -41, -22, 4, -42, 48, -24),
    cubic(-82, 14, -13, 81, 46, 32, 57, 4),
    12,
    [wave, pool, lapis, basalt, pale, shell, sand],
    night,
    6,
  );
  oval(c, 52, -17, 34, 35, ink, -0.2, night, 5);
  oval(c, 65, -11, 20, 19, pomp, 0.28);
  gemstone(c, 66, -28, 9, pale, gold);
  oval(c, 68, -27, 5, 5, night);
  brush(c, 'M79 -19 L115 -15 L76 -5Z', saffron, madder, 3);
}
function wing(p) {
  courses(
    p,
    cubic(14, -9, 4, -102, -89, -135, -169, -118),
    cubic(-8, 16, -83, -20, -54, -82, -169, -118),
    16,
    [gold, pale, pool, lapis, deep],
    night,
    5,
  );
  for (let j = 0; j < 3; j++) {
    const x = -160 + j * 30;
    courses(
      p,
      cubic(-17, -41, -48, -78, -74, -91, x, -99 + j * 22),
      cubic(-18, 16, -65, 5, -72, -62, x, -99 + j * 22),
      11,
      [wave, lapis, deep],
      night,
      4,
    );
  }
}
export function swallow(rate) {
  return {
    body: plate(-160, -62, 292, 124, rate, bird),
    wing: plate(-179, -145, 213, 180, rate, wing),
  };
}
export function skim(c, p, t) {
  const flap = sin(t * 4.2);
  c.save();
  c.rotate(0.48 + flap * 0.35);
  c.scale(0.72, 0.87);
  lay(c, p.wing, 34, -26, 0.2);
  c.restore();
  lay(c, p.body);
  c.save();
  c.rotate(flap * 0.6);
  c.scale(1, 0.86 + 0.17 * flap);
  lay(c, p.wing, 0, 0, -0.1);
  c.restore();
}
