/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of pivot screws lets the microphone rock in its stirrup.
import { TAU, sin, cos, brush, oval, line } from './paintbox.js';
import {
  soot,
  ivory,
  gleam,
  brass,
  steel,
  ochre,
  cut,
  stamp,
  enamel,
  nickel,
  gold,
  rod,
  panel,
  star,
  screw,
  shine,
} from './prop.js';

const chalk = '#ecd9ae';
const black = '#1b171b';
const gunmetal = '#5f5a51';

function grille(c) {
  const shell =
    'M-108 -102Q-103 -174 -18 -177H20Q102 -174 108 -104V100Q103 160 40 171Q0 179 -44 171Q-108 156 -108 98Z';
  brush(c, shell, nickel(c, -59, -177, 21, 131), black, 9);
  line(c, shell, gleam, 1.9);
  c.save();
  c.clip(new Path2D(shell));
  panel(c, -97, -161, 192, 314, 72, black);
  c.save();
  c.beginPath();
  c.roundRect(-93, -158, 186, 310, 71);
  c.clip();
  for (let i = -320; i < 361; i += 5.3) {
    rod(c, i, -202, i + 189, 183, gunmetal, 1.7);
    rod(c, i, -172, i - 189, 201, '#534038', 1.2);
  }
  c.restore();
  for (let j = 0; j < 11; j++) {
    const y = -132 + j * 25;
    const trim =
      'M-112 ' + y + 'Q0 ' + (y + 14) + ' 112 ' + y + 'v13Q0 ' + (y + 29) + ' -112 ' + (y + 13) + 'Z';
    brush(c, trim, nickel(c, -74, y - 8, -71, y + 17), black, 2);
    line(c, 'M-110 ' + (y + 1) + 'Q0 ' + (y + 16) + ' 110 ' + (y + 1), ivory, 1.8);
  }
  for (let i = -1; i <= 1; i += 2) {
    const x = i * 83;
    panel(c, x - 2, -170, 6, 328, 2, nickel(c, x - 2, 0, x + 5, 0), black, 1.4);
  }
  panel(c, -16, -182, 32, 371, 14, nickel(c, -15, -43, 19, -44), soot, 2);
  c.restore();
  for (const s of [-1, 1]) {
    panel(c, s * 87 - 7, -102, 14, 205, 7, nickel(c, s * 87 - 9, 0, s * 87 + 9, 0), black, 1.7);
    screw(c, 0, 147 * s, 6, 0.66 * s);
  }
  const medallion = 'M-44 -20L0 -42L44 -20V23L0 44L-44 23Z';
  brush(c, medallion, black, soot, 9);
  line(c, medallion, brass, 4);
  star(c, 0, 1, 34, 5, gold(c, -19, -16, 27, 31), ivory, 2.4);
  star(c, 0, 1, 17, 5, black, ochre, 1.6);
  shine(c, -63, -156, 10);
}
function yoke(c) {
  const s = 'M-126 18V128C-126 225 126 225 126 128V18';
  line(c, s, black, 37);
  line(c, s, nickel(c, -137, -34, 143, -32), 31);
  line(c, s, '#ffd39375', 4);
  for (const sign of [-1, 1]) {
    const x = sign * 125;
    panel(c, x - 24, -11, 48, 43, 8, enamel(c, x - 20, 0, x + 19, 0), soot, 4);
    panel(c, x - 18, -16, 35, 47, 11, nickel(c, x - 23, 0, x + 16, 1), soot, 1.9);
    screw(c, x, 9, 11, 0.83);
  }
}
function stand(c) {
  const cord = 'M-21 -112C-172 -91 -178 21 -187 64C-194 98 -132 105 -146 167Q-155 208 -237 178';
  line(c, cord, black, 15);
  line(c, cord, '#9b878f', 3.2);
  oval(c, 0, 91, 137, 23, '#020314b0');
  oval(c, 0, 73, 133, 23, nickel(c, 0, 56, 0, 98), 0, soot, 6);
  panel(c, -132, 49, 264, 24, 9, enamel(c, -132, 0, 120, 0), soot, 4);
  oval(c, 0, 47, 132, 25, nickel(c, -123, 33, 138, 56), 0, soot, 4);
  oval(c, 0, 44, 98, 17, black, 0, steel, 3);
  brush(
    c,
    'M-74 49Q-76 27 -38 22L-26 -4H26L44 22Q82 25 76 49Q0 68 -74 49Z',
    enamel(c, -73, 32, 76, 43),
    black,
    4,
  );
  panel(c, -19, -214, 38, 243, 8, nickel(c, -17, 0, 22, 0), black, 3);
  for (let i = 0; i < 3; i++) panel(c, -29, -33 + i * 15, 58, 14, 4, nickel(c, -35, 24, 32, 20), black, 1.7);
  panel(c, -34, -152, 68, 19, 7, enamel(c, -29, 0, 31, 0), black, 1.6);
  for (let i = 0; i < 6; i++) panel(c, -26, -127 + i * 6, 52, 6, 1, enamel(c, -32, 0, 30, 0), soot, 1.2);
}
export function microphone(k) {
  return {
    grille: cut(-119, -193, 241, 381, k, grille),
    stand: cut(-257, -192, 406, 384, k, stand),
    yoke: cut(-157, -25, 319, 256, k, yoke),
  };
}

export function sing(c, b, t, impact) {
  stamp(c, b.stand, 0, 146);
  const a = 0.031 * sin(t * 1.4) + impact * 0.16 * cos(impact * TAU * 2);
  stamp(c, b.grille, 0, -80, a);
  stamp(c, b.yoke, 0, -87);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const age = (t * 0.55 + j / 3) % 1;
      c.save();
      c.translate(side * 149, -94);
      c.scale(side, 1);
      c.globalAlpha = (1 - age) * (0.59 + 0.36 * impact);
      c.translate(age * (57 + impact * 43), 0);
      c.scale(1, 0.58 + age * 0.68);
      line(c, 'M0 -78Q66 -2 0 78', chalk, 3.7);
      c.restore();
    }
  }
}
