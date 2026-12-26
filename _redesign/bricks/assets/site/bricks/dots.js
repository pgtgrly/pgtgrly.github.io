/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two small alphabets: one for the board of little tiles, five columns a letter with the lowest bit at the top, and one for blocks five bricks high.
import { COLS } from './pieces.js';

const F = {
  A: '7C1211127C',
  B: '7F49494936',
  C: '3E41414122',
  D: '7F4141413E',
  E: '7F49494941',
  F: '7F09090901',
  G: '3E41415173',
  H: '7F0808087F',
  I: '00417F4100',
  J: '2040413F01',
  K: '7F08142241',
  L: '7F40404040',
  M: '7F021C027F',
  N: '7F0408107F',
  O: '3E4141413E',
  P: '7F09090906',
  Q: '3E4151215E',
  R: '7F09192946',
  S: '2649494932',
  T: '03017F0103',
  U: '3F4040403F',
  V: '1F2040201F',
  W: '3F4038403F',
  X: '6314081463',
  Y: '0304780403',
  Z: '6159494D43',
  0: '3E5149453E',
  1: '00427F4000',
  2: '7249494946',
  3: '2141494D33',
  4: '1814127F10',
  5: '2745454539',
  6: '3C4A494931',
  7: '4121110907',
  8: '3649494936',
  9: '464949291E',
  '.': '0000606000',
  '!': '00005F0000',
  '?': '0201590906',
  '-': '0808080808',
  ':': '0000140000',
  '+': '08083E0808',
  "'": '0004030000',
  ',': '0050300000',
  '&': '3649562050',
};
export const lit = (ch, x, y) => {
  const g = F[ch];
  return g && x >= 0 && x < 5 && y >= 0 && y < 7 ? (parseInt(g.slice(x * 2, x * 2 + 2), 16) >> y) & 1 : 0;
};
export const print = (lines) => (x, y) => {
  if (lines.length > 1) y--;
  if (y < 0) return 0;
  const l = y >> 3,
    s = lines[l] || '',
    n = s.length * 6 - 1,
    a = x - Math.floor((COLS - n) / 2);
  return a < 0 ? 0 : lit(s[Math.floor(a / 6)], a % 6, y & 7);
};

const SMALL =
  'ehvhhuhuhufgggfuhhhuvgugvvguggfgjhfhhvhhv444v722ichisihggggvhrlhhhpljhehhheuhuggehliduhuihfge1uv4444hhhhehhha4hhlrhha4ahha444v248v'; // A to Z, five rows each, a row to a character
// is there a stud of the letter here? Five across and five up, from the bottom left
export const block = (ch, x, y) =>
  (parseInt(SMALL[(ch.charCodeAt(0) - 65) * 5 + 4 - y] || '0', 32) >> (4 - x)) & 1;
