/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two tessellated swimmers. The fin and tail move on separate bronze pins.
import { sin, oval, line, brush, PI } from './paintbox.js';
import { cubic, courses, gemstone, plate, lay } from './artisan.js';
import { basalt, pool, deep, wave, lapis, pale, shell, madder, gold, sand, surf, night } from './stones.js';

function flank(p, c) {
  const shine = (i) => (i % 5 === 0 ? shell : surf),
    shade = (i) => (i % 6 === 1 ? wave : pool);
  // The far flipper and the backswept fin
  courses(p, cubic(82, 18, 71, 56, 82, 84, 128, 88), cubic(123, 14, 112, 39, 126, 55, 128, 88), 9, [
    deep,
    lapis,
    pool,
    wave,
  ]);
  courses(
    p,
    cubic(-63, -61, -50, -101, -69, -132, -116, -150),
    cubic(35, -61, 9, -137, -55, -158, -116, -150),
    10,
    [deep, lapis, wave, surf, pool, lapis],
  );

  const cheek = cubic(-227, 38, -144, -143, 131, -169, 206, 5);
  const belly = cubic(-216, 65, -90, -28, 98, 87, 192, 36);
  courses(
    p,
    cheek,
    belly,
    34,
    [lapis, wave, shine, wave, shade, pool, lapis, deep, basalt, pale, shell, sand],
    night,
    9,
  );
  // A bronze band joins the articulated tail to the body.
  p.stripe(
    (t) => [-224 + 14 * t, 32 + 30 * t, 12],
    (i) => (i === 1 ? pale : gold),
    4,
  );
  gemstone(c, -219, 48, 5.4, madder, gold);
  p.stripe(
    (t) => {
      const a = cheek(0.12 + t * 0.62);
      return [a[0], a[1] + 18 + 10 * t, 9 * sin(PI * t)];
    },
    shell,
    19,
  );

  brush(
    c,
    'M180 -13 Q196 -8 211 4 Q225 9 271 15 Q291 18 282 30 Q279 48 245 47 L180 46Q171 42 160 30',
    night,
    night,
    6,
  );
  courses(
    p,
    cubic(175, -13, 207, 13, 231, 10, 276, 19),
    cubic(157, 8, 181, 35, 239, 21, 278, 28),
    10,
    [lapis, wave, pool],
    night,
    1,
  );
  courses(
    p,
    cubic(164, 20, 182, 37, 247, 27, 278, 33),
    cubic(175, 39, 200, 49, 272, 46, 275, 36),
    10,
    [pale, shell],
    night,
    1,
  );
  line(c, 'M153 5 Q166 6 174 24 Q191 37 214 32 L274 30', night, 5);
  line(c, 'M150 10 Q156 0 167 5', night, 4.7);
  // A cabochon eye and two bronze lashes
  oval(c, 139, -27, 31, 25, night, 0.31);
  oval(c, 139, -27, 26.3, 19.8, pale, 0.29);
  oval(c, 146, -25, 14.8, 16.4, night, 0.39);
  oval(c, 151, -32, 5, 5, shell);
  line(c, 'M105 -54 Q135 -84 166 -53', night, 6);
  line(c, 'M107 -58 Q135 -78 156 -64', gold, 4);
  for (let j = 0; j < 4; j++) gemstone(c, 72 - j * 18, -39 - j * 2, 4.4 - j * 0.43, pale, lapis);
}

function tail(p) {
  courses(
    p,
    cubic(8, -3, -31, -55, -71, -37, -122, -47),
    cubic(3, 8, -35, 6, -81, 5, -122, -47),
    9,
    [wave, surf, pool, lapis, deep],
    night,
    6,
  );
  courses(
    p,
    cubic(-15, -7, -34, 27, -33, 56, 21, 108),
    cubic(8, 5, 53, 46, 6, 75, 21, 108),
    9,
    [deep, lapis, pool, surf, wave],
    night,
    6,
  );
  p.stripe((t) => [-6 - 98 * t, -9 - 23 * t, 8 * sin(PI * t)], pale, 9);
  p.stripe((t) => [5 - 5 * sin(PI * t), 10 + 79 * t, 7 * sin(PI * t)], pale, 8);
}

function fin(p, c) {
  courses(
    p,
    cubic(13, -16, -24, -39, -69, 39, -130, 38),
    cubic(14, 16, -3, 60, -78, 79, -130, 38),
    12,
    [wave, surf, pool, lapis, basalt],
    night,
    5,
  );
  p.stripe((t) => [-107 * t, 8 + 33 * t, 7 * sin(PI * t)], shell, 8);
  gemstone(c, 0, -4, 10, gold, madder);
}

export function dolphin(rate) {
  return {
    flank: plate(-244, -177, 548, 288, rate, flank),
    tail: plate(-139, -77, 197, 204, rate, tail),
    fin: plate(-149, -44, 187, 138, rate, fin),
  };
}
export function leap(c, model, k, force = 0) {
  lay(c, model.tail, -213, 46, 0.17 * sin(k * 2.5) - 0.31 * force);
  lay(c, model.flank);
  lay(c, model.fin, 50, -12, -0.1 + 0.15 * sin(k * 2.5 - 0.74) - 0.18 * force);
}
