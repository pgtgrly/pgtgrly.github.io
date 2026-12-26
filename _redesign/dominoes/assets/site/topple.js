/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a row of dominoes goes over. A domino leans until its top corner touches the back of the next one, and from then on
// the two of them move together: h sin(a - b) = p cos b - d, where a leans on b. From the angle of the foremost one that gives every other.
// So the whole fall is one table: how far the wave is past a domino, against how many still stand between it and the end of the row.
export const H = 0.048; // a domino: 48 by 24 by 7.5 millimetres
export const W = 0.024;
export const D = 0.0075;
export const PITCH = 0.03; // from one to the next in a row
export const FAR = 10; // so many dominoes behind the wave everything has come to rest
export const ENDS = 9; // how many at the end of a row lie differently, because the last one has nothing to lean on
const FINE = 48; // steps in the table for each domino the wave passes

const TOUCH = Math.asin((PITCH - D) / H); // how far one leans when it touches the next
const leaning = (b) => b + Math.asin((PITCH * Math.cos(b) - D) / H);
// the foremost: slowly off its edge, then faster
const tip = (k) => TOUCH * (0.3 * k + 0.7 * k * k);
// the last one, with nothing in its way: over it goes, and a very small bounce
function last(s) {
  if (s <= 1) return tip(s);
  const k = Math.min(1, (s - 1) / 1.7);
  const flat = Math.PI / 2;
  if (k < 1) return TOUCH + (flat - TOUCH) * (0.55 * k + 0.45 * k * k * k);
  const q = Math.min(1, (s - 2.7) / 1.6);
  return flat - 0.05 * 4 * q * (1 - q);
}
/* The angle from upright. s: how many dominoes past this one the wave is; e: how many there are after it in its row. */
export function lean(s, e) {
  if (s <= 0) return 0;
  const front = Math.floor(s);
  const ends = front >= e;
  let a = ends ? last(s - e) : tip(s - front);
  for (let i = Math.min(ends ? e : front, 24); i > 0; i--) a = leaning(a);
  return a;
}
export const table = { w: FAR * FINE, h: ENDS + 1 };
export function filled() {
  const out = new Float32Array(table.w * table.h);
  for (let e = 0; e < table.h; e++)
    for (let i = 0; i < table.w; i++)
      out[e * table.w + i] = lean((i / (table.w - 1)) * FAR, e === ENDS ? 99 : e);
  return out;
}
