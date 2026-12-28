/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Figures of glazed clay with separate heads, arms and small crowns.
import { sin, cos, PI, oval, brush, line, place } from './paintbox.js';
import {
  gold,
  pale,
  shell,
  grout,
  basalt,
  ink,
  deep,
  night,
  lapis,
  pool,
  surf,
  madder,
  rose,
  pomp,
  saffron,
  sand,
} from './stones.js';
import { cubic, courses, gemstone, plate, lay, field } from './artisan.js';
import { laurel } from './frieze.js';

// Orange faience and cream limestone for Botch and Fetch. The bodies
// and faces are separate cuts. Each headdress has room for its aerial.
function face(p, c, dog) {
  const hue = dog ? shell : saffron;
  const shadow = dog ? sand : pomp;
  const aerial = 'M-48 -55L-77 -89L-49 -127L-80 -159';
  line(c, aerial, night, 13);
  line(c, aerial, gold, 6);
  gemstone(c, -80, -159, 12, rose, madder);
  for (const x of [-116, 116]) {
    oval(c, x, -3, 19, 34, shadow, 0, night, 7);
    gemstone(c, x, -5, 12, gold, grout);
  }
  const skull = 'M-113 -10 Q-118 -84 -38 -93 H55 Q111 -91 115 -25 L115 15 Q113 82 43 87H-44Q-111 84 -113 24Z';
  field(p, skull, [-118, -94, 235, 183], hue, 15.8, shadow, 8);
  line(c, skull, night, 7.2);
  const glass = 'M-84 -8 Q-82 -52 -30 -55H64Q100 -52 99 -6L97 9Q95 53 36 53H-31Q-81 53 -84 9Z';
  field(p, glass, [-86, -57, 190, 114], basalt, 16, night, 7);
  line(c, 'M-71 -17Q-61 -43 -32 -42H15', '#6fc8c7', 4);
  if (dog) {
    brush(c, 'M-90 -58 Q-148 -52 -151 96 Q-143 122 -110 93L-87 47Z', deep, night, 8);
    p.stripe((t) => [-109 - 29 * t, -27 + 115 * t, 17 * sin(PI * t)], pool, 7);
    oval(c, 10, 54, 33, 28, sand, 0, grout, 4);
    oval(c, 53, 54, 33, 28, pale, 0, grout, 4);
    oval(c, 32, 42, 19, 14, night);
    oval(c, 25, 36, 6, 3, surf);
    line(c, 'M30 56 Q32 70 41 68 Q58 65 56 59', night, 5);
    brush(c, 'M31 66 Q32 91 49 84 Q60 77 54 65 Q41 74 31 66', rose, madder, 3);
  } else {
    gemstone(c, -70, 57, 9, gold, madder);
    gemstone(c, 74, 57, 9, gold, madder);
    line(c, 'M-24 72H31', madder, 6);
  }
  place(c, -6, -74, -0.049, 0.74, () => laurel(p, c));
}

function body(p, c, dog) {
  const hue = dog ? pale : saffron,
    shadow = dog ? sand : madder;
  const shape = 'M-78 -2Q-65 -52 -31 -56H29Q72 -55 79 4L82 93Q85 145 25 148H-45Q-89 145 -89 99Z';
  field(p, shape, [-91, -58, 178, 210], hue, 16, shadow, 8);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    courses(
      p,
      cubic(24, 113, 10, 147, 1, 175, 13, 193),
      cubic(67, 116, 74, 161, 72, 162, 74, 193),
      6,
      [shadow, hue, pale, hue],
      night,
      7,
    );
    oval(c, 54, 198, 47, 27, shadow, 0, night, 7);
    oval(c, 56, 194, 42, 19, hue);
    line(c, 'M50 204H83', pale, 5);
    c.restore();
  }
  const ribbon = cubic(-68, 4, -15, 93, 23, 84, 83, 99);
  courses(
    p,
    ribbon,
    cubic(-79, 21, -64, 131, -25, 149, 83, 116),
    16,
    [gold, pale, lapis, pool, ink, gold],
    night,
    6,
  );
  gemstone(c, -47, 56, 18, gold, madder);
  gemstone(c, -47, 56, 9, rose, madder);
}

function forearm(p, c, dog) {
  const hues = dog ? [pale, shell, sand, pale] : [gold, saffron, rose, madder];
  courses(
    p,
    cubic(0, -24, 15, -14, 48, -37, 102, -44),
    cubic(1, 29, 42, 21, 69, 3, 103, 2),
    8,
    hues,
    night,
    6,
  );
  gemstone(c, 0, 1, 25, gold, madder);
  gemstone(c, 0, 1, 14, pool, deep);
  oval(c, 102, -27, 34, 35, dog ? shell : saffron, 0, night, 7);
  for (let j = 0; j < 3; j++) {
    const a = j * 0.78 - 0.89;
    oval(c, 100 + 29 * cos(a), -27 + 29 * sin(a), 19, 13, hues[j], a, night, 4);
  }
}

export function mason(rate, dog = false) {
  const make = (fn) => (p, c) => fn(p, c, dog);
  return {
    dog,
    face: plate(-168, -184, 321, 315, rate, make(face)),
    body: plate(-108, -70, 218, 317, rate, make(body)),
    arm: plate(-36, -86, 205, 125, rate, make(forearm)),
  };
}
export function support(c, m, t, act) {
  const dog = m.dog,
    side = dog ? 1 : -1;
  const nod = 0.05 * sin(t * 1.8 + side) - 0.096 * act;
  const bounce = 4 * sin(t * 1.7) + 17 * act;
  c.save();
  c.scale(-side, 1);
  c.translate(0, -bounce);
  lay(c, m.arm, -66, 52, PI - 0.61 - 0.27 * act + 0.19 * cos(1.54 * t));
  lay(c, m.body);
  lay(c, m.face, 0, -41, nod);
  c.save();
  c.translate(0, -41);
  c.rotate(nod);
  for (let i = 0; i < 2; i++) {
    const x = i * 73 - 19;
    if (act > 0.61) line(c, 'M' + (x - 12) + ' 13 q12 -25 24 0', shell, 8);
    else {
      const blink = 1 - 0.89 * Math.max(0, cos(t * 1.63 + side)) ** 64;
      oval(c, x, 1, 10, 22 * blink, shell);
    }
  }
  c.restore();
  lay(c, m.arm, 79, 67, -0.45 + 0.14 * sin(t * 1.7) - 0.14 * act);
  c.restore();
}

export function guest(rate) {
  return plate(-72, -98, 144, 201, rate, (p, c) => {
    oval(c, 0, 0, 51, 85, ink, 0, night, 7);
    oval(c, 0, 21, 41, 58, shell);
    field(p, 'M-36 10 Q-48 21 -66 47Q-65 57 -53 51L-25 21Z', [-69, 6, 50, 52], pool, 11, night, 4);
    field(p, 'M39 12 Q62 16 63 -27 Q59 -45 49 -15L24 -7Z', [18, -42, 55, 64], pool, 11, night, 4);
    oval(c, 0, -44, 46, 42, lapis);
    oval(c, 0, -37, 36, 28, shell);
    for (const x of [-18, 18]) {
      oval(c, x, -36, 6.4, 9.5, night);
      oval(c, x, 82, 19, 9.5, saffron, 0.04, madder, 3);
    }
    brush(c, 'M-12 -22 L0 -29L21 -24L2 -11Z', gold, madder, 2.8);
    place(c, -1, -72, -0.17, 0.29, () => laurel(p, c));
  });
}
