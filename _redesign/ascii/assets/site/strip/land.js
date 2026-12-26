/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The place from further off: hills, a sun and houses, all made of the words of the page you are reading.
import { dice, noise } from './chance.js';
import { GOLD, MAIN, RED, SEA } from './sheet.js';

const HOUSES = Array.from({ length: 40 }, (_, i) => ({
  x: 12 + i * 17 + Math.floor(dice(i) * 7),
  w: 7 + Math.floor(dice(i + 40) * 5),
  h: 3 + Math.floor(dice(i + 80) * 3),
}));
const GRASS = [
  [0.82, 'v'],
  [0.66, ';'],
  [0.5, ','],
  [0.38, '.'],
];

function grass(sheet, x, y, near, t) {
  if (y < near + 1) {
    const slope = sheet.hill(x + 1, 0) - sheet.hill(x - 1, 0);
    return sheet.put(x, y, slope > 0.55 ? '\\' : slope < -0.55 ? '/' : '_', MAIN);
  }
  const thick = noise(x * 0.22 + t * 0.5, y * 0.7) + ((y - near) / sheet.rows) * 0.5;
  const blade = GRASS.find(([from]) => thick > from);
  if (blade) sheet.put(x, y, blade[1], MAIN);
}

// far: with the hills behind and the sun
export function land(sheet, word, t, far) {
  const { cols, rows, top, cw, ch } = sheet;
  const sun = { x: cols * 0.82, y: rows * 0.34, r: rows * 0.22 };
  for (let x = 0; x < cols; x++) {
    const near = sheet.hill(x, 0);
    const behind = far ? sheet.hill(x, 1) : Infinity;
    for (let y = 0; y < rows; y++) {
      const n = y * cols + x;
      if (y >= near) grass(sheet, x, y, near, t);
      else if (y >= behind) sheet.put(x, y, y < behind + 1 ? '_' : word(n), SEA);
      else if (y < top) continue;
      else if (far && Math.hypot(((x - sun.x) * cw) / ch, y - sun.y) < sun.r) sheet.put(x, y, word(n), RED);
      else if (noise(x * 0.055 + t * 0.05, y * 0.28) > 0.6) sheet.put(x, y, word(n), SEA);
    }
  }
}

// yard: from where to where nobody has built
export function houses(sheet, word, yard) {
  for (const [i, { x: left, w, h }] of HOUSES.entries()) {
    if (left > sheet.cols) return;
    if (left + w >= yard[0] && left <= yard[1]) continue;
    const foot = sheet.ground(left + (w >> 1)) + 1;
    const right = left + w;
    const eaves = foot - h;
    for (let y = eaves; y <= foot; y++)
      for (let x = left; x <= right; x++) {
        const side = x === left || x === right;
        const window = !side && y === eaves + 1 && (x - left) % 3 === 2;
        const sign = side ? '|' : y === foot ? '_' : window ? '#' : word(y * 71 + x + i * 40);
        sheet.put(x, y, sign, window ? GOLD : MAIN);
      }
    for (let k = 0; k <= w >> 1; k++)
      for (let x = left + k; x <= right - k; x++)
        sheet.put(
          x,
          eaves - 1 - k,
          x === left + k ? '/' : x === right - k ? '\\' : word((eaves - 1 - k) * 53 + x),
          RED,
        );
  }
}

export function rain(sheet, t) {
  for (let x = 0; x < sheet.cols; x++)
    for (let k = 0; k < 2; k++) {
      const quick = 12 + dice(x + k * 99) * 9;
      const y = Math.floor((t * quick + dice(x * 3 + k) * 90) % (sheet.rows * 2.2));
      if (y > sheet.top && y < sheet.ground(x)) sheet.put(x, y, '/', SEA);
    }
}
