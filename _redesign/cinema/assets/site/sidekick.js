/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second little performer on roller skates. Each foot has two
// wheels, with spokes that turn faster when the film speeds up.
import { cos, sin, min, max, brush, line, oval } from './paintbox.js';
import { rod, star, panel, stamp, cut } from './prop.js';

const black = '#211426',
  ink = '#10252c',
  cream = '#fff1ce',
  snow = '#fff8eb',
  shade = '#d39957';
const orange = '#fa501c',
  teal = '#096064',
  tide = '#45b79b',
  deep = '#10333d',
  gold = '#ffc735',
  red = '#b4171b';

function body(c) {
  brush(
    c,
    'M-93 31Q-114 -21 -65 -74Q-17 -50 48 -48Q112 -48 111 26Q119 103 29 99Q-86 113 -93 31Z',
    shade,
    black,
    9,
  );
  brush(c, 'M-87 30Q-109 -9 -61 -68Q-13 -40 51 -43Q105 -44 106 21Q56 82 -9 78Q-66 71 -87 30Z', cream);
  brush(c, 'M39 -46C145 -52 129 52 78 55Q41 50 44 18Q61 -1 39 -46Z', teal, deep, 4.7);
  brush(c, 'M40 -39Q76 -40 91 -24Q74 -31 52 -28Z', tide);
  oval(c, -31, 8, 18, 13, teal, -0.63);
  oval(c, -9, 28, 10, 8, teal, 0.12);
  panel(c, -117, -43, 123, 42, 15, orange, black, 7.2);
  line(c, 'M-103 -13L-9 -12', gold, 5.5);
  oval(c, -82, -5, 21, 24, gold, 0, black, 5.7);
  star(c, -82, -5, 14, 5, red, shade, 1.8);
}

function ear(c) {
  brush(c, 'M-27 -17C-23 -47 24 -33 46 5C73 40 69 124 14 120Q-29 116 -16 63Q2 11 -27 -17Z', deep, black, 7.1);
  brush(c, 'M-21 -15Q-7 -40 27 -13C70 26 63 86 21 91Q-11 96 -11 60Q2 2 -21 -15Z', teal);
  line(c, 'M-13 -15Q19 -15 36 19', tide, 6.2);
}
function face(c) {
  const shell = 'M-122 -33C-98 -124 32 -117 75 -68C116 -27 84 47 53 69Q3 95 -89 77Q-149 45 -122 -33Z';
  brush(c, shell, shade, black, 10);
  brush(c, 'M-116 -35C-94 -114 33 -108 68 -68C102 -35 85 35 36 51Q-19 72 -83 59Q-131 39 -116 -35Z', cream);
  oval(c, -61, -75, 32, 8, snow, -0.33);
  const mask = 'M-101 -42Q-38 -63 12 -34Q42 -15 21 28Q-5 52 -94 42Q-124 38 -121 -3Q-122 -29 -101 -42Z';
  brush(c, mask, ink, black, 6.6);
  brush(c, 'M-98 -34Q-69 -43 -25 -36Q-82 -33 -113 6Q-115 -25 -98 -34Z', tide);
  oval(c, -128, 26, 29, 21, teal, -0.17, black, 7.8);
  oval(c, -139, 17, 11, 5.7, snow, -0.44);
  line(c, 'M-110 46Q-91 68 -64 58', black, 4);
  brush(c, 'M-92 59Q-78 62 -67 58C-62 103 -96 103 -92 59Z', '#ff6966', black, 5.7);
  rod(c, -78, 64, -80, 78, red, 3);
}
function skate(c) {
  brush(c, 'M-29 -26L21 -29Q38 1 33 25L-65 23Q-75 -3 -36 -6Z', teal, black, 6);
  line(c, 'M-58 12H24', tide, 7);
  line(c, 'M-75 25H39', black, 12);
  line(c, 'M-68 24H31', gold, 4);
}

export function puppy(rate) {
  return {
    body: cut(-127, -92, 258, 216, rate, body),
    head: cut(-168, -124, 281, 231, rate, face),
    ear: cut(-37, -48, 125, 184, rate, ear),
    skate: cut(-87, -42, 144, 78, rate, skate),
  };
}
export function roll(c, b, t, jump, still) {
  const bob = still ? 0.37 : sin(t * 4.6 - 0.37);
  const step = still ? 0.38 : sin(t * 7);
  oval(c, 0, 176, 180 - 51 * jump, 26, '#21061c96');
  c.save();
  c.translate(0, -89 * jump);
  const swish = sin(t * 9.1);
  c.save();
  c.translate(91, -20);
  c.rotate(0.35 * swish);
  line(c, 'M0 15L52 -43L15 -83L59 -156', black, 13.7);
  line(c, 'M0 15L52 -43L15 -83L59 -156', cream, 4.7);
  oval(c, 58, -157, 17.1, 16.7, orange, 0, black, 6.1);
  c.restore();
  for (let i = 0; i < 4; i++) {
    if (i === 2) stamp(c, b.body, 0, 0.8 + bob * 9, 0.04 * step);
    const side = i % 2 ? -1 : 1;
    const f = (i < 2 ? -1 : 1) * side;
    const x = side * 72 + (i < 2 ? 28 : -18),
      y = 114 - max(0, step * f) * 38 - 31 * jump;
    const limb = 'M' + side * 59 + ' ' + (47 + 11 * bob) + 'L' + (x + 28 * step * f) + ' ' + y;
    line(c, limb, black, 42);
    line(c, limb, i < 2 ? shade : cream, 29);
    c.save();
    c.translate(x + 28 * step * f, y);
    c.rotate(jump * side * 0.21);
    stamp(c, b.skate);
    for (const u of [-45, 15]) {
      oval(c, u, 43, 22, 22, black);
      oval(c, u, 43, 15, 15, orange);
      const r = t * 9.1 + u;
      oval(c, u + 8 * cos(r), 43 + 8 * sin(r), 5, 5, cream);
    }
    c.restore();
  }
  c.save();
  c.translate(-58, -113 + 12 * bob);
  c.rotate(0.098 * step - 0.14 * jump);
  stamp(c, b.head);
  const blink = still ? 1 : min(1, 0.067 + 6 * (1.02 + sin(t * 2.77 - 0.85)));
  for (const x of [-77, -26]) oval(c, x + 2 * step, -3, 10.8, 25 * blink, cream);
  stamp(c, b.ear, 54, -72, -0.9 * jump - 0.31 * step);
  c.restore();
  c.restore();
}

export function guest(c, t, jump) {
  const r = sin(t * 4.2);
  for (const side of [-1, 1]) {
    oval(c, side * 25, 60, 35, 15, orange, side * 0.18, black, 5);
    oval(c, side * 51, 5, 18, 44, deep, side * (0.74 + r * 0.43 + jump * 0.45), black, 5);
  }
  oval(c, 0, 0, 54, 69, deep, 0, black, 6);
  oval(c, 0, 16, 42, 46, cream);
  for (const side of [-1, 1]) {
    oval(c, side * 17, -21, 16, 22, cream);
    oval(c, side * 15, -19, 6.6, 10, black);
  }
  brush(c, 'M-19 -6L0 12L21 -7Q0 -23 -19 -6Z', gold, black, 5);
}
