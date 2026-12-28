/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last customer for the evening show. Two wire wheels roll in
// proportion to the distance travelled, the suspension settles after braking.
import { PI, sin, cos, brush, line, oval, wash } from './paintbox.js';
import { ivory, gleam, brass, rod, sheen, shine, panel, gold, stamp, cut, enamel, nickel } from './prop.js';

const black = '#100d1c';
const ruby = '#b20d27';
const paint = '#ff3436';
const shade = '#730328';

function wheel(c) {
  oval(c, 0, 0, 55, 55, black, 0, '#594769', 3.6);
  oval(c, 0, 0, 42, 42, '#ebdac6');
  oval(c, 0, 0, 33, 33, ruby, 0, black, 5);
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 10;
    rod(c, 32 * cos(a), 32 * sin(a), -32 * cos(a), -32 * sin(a), ivory, 1.7);
  }
  oval(c, 0, 0, 17, 17, nickel(c, -15, -8, 11, 13), 0, black, 2.9);
  oval(c, 0, 0, 9, 9, brass, 0, ruby, 3.1);
}
function body(c) {
  // Black folding hood over a pale blue windscreen.
  brush(
    c,
    'M-188 -45L-157 -113Q-147 -140 -22 -131Q3 -132 38 -63Z',
    enamel(c, -91, -139, -89, -38),
    black,
    6.5,
  );
  line(c, 'M-201 -68Q-159 -143 -105 -130H-15', ivory, 3.8);
  brush(
    c,
    'M-156 -71L-130 -111Q-108 -125 -41 -119Q-23 -115 -4 -72Z',
    wash(c, -113, -95, -9, -58, '#1498b3', '#1c3657', '#151737'),
    black,
    6,
  );
  brush(c, 'M-132 -106L-113 -118L-66 -71H-89ZM-98 -117L-86 -120L-49 -71H-59Z', '#a2f8f486');
  brush(c, 'M-25 -122H-5L41 -66H11Z', nickel(c, -31, -118, 23, -92), black, 4);
  line(c, 'M-20 -117L16 -72', '#99dbef', 2.8);
  rod(c, -76, -120, -78, -67, black, 8);
  line(c, 'M-145 -80Q-108 -126 -32 -119', brass, 2.5);
  // The bonnet descends past two rows of louvres.
  const shape = 'M-221 -13Q-199 -55 -141 -64L-19 -72Q57 -86 171 -67L217 -47L228 7Q132 48 -209 25Z';
  brush(c, shape, wash(c, -17, -76, -22, 14, '#ff6961', '#f30025', ruby, '#750e36', '#361328'), black, 7);
  line(c, 'M-208 -27Q-170 -69 -50 -61Q62 -80 168 -59', paint, 6.7);
  line(c, 'M-171 -51L27 -61L181 -55', ivory, 2.3);
  panel(c, 158, -62, 34, 74, 11, nickel(c, 164, -44, 195, -43), black, 5);
  for (let i = 0; i < 7; i++) rod(c, 169, -47 + i * 7, 184, -43 + i * 7, black, 4);
  line(c, 'M-107 -60L-94 -4Q-92 4 -6 4Q6 2 7 -60', shade, 4.5);
  rod(c, -85, -37, -66, -37, ivory, 4);
  for (let j = 0; j < 5; j++) rod(c, 31 + j * 11, -44, 25 + j * 11, -17, black, 5);
  line(c, 'M-218 -14Q-112 3 -33 -9Q29 -13 95 -5', '#ae2343', 3);
  // Chrome bumper, wing and spare tyre.
  oval(c, -205, -44, 18, 62, black, -0.45, black, 4);
  line(c, 'M-216 -86L-176 2', nickel(c, -180, -72, -195, -8), 5);
  panel(c, -237, 11, 467, 23, 9, enamel(c, -1, 6, 0, 39), black, 6);
  panel(c, -223, 26, 461, 9, 3, nickel(c, 0, 26, 0, 36), black, 2);
  for (const x of [-144, 132]) {
    c.save();
    c.translate(x, 0);
    const wing = 'M-85 19C-74 -83 46 -86 81 -14L95 13L-74 25Z';
    brush(c, wing, black, black, 4);
    brush(c, 'M-89 22C-80 -99 77 -91 92 11Q58 -45 33 -48Q-49 -79 -89 22Z', ruby, black, 3);
    line(c, 'M-83 -2Q-48 -82 32 -58Q61 -51 88 -12', paint, 8);
    line(c, 'M-71 -20Q-28 -81 37 -54', '#ffb463', 3);
    line(c, 'M-59 -13Q-31 -42 1 -40', '#55d9e8', 3);
    c.restore();
  }
  oval(c, -226, 2, 9, 13, ruby, 0, brass, 2);
  oval(c, 202, -44, 16, 21, gold(c, 185, -49, 216, -38), 0, black, 4);
  oval(c, 208, -45, 8, 15, gleam);
}

export function motor(rate) {
  return { wheel: cut(-63, -63, 128, 128, rate, wheel), car: cut(-251, -148, 501, 203, rate, body) };
}
export function drive(c, b, x, run, t, hop) {
  c.save();
  c.translate(x, 0);
  oval(c, 0, 63, 264, 19, '#040114bf');
  const bump = 2 * sin(t * 4) - 12 * hop;
  const y = 9 + bump;
  stamp(c, b.car, 0, bump, 0.03 * hop);
  stamp(c, b.wheel, -144, 15, run / 54);
  stamp(c, b.wheel, 132, 15, run / 54);
  const h = y - 51;
  brush(c, 'M205 ' + h + 'l397 -62v202Z', wash(c, 204, 0, 619, 0, '#fff8cab1', '#fff5852b', '#fcde4700'));
  sheen(c, 208, h, 69, '#fff7b8');
  shine(c, 209, h, 21);
  sheen(c, -227, bump, 34, '#ff2828');
  c.restore();
}
