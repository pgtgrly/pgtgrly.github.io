/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painted bands: work in the fields, boats on the river, people with trays, and the row that somebody is still finishing.
import { PAINT } from './wall.js';
import {
  FLAME,
  JAR,
  PACK,
  STAFF,
  TRAY,
  boat,
  duck,
  harp,
  move,
  ox,
  palm,
  person,
  plough,
  reed,
  tree,
  writer,
} from './figures.js';

/* the line everybody in a band stands on */
export function ground(w, x0, x1, y) {
  w.dye.fillStyle = PAINT.red;
  w.dye.fillRect(x0, y - 0.026, x1 - x0, 0.026);
  w.dye.fillStyle = PAINT.black;
  w.dye.fillRect(x0, y - 0.032, x1 - x0, 0.007);
  w.cut.fillStyle = '#00f';
  w.cut.fillRect(x0, y - 0.03, x1 - x0, 0.01);
}
const words = [['D21', 'N35'], ['F35'], ['O1'], ['S34'], ['Q3', 'X1'], ['E34'], ['G17'], ['N29', 'D21']];
/* a few signs over somebody's head, saying who that is */
function caption(w, x, y, q, k, many = 2) {
  for (let i = 0; i < many; i++) w.stack(words[(k + i * 3) % words.length], x + i * q * 1.12, y, q);
}

export function fields(w, x0, x1, y, h) {
  ground(w, x0, x1, y);
  const all = [
    [
      0.62,
      (x) => (
        w.figure(ox('red', true), x, y, h * 0.62),
        w.figure(move(plough, 0), x - 0.52 * h, y, h * 0.66),
        w.figure(person({ near: [-10, 34, 2, 52], far: [20, 28, 26, 40] }), x - 0.92 * h, y, h * 0.92)
      ),
    ],
    [1.0, (x) => w.figure(tree(), x, y, h)],
    [
      0.62,
      (x) =>
        w.figure(
          person({ skin: 'woman', dress: 'long', far: [22, 26, 32, 34], held: TRAY(34, 32) }),
          x,
          y,
          h * 0.9,
        ),
    ],
    [
      1.25,
      (x) => (
        w.figure(ox('white'), x, y, h * 0.62),
        w.figure(person({ near: [-20, 30, -14, 46], far: [22, 24, 34, 30] }), x - 0.8 * h, y, h * 0.92)
      ),
    ],
    [0.7, (x) => w.figure(palm, x, y, h)],
    [
      0.7,
      (x) =>
        w.figure(
          person({ near: [-22, 24, -8, 14], far: [18, 31, 14, 44], held: JAR(-8, 12) }),
          x,
          y,
          h * 0.86,
        ),
    ],
  ];
  let x = x0 + h * 1.35;
  for (let i = 0; x < x1 - h * 0.4; i++) {
    const [step, draw] = all[i % all.length];
    draw(x);
    x += h * (step + 0.75);
  }
}
export function river(w, x0, x1, y, h) {
  w.dye.fillStyle = PAINT.blue;
  w.dye.fillRect(x0, y - 0.03, x1 - x0, h * 0.2);
  w.dye.strokeStyle = PAINT.deep;
  w.dye.lineWidth = 0.006;
  for (let r = 0; r < 4; r++) {
    w.dye.beginPath();
    for (let x = x0; x <= x1; x += 0.025)
      w.dye.lineTo(x, y + h * (0.0 + r * 0.045) + (Math.round((x - x0) / 0.025) % 2) * 0.014);
    w.dye.stroke();
  }
  let x = x0 + h * 1.0;
  for (let i = 0; x < x1 - h * 0.5; i++) {
    if (i % 2 === 0) {
      w.figure(boat(4 + (i % 3)), x, y, h * 0.72);
      x += h * 1.12;
    } else {
      for (let k = 0; k < 4; k++) w.figure(reed, x + k * h * 0.13, y + h * 0.05, h * (0.5 + 0.12 * (k % 2)));
      w.figure(duck(i % 4 === 1 ? 'blue' : 'green'), x + h * 0.2, y + h * 0.1, h * 0.42);
      x += h * 1.42;
    }
  }
}
export function bearers(w, x0, x1, y, h, seed = 0) {
  ground(w, x0, x1, y);
  const q = h * 0.17;
  let i = seed;
  for (let x = x0 + h * 0.3; x < x1 - h * 0.25; x += h * 0.62, i++) {
    const who = i % 5;
    const [skin, dress] = i % 2 ? ['woman', 'long'] : ['man', 'kilt'];
    if (who === 3) w.figure(writer(), x, y, h * 0.92);
    else if (who === 4 && i % 10 === 9) w.figure(harp, x, y, h * 0.92);
    else
      w.figure(
        person(
          [
            { skin, dress, far: [22, 26, 31, 32], near: [-12, 33, 20, 36], held: TRAY(28, 30) },
            { skin, dress, near: [-22, 24, -9, 6], far: [18, 31, 16, 45], held: JAR(-9, 3), hair: 'long' },
            { skin, dress, far: [21, 28, 27, 18], near: [-17, 32, -12, 46], held: STAFF(27) },
            {},
            { skin, dress, far: [22, 26, 31, 20], near: [-17, 32, -9, 45] },
          ][who],
        ),
        x,
        y,
        h * 0.86,
      );
    if (i % 3 === 0) caption(w, x + h * 0.16, y + h * 0.8, q, i, 1);
  }
}

/* The last row: five people one behind another, first only sketched. The painter goes from the back of the row to the front. */
const step = { far: [21, 28, 27, 34], near: [-18, 31, -12, 45] };
export const ROW = [
  ['pack', person({ ...step, near: [-19, 27, -14, 20], behind: PACK })],
  ['staff', person({ ...step, far: [22, 28, 29, 26], held: STAFF(29) })],
  [
    'scarf',
    person({ skin: 'woman', dress: 'long', hair: 'scarf', far: [18, 31, 16, 46], near: [-25, 29, -10, 41] }),
  ],
  ['hat', person({ ...step, hair: 'hat', dress: 'coat' })],
  ['torch', person({ ...step, far: [22, 26, 30, 17], held: FLAME(30, 15) })],
];
export function sketches(w, x0, y, h, gap) {
  ROW.forEach(([, parts], i) => w.figure(parts, x0 + (i + 0.5) * gap, y, h, { sketch: true, paint: 0.95 }));
}
