/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sea messenger and a conch, rising together on the blue waves.
import { cubic, courses, gemstone, plate, lay, field } from './artisan.js';
import { laurel, breakers, whitecaps } from './frieze.js';
import { sin, cos, PI, TAU, oval, bloom, wash, place, line, brush } from './paintbox.js';
import {
  gold,
  pale,
  saffron,
  pomp,
  rose,
  madder,
  basalt,
  shell,
  sand,
  grout,
  night,
  deep,
  wave,
  surf,
  pool,
  lapis,
  clay,
  shale,
} from './stones.js';

// A curl has a darker return in the centre. The twists at the jaw are
// made from the same blue stone as the spray beneath the messenger.
function curl(p, c, x, y, k, a) {
  place(c, x, y, a, k, () => {
    oval(c, 0, 0, 50, 54, deep, -0.32, night, 5.9);
    const spiral = (t) => {
      const angle = (t - 0.1) * TAU * 1.53,
        d = 47 - 39 * t;
      return [d * cos(angle), d * sin(angle), 20 - t * 12];
    };
    p.stripe(spiral, night, 24);
    p.stripe(
      (t) => {
        const [x, y, w] = spiral(t);
        return [x, y, w * 0.68];
      },
      (i) => (i < 9 ? surf : pool),
      26,
    );
    gemstone(c, -18, -31, 4.5, shell, lapis);
  });
}
function cloak(p, c) {
  // Far shoulder, sunlit neck and the folds of a coral cloak
  field(
    p,
    'M-294 187Q-255 33 -243 -81L-95 4L-86 91Q-49 150 3 160L-70 299L-345 258Z',
    [-345, -87, 360, 406],
    sand,
    19,
    shale,
    9,
  );
  courses(
    p,
    cubic(-202, 49, -138, 117, -155, 236, -88, 289),
    cubic(-130, 84, -42, 148, -71, 244, -86, 289),
    12,
    [shale, clay, sand, pale],
    madder,
    6,
  );
  field(
    p,
    'M-372 222Q-401 106 -272 76Q-231 64 -159 156Q-65 224 25 155L72 302L-324 274Z',
    [-393, 66, 475, 248],
    pomp,
    17,
    madder,
    7,
  );
  courses(
    p,
    cubic(-308, 88, -165, 170, -152, 236, 14, 186),
    cubic(-325, 97, -230, 226, -92, 332, 28, 204),
    20,
    [gold, saffron, madder, pomp, rose, madder],
    night,
    5,
  );
  courses(
    p,
    cubic(-339, 118, -243, 234, -223, 245, -47, 277),
    cubic(-359, 144, -312, 281, -224, 283, -69, 287),
    20,
    [madder, pomp, rose, sand],
    night,
    4,
  );
  courses(
    p,
    cubic(-99, 115, -5, 152, 35, 111, 43, 101),
    cubic(-147, 183, -37, 226, 52, 167, 43, 101),
    14,
    [pale, saffron, gold, rose, pomp, madder],
    night,
    6,
  );
  gemstone(c, -270, 163, 24, gold, madder);
  gemstone(c, -270, 163, 14, wave, lapis);
}
function portrait(p, c) {
  cloak(p, c);
  for (const [j, [x, y, k]] of [
    [-327, -7, 1.12],
    [-358, -70, 1.18],
    [-344, -156, 1.12],
    [-295, -220, 1.26],
    [-221, -253, 1.12],
    [-142, -257, 1.14],
    [-85, -223, 0.88],
  ].entries())
    curl(p, c, x, y, k, 0.31 * j);

  const face =
    'M-286 -132 C-238 -254 -130 -237 -89 -185 Q-74 -150 -76 -130 L-78 -118 Q-73 -93 -31 -57 Q-25 -48 -37 -41 L-61 -37 L-49 -28 L-17 -18 L-18 -1 L-54 8 Q-68 14 -68 32 Q-66 78 -121 73 Q-194 70 -213 28 C-231 -2 -293 -14 -286 -132Z';
  const ivory = (i) => (i % 7 === 2 ? '#f9db9d' : pale);
  field(p, face, [-299, -226, 290, 312], ivory, 14, '#946246', 9);
  courses(
    p,
    cubic(-181, -94, -204, -32, -166, 38, -117, 66),
    cubic(-229, -117, -244, 10, -194, 66, -112, 68),
    10,
    [sand, clay, shale],
    madder,
    3,
  );
  oval(c, -197, -59, 23, 35, sand, -0.21, madder, 4.2);
  line(c, 'M-211 -68Q-196 -92 -185 -68T-198 -52', shale, 5);
  gemstone(c, -184, -20, 9, pomp, saffron);
  // Lower lip and the bridge of the nose are shaped individually.
  brush(c, 'M-69 -28Q-54 -28 -43 -20L-17 -17L-17 -2Q-43 5 -60 3L-44 -7Z', rose, madder, 3);
  line(c, 'M-58 -11L-22 -9', madder, 3.5);
  line(c, 'M-75 -37 Q-66 -45 -57 -40 Q-39 -43 -36 -47', madder, 4.5);
  p.stripe((t) => [-85 + 39 * t, -107 + t * 48, 13 * (1 - t) + 5], shell, 6);
  line(c, 'M-158 -137 Q-129 -147 -92 -119', night, 11);
  line(c, 'M-164 -151 Q-139 -170 -105 -150', sand, 6);
  brush(c, 'M-149 -101Q-123 -122 -95 -99 Q-108 -81 -133 -88Z', shell, night, 5);
  oval(c, -109, -99, 8.7, 10.2, basalt);
  oval(c, -107, -104, 2.8, 3, shell);
  line(c, 'M-146 -86 Q-125 -73 -112 -79', clay, 4.4);
  const waves = [
    [-217, -156, 0.92],
    [-262, -111, 0.99],
    [-292, -48, 1.02],
    [-290, 22, 0.98],
    [-251, 71, 0.88],
    [-207, 33, 0.84],
    [-151, 62, 0.91],
    [-80, 66, 0.71],
    [-112, 112, 0.89],
    [-176, 121, 0.9],
    [-202, 164, 0.66],
    [-242, 197, 0.39],
  ];
  waves.forEach(([x, y, k], i) => curl(p, c, x, y, k, i * 0.93));
  p.stripe((t) => [-61 - 103 * t, -12 + 78 * t + 10 * sin(8 * t), 32 - 17 * t], night, 12);
  p.stripe((t) => [-61 - 103 * t, -12 + 78 * t + 10 * sin(8 * t), 20 - 13 * t], wave, 12);
  place(c, -208, -177, -0.27, 1.02, () => laurel(p, c));
}

function shellHorn(p, c) {
  const pearl = (i) => (i % 6 ? gold : pale);
  // The throat follows the diminishing whorls round to the mouth.
  courses(
    p,
    cubic(0, -8, 115, -3, 218, -162, 287, -167),
    cubic(0, 8, 177, 5, 239, 53, 332, 58),
    22,
    [saffron, pale, pearl, sand, pomp, rose, pale, saffron],
    night,
    7,
  );
  const loops = [
    [93, 25],
    [151, 48],
    [221, 82],
    [293, 126],
  ];
  for (let j = 0; j < loops.length; j++) {
    const [x, h] = loops[j];
    place(c, x, -h * 0.29, -0.21, 1, () => {
      const outer = cubic(-30, -h, 26, -h * 1.23, 59, h * 0.38, -27, h);
      const inner = cubic(-43, -h * 0.92, -15, -h * 0.51, -9, h * 0.51, -38, h * 0.96);
      courses(p, inner, outer, 7 + 3 * j, [madder, rose, pale, sand, saffron], night, 5);
      gemstone(c, -15, -h, 7 + j * 2, pale, pomp);
    });
  }
  place(c, 318, -38, -0.223, 1, () => {
    oval(c, 0, 0, 80, 149, night);
    oval(c, 0, 0, 75, 143, wash(c, -63, -58, 68, 113, shell, rose, pomp, gold), 0, madder, 2.4);
    c.save();
    c.scale(0.49, 1);
    p.arc(120, 141, (i) => (i % 4 === 1 ? gold : pale), 34);
    p.arc(105, 120, rose, 48);
    c.restore();
    oval(c, 0, 0, 51, 111, bloom(c, -21, 31, 113, night, madder, pomp), 0, grout, 4);
    oval(c, -3, 17, 30, 61, bloom(c, -24, -18, 73, night, basalt, madder), 0.17);
    p.stripe((t) => [16 + 27 * sin(t * PI), -94 + 176 * t, 8 * sin(PI * t)], rose, 14);
  });
}

function gauntlet(p, c) {
  courses(
    p,
    cubic(40, 35, 92, 149, 6, 164, -111, 196),
    cubic(119, 19, 184, 150, 92, 224, 19, 235),
    12,
    [pale, shell, sand, clay, sand],
    shale,
    9,
  );
  for (let j = 0; j < 4; j++)
    place(c, 48 + 18 * j, 15 + 5 * j, 0.22 - j * 0.14, 0.95, () => {
      courses(
        p,
        cubic(-10, 27, -18, 1, -30, -63, 1, -46),
        cubic(15, 31, 6, -9, 22, -29, 1, -46),
        5,
        [shell, pale, sand],
        shale,
        5,
      );
    });
  courses(
    p,
    cubic(48, 14, 5, -38, 15, -53, 37, -53),
    cubic(76, 31, 28, 8, 76, -32, 37, -53),
    5,
    [pale, sand, clay],
    shale,
    5,
  );
  courses(
    p,
    cubic(61, 81, 100, 76, 112, 58, 127, 40),
    cubic(67, 120, 112, 108, 134, 88, 139, 71),
    7,
    [madder, gold, pale, gold, madder],
    night,
    6,
  );
  gemstone(c, 104, 84, 12, wave, deep);
}

export function herald(rate) {
  return {
    bust: plate(-438, -336, 544, 655, rate, portrait),
    horn: plate(-12, -236, 455, 406, rate, shellHorn),
    hand: plate(-138, -77, 324, 345, rate, gauntlet),
    wave: breakers(rate),
  };
}
export function call(c, art, t, act) {
  const force = act.breath || 0;
  const a = -0.18 - 0.24 * force - 0.032 * cos(t * 0.93);
  lay(c, art.bust);
  c.save();
  c.translate(-28, -11);
  c.rotate(a);
  lay(c, art.horn);
  lay(c, art.hand, 6, 0, -0.037);
  for (let j = 0; j < 3; j++) {
    const n = (t * 0.64 + 0.31 * j) % 1;
    c.save();
    c.globalAlpha *= 0.54 * (1 - n) + force * 0.34;
    const path = new Path2D();
    const x = 382 + n * 82;
    const h = 69 + n * 64;
    path.moveTo(x, -45 - h);
    path.quadraticCurveTo(x + 51 + n * 32, -45, x, -45 + h);
    line(c, path, night, 12);
    line(c, path, pale, 7);
    c.restore();
  }
  c.restore();
  whitecaps(c, art.wave, t * 1.55, 0, 248, 5, 0.93);
}
