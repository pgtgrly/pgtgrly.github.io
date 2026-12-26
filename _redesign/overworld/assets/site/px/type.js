/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The alphabet as pixels, for words that are part of a picture: the same small letters as in the font, and a big round set made from them.
import { Px } from './px.js';

const SMALL = {
  A: '.###. #...# #...# ##### #...# #...# #...#',
  B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.',
  E: '##### #.... #.... ####. #.... #.... #####',
  F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .###.',
  H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '### .#. .#. .#. .#. .#. ###',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
  N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.',
  P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.',
  V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# ##.## #...#',
  X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
  Z: '##### ....# ...#. ..#.. .#... #.... #####',
  0: '.###. #...# #..## #.#.# ##..# #...# .###.',
  1: '.#. ##. .#. .#. .#. .#. ###',
  2: '.###. #...# ....# ...#. ..#.. .#... #####',
  3: '.###. #...# ....# ..##. ....# #...# .###.',
  4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ...#. ..#.. ..#.. ..#..',
  8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ....# .###.',
};
const cache = new Map();
const grid = (c) =>
  (SMALL[c] ?? '..... ..... ..... ..... ..... ..... .....')
    .split(' ')
    .map((r) => [...r].map((v) => v === '#'));
// every pixel doubled with its corners kept round, then one pixel heavier
function double(g) {
  const h = g.length,
    w = g[0].length,
    at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y][x],
    o = Array.from({ length: h * 2 }, () => Array(w * 2).fill(false));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = at(x, y),
        a = at(x, y - 1),
        b = at(x + 1, y),
        c = at(x - 1, y),
        d = at(x, y + 1);
      o[2 * y][2 * x] = c === a && c !== d && a !== b ? a : p;
      o[2 * y][2 * x + 1] = a === b && a !== c && b !== d ? b : p;
      o[2 * y + 1][2 * x] = d === c && d !== b && c !== a ? c : p;
      o[2 * y + 1][2 * x + 1] = b === d && b !== a && d !== c ? d : p;
    }
  const at2 = (x, y) => x >= 0 && y >= 0 && x < w * 2 && y < h * 2 && o[y][x];
  return Array.from({ length: h * 2 + 1 }, (_, y) =>
    Array.from(
      { length: w * 2 + 1 },
      (_, x) => at2(x, y) || at2(x - 1, y) || (at2(x, y - 1) && (at2(x - 1, y - 1) || at2(x + 1, y - 1))),
    ),
  );
}
// one letter as a picture, in one colour, or in `C[row]` when a list of colours is given
export function glyph(c, C, big = true) {
  const key = c + big + C;
  if (cache.has(key)) return cache.get(key);
  const g = big ? double(grid(c)) : grid(c),
    p = new Px(g[0].length, g.length);
  g.forEach((r, y) =>
    r.forEach((v, x) => {
      if (v)
        p.set(
          x,
          y,
          Array.isArray(C) || ArrayBuffer.isView(C)
            ? C[Math.min(C.length - 1, Math.floor((y / g.length) * C.length))]
            : C,
        );
    }),
  );
  cache.set(key, p);
  return p;
}
export function write(p, text, x, y, C, big = true) {
  for (const c of text) {
    if (c !== ' ') {
      const g = glyph(c, C, big);
      p.blit(g, x, y);
      x += g.w + (big ? 2 : 1);
    } else x += big ? 6 : 3;
  }
  return x;
}
export const width = (text, big = true) =>
  [...text].reduce(
    (s, c) => s + (c === ' ' ? 0 : grid(c)[0].length * (big ? 2 : 1) + (big ? 1 : 0)) + (big ? 2 : 1),
    0,
  );
