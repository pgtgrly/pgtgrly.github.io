/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wire spines between layers of coloured silk. The eye spots have cutouts for the brightest part of each flame.
import { oval, line, brush, wash, bloom, place, sin } from './paintbox.js';
import { panel } from './silk.js';
const gold = '#ffda4e',
  dark = '#671437',
  deep = '#361431',
  white = '#fffed8';
const dye = [
  ['#88122a', '#e72424', '#ff8c23', '#ffda41'],
  ['#4f143d', '#cb1341', '#ff4b26', '#f8a432'],
  ['#281446', '#026f8c', '#20ceaa', '#bdffe0'],
  ['#8a1b32', '#ea6320', '#ffcb32', '#fff98c'],
];
function quill(ink, tail) {
  return panel(
    402,
    116,
    (c) => {
      c.translate(31, 56);
      const width = tail ? 1 : 0.84;
      c.scale(1, width);
      const outline = tail
        ? 'M-9 -8Q51 -1 112 -17Q228 -55 274 -36Q319 -8 356 -39Q358 -21 331 -7Q344 -2 357 -11C347 3 342 5 329 9Q348 10 365 3Q346 30 306 30Q294 31 281 27Q244 47 191 21Q117 -6 7 11Z'
        : 'M-13 -11Q43 -50 166 -35C233 -36 316 -21 360 -49Q339 -3 305 8L320 8Q304 19 277 21Q182 43 81 25L105 13Q65 31 7 13Z';
      const f = new Path2D(outline);
      const palette = dye[ink];
      brush(c, f, wash(c, 10, 9, 347, -9, ...palette), deep, 5.6);
      c.save();
      c.clip(f);
      for (let i = 0; i < 19; i++) {
        const x = 20 + i * 16;
        line(c, 'M' + (x + 42) + ' -57L' + x + ' -4l55 63', '#6d112f89', 2.37);
        line(c, 'M' + (x + 49) + ' -58L' + (x + 3) + ' -4l55 63', '#ffefa06f', 1.55);
      }
      c.restore();
      line(c, f, gold, 2.29);
      line(c, tail ? 'M-4 3Q156 -14 252 -10L302 -5' : 'M-3 0Q172 -25 283 -7L333 -20', dark, 5.4);
      line(c, tail ? 'M-4 3Q156 -14 252 -10L302 -5' : 'M-3 0Q172 -25 283 -7L333 -20', gold, 2.67);
      if (!tail) {
        brush(c, 'M52 3Q163 8 240 5Q180 37 52 3', palette[3]);
        line(c, 'M87 -20Q119 -34 206 -24', white, 2.2);
        return;
      }
      c.translate(239, -5);
      const accent = ink === 2 ? dye[0] : dye[2];
      const eye = 'M-89 -10Q-12 -54 51 -16Q78 -6 94 -10Q65 11 16 29Q-17 42 -89 -10Z';
      brush(c, eye, wash(c, -38, -29, 15, 33, ...accent), dark, 3);
      line(c, eye, gold, 2);
      oval(c, 10, -1, 35, 22, bloom(c, 14, 4, 40, '#eae661', '#eb5d23', '#8c1745'), 0.1, gold, 1.9);
      brush(c, 'M-23 -3Q24 -33 33 -8Q14 19 -23 -3Z', deep, gold, 2);
      oval(c, 18, -7, 7, 8, white);
      line(c, 'M-41 -12Q-64 -12 -72 -7 M-24 9Q-11 21 12 23', gold, 2);
    },
    1.33,
  );
}
function flank(c) {
  c.translate(34, 82);
  const plate =
    'M-12 -13Q76 -97 146 -53Q191 -29 206 -41Q197 -23 180 -16Q207 -6 223 -15Q204 19 164 9Q173 23 190 27Q126 47 107 33Q107 44 122 53Q65 73 45 53Q38 69 59 76Q15 86 -14 64Z';
  brush(c, plate, wash(c, 0, -65, 7, 75, '#ffdc2d', '#ff5b17', '#b60e35', '#510d39'), deep, 5);
  line(c, plate, gold, 2.9);
  for (let j = 1; j <= 3; j++) {
    for (let i = 0; i < 3 + j; i++) {
      const x = 12 + 28 * i + (j % 2) * 16,
        y = 64 - j * 32 + sin(i * 1.5) * 9;
      place(c, x, y, -0.48 + 0.3 * i, j === 1 ? 0.75 : 0.85, () => {
        brush(
          c,
          'M-21 -13Q8 -35 39 -3Q28 25 -19 14Q5 -1 -21 -13Z',
          wash(c, 3, -21, 5, 23, j === 2 ? '#76e9c8' : '#ffe744', j === 2 ? '#0d8685' : '#ec3123', dark),
          gold,
          2.55,
        );
        line(c, 'M-2 0L18 1', white, 1.9);
      });
    }
  }
}
export function plumage() {
  return {
    feathers: [quill(0, false), quill(1, false), quill(3, false)],
    tail: [quill(0, true), quill(1, true), quill(2, true)],
    shoulder: panel(276, 182, flank, 1.29),
  };
}
