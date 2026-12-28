/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Glass tubes, bulbs, and the bright fringe around each letter.
import { sin, brush, line, oval, wash, place } from './paintbox.js';
import { soot, ivory, brass, star, rod, panel, sheen, shine, bulb, screw, stamp, cut, gold } from './prop.js';

export const hot = '#ff1262',
  cold = '#26dff5',
  mint = '#c3fdff',
  butter = '#ffd55a';
export const mauve = '#732155',
  blue = '#16314b',
  tar = '#140e24';

export function tube(c, d, hue = hot, w = 6) {
  line(c, d, hue + '16', w * 5.4);
  line(c, d, hue + '35', w * 2.5);
  line(c, d, hue, w * 1.28);
  line(c, d, hue === cold ? mint : ivory, w * 0.45);
}
function fan(c) {
  for (let j = -6; j <= 6; j++) {
    c.save();
    c.rotate(j * 0.135);
    const h = 161 - 9 * Math.abs(j);
    panel(c, -11, -h, 22, h - 4, 6, j % 2 ? mauve : blue, tar, 3);
    rod(c, 1, -h + 7, 1, -21, j % 2 ? brass : hot, 6);
    rod(c, 1, -h + 9, 1, -24, ivory, 2.2);
    c.restore();
  }
  oval(c, 0, -81, 44, 44, tar, 0, hot, 7);
  oval(c, 0, -81, 41, 41, null, 0, ivory, 2);
  star(c, 0, -81, 36, 5, brass, hot, 4);
  star(c, 0, -81, 19, 5, ivory, brass, 2);
}
function blade(c) {
  panel(c, -58, -213, 116, 414, 47, tar, mauve, 17);
  panel(c, -52, -210, 104, 405, 41, null, butter, 5);
  const letters = [
    'M16 -13C-22 -40 -22 42 16 15',
    'M0 -18V20',
    'M-16 20V-18L16 20V-18',
    'M13 -18H-13V20H13M-12 0H7',
    'M-18 20V-19L-1 2L16 -19V20',
    'M-16 20L0 -18L17 20M-9 7H10',
  ];
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(-1, i * 56 - 144);
    tube(c, letters[i], i % 2 ? cold : hot, 8);
    c.restore();
  }
  for (const side of [-1, 1]) for (let i = 0; i < 13; i++) bulb(c, side * 41, i * 26 - 166, 4.5);
}
function marquee(c) {
  const shape = 'M-442 -55L-307 -107H307L442 -55V69L312 92H-312L-442 69Z';
  brush(c, shape, tar, soot, 14);
  line(c, shape, hot, 7.5);
  line(c, shape, '#fff5b6', 2.4);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 4; j++) {
      const v = -42 + 34 * j;
      tube(c, 'M303 ' + v * 1.4 + 'L428 ' + v, j % 2 ? hot : cold, 7);
    }
    star(c, 368, 4, 42, 5, butter, tar, 8);
    star(c, 368, 4, 23, 5, ivory, hot, 5);
    c.restore();
  }
  const front = wash(c, 0, -80, 0, 79, '#f88b35', '#fff1b4', '#fffae2', '#fff8bd', '#ff9231');
  panel(c, -311, -78, 622, 146, 7, front, tar, 10);
  panel(c, -309, -77, 618, 142, 5, null, brass, 3.1);
  for (let j = 0; j < 5; j++) rod(c, -303, -56 + 28 * j, 302, -56 + 28 * j, '#a65f263e', 1.7);
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = '700 116px "Stardos Stencil",serif';
  c.letterSpacing = '3px';
  c.fillStyle = '#8f361a';
  c.fillText('THE END', 14, 39, 521);
  c.fillStyle = tar;
  c.fillText('THE END', 12, 36, 521);
  c.restore();
  for (let j = 0; j < 30; j++) {
    bulb(c, -288 + j * 19.92, -92, 5.9);
    bulb(c, -288 + j * 19.92, 78, 5.9);
  }
}
function doors(c) {
  panel(c, -376, -1, 752, 209, 4, tar, soot, 6);
  for (let i = -3; i <= 3; i++) {
    const x = 76 * i;
    panel(
      c,
      x - 35,
      12,
      70,
      183,
      2,
      wash(c, x - 40, 0, x + 38, 0, '#422035', '#bb254a', '#e64245', '#872440'),
      gold(c, -24, 0, 22, 0),
      4,
    );
    panel(c, x - 22, 43, 44, 85, 22, wash(c, x - 29, 4, x + 27, 7, '#ed633c', '#f38d47', '#fcde76'), tar, 4);
    panel(c, x - 16, 146, 34, 29, 3, mauve, brass, 2.4);
    star(c, x, 84, 14, 5, tar, brass, 2.4);
    screw(c, x + 21, 131, 5);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    panel(c, 263, 3, 97, 189, 6, blue, tar, 4);
    for (let i = 0; i < 4; i++) {
      const x = 278 + i * 21;
      tube(c, 'M' + x + ' 11V179', i % 2 ? cold : hot, 8);
    }
    panel(c, 266, 72, 86, 18, 4, mauve, brass, 2);
    c.restore();
  }
  for (let j = 0; j < 3; j++) {
    panel(c, -393 - 18 * j, 194 + j * 14, 786 + 36 * j, 17, 1, blue, tar, 4);
    rod(c, -387 - 18 * j, 195 + j * 14, 387 + 18 * j, 195 + j * 14, '#ffc05d', 2.8);
  }
  brush(c, 'M-131 199H131L188 237H-188Z', '#cf1442', tar, 3.6);
  line(c, 'M-104 199L-150 237H150L104 199', '#ff695d', 3.5);
}
function palace(c) {
  panel(
    c,
    -331,
    -186,
    662,
    431,
    6,
    wash(c, -348, -82, 310, 34, '#391536', '#1e1834', '#932344', '#3a112d'),
    soot,
    7,
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 5; j++) {
      const x = 74 * j,
        y = -278 + 38 * j;
      panel(c, x - 3, y, 81, 255, 11, j % 2 ? blue : mauve, tar, 5);
      tube(c, 'M' + (x + 72) + ' ' + (y + 5) + 'V-15', cold, 7);
      for (let i = 0; i < 3; i++) {
        const u = x + 18 + i * 18;
        rod(c, u, y + 14, u, -41, tar, 11);
        rod(c, u, y + 16, u, -45, j === 4 ? hot : brass, 2.6);
      }
    }
    for (let i = 0; i < 4; i++) {
      const h = -222 + i * 29;
      const a = 316 - 21 * i;
      tube(c, 'M118 ' + h + 'H' + a + 'L' + (a + 65) + ' ' + (h + 47), i % 2 ? hot : butter, 5.7);
    }
    c.restore();
  }
  for (let j = 0; j < 6; j++) {
    const x = -265 + 106 * j;
    bulb(c, x, -161, 7.1);
  }
  place(c, 0, -171, 0, 1.21, () => fan(c));
  doors(c);
  place(c, 0, -58, 0, 1, () => marquee(c));
  place(c, -323, -155, 0.016, 0.91, () => blade(c));
}
export const sign = (rate) => cut(-478, -399, 956, 650, rate, palace);
export function neon(c, b, t, d) {
  stamp(c, b);
  const rush = d.wave * 5;
  for (let i = 0; i < 30; i++) {
    const x = -288 + i * 19.92;
    const n = (t * 3.65 + rush + i) % 6;
    if (n < 1.7) sheen(c, x, -150, 22);
    if (n > 3.5 && n < 5.1) sheen(c, -x, 20, 22);
  }
  shine(c, 0, -282, 21 + 14 * sin(t * 5));
  for (const side of [-1, 1]) shine(c, side * 368, -49, 14 + 7 * sin(t * 2.21));
}
