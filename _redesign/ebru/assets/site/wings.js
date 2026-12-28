/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bookbinder makes two wings by folding a painted sheet. They
// use the same half-print, turned over the long axis of the body.
import { border, flecks, metal, sparkle } from './illuminate.js';
import { brush, cos, line, min, oval, place, random, sin, TAU, wash } from './paintbox.js';

const navy = '#07192d',
  gold = '#fcbb4c',
  ivory = '#ffecb1',
  sea = '#198e98';
function cell(c, path, ink, rim = ivory) {
  line(c, path, navy, 12);
  brush(c, path, ink, rim, 3);
}
function wing(c) {
  const fire = wash(c, 0, -200, 358, -72, '#ad231b', '#ff761d', '#ffcc66', '#c83525');
  const ocean = wash(c, 145, 280, 293, -75, '#082d43', '#55d5ab', '#007694', '#2c4db4');
  const bright = metal(c, 93, -159, 331, 163);
  const tail =
    'M0 20C114 -159 416 -58 332 147Q325 176 294 177Q309 218 259 235C229 246 263 286 245 320Q207 242 164 267Q116 305 91 264C20 279 38 156 0 99Z';
  cell(c, tail, navy, gold);
  cell(c, 'M29 68Q128 21 297 -47C355 95 255 188 214 213Q186 232 111 232C54 223 74 114 29 68', ocean);
  cell(c, 'M25 49Q214 -40 316 -47Q369 117 297 132Q247 143 217 93Q180 49 25 49', fire);
  cell(c, 'M34 69Q168 52 211 104Q221 147 188 176Q134 206 34 69', fire);
  cell(c, 'M41 100Q97 187 124 176Q141 215 114 214Q56 208 41 100Z', bright);
  oval(c, 254, 87, 34, 38, sea, -0.3, navy, 8);
  oval(c, 250, 89, 24, 24, gold, 0, ivory, 3);
  oval(c, 254, 84, 13, 13, navy);
  oval(c, 151, 208, 13, 14, sea, 0, ivory, 3);
  for (const [x, y, a] of [
    [92, 241, -0.54],
    [131, 254, -0.28],
    [195, 231, 0.47],
    [246, 210, 0.9],
    [277, 166, 1.4],
    [307, 141, 1.84],
  ]) {
    oval(c, x, y, 9, 17, ivory, a);
    oval(c, x, y, 4, 10, gold, a);
  }
  const upper =
    'M8 43C13 -121 122 -284 413 -315C463 -319 374 -153 401 -120Q409 -83 359 -68Q381 -13 323 4C287 65 218 40 191 38Q151 95 8 43Z';
  cell(c, upper, navy, gold);
  cell(c, 'M18 -16C67 -144 126 -251 375 -286C295 -126 127 -115 18 -16Z', fire);
  cell(c, 'M36 -11Q215 -107 291 -168C363 -117 241 4 36 -11Z', ocean);
  cell(c, 'M46 12Q138 -11 239 -44Q190 33 46 35Z', bright);
  cell(c, 'M227 -54C246 -75 325 -106 328 -53Q271 16 227 -54Z', fire);
  cell(c, 'M281 -164C288 -192 323 -204 343 -193Q379 -113 293 -109Z', bright);
  line(c, 'M40 -66C132 -115 170 -263 330 -257', navy, 9);
  line(c, 'M65 -75C164 -144 259 -156 359 -274', navy, 8);
  line(c, 'M116 -190Q144 -126 173 -162T243 -142', navy, 7);
  line(c, 'M226 -249Q260 -204 259 -173', navy, 7);
  line(c, 'M29 -44Q108 -183 149 -169', ivory, 4);
  line(c, 'M52 -9Q146 -17 223 -49M54 20Q196 13 220 -25', navy, 4);
  for (const [x, y, r] of [
    [200, -92, 33],
    [312, -156, 27],
    [174, -72, 12],
    [139, -51, 8],
  ]) {
    oval(c, x, y, r, r, navy, 0, ivory, 4);
    oval(c, x + 2, y + 1, r * 0.62, r * 0.64, sea, 0, gold, 2);
    oval(c, x - 2, y - 3, r * 0.28, r * 0.3, ivory);
  }
  const rand = random(511);
  for (let j = 0; j < 28; j++) {
    const a = j * 0.059 - 0.13;
    const x = 203 + 185 * cos(1.41 - a);
    const y = -299 + 310 * cos(a);
    if (j < 4) continue;
    const k = rand() * 4 + 4;
    oval(c, x, y, k, k * 1.21, j % 2 ? gold : ivory, a, navy, 2);
  }
}
export const fly = { area: [-13, -350, 480, 708], draw: wing };

function sprays(c) {
  for (let i = 0; i < 2; i++) {
    line(c, 'M-47 371C3 329 66 447 206 377Q336 342 379 213', gold, 4);
    line(c, 'M-21 363C122 377 145 317 95 314Q56 315 99 338', ivory, 2);
    for (let j = 0; j < 7; j++) {
      const a = j * 0.17;
      const x = 179 + 190 * sin(a),
        y = 209 + 170 * cos(a);
      place(c, x, y, -a, 1, () => {
        brush(c, 'M0 0Q18 -22 31 -18Q29 -6 0 0', sea, gold, 2);
        brush(c, 'M-3 1Q18 24 41 19Q18 2 -3 1', gold, ivory, 1.4);
      });
    }
    c.scale(-1, 1);
  }
}
export function specimen(c, w, h) {
  flecks(c, w, h);
  const k = min(w, h) / 1000;
  place(c, w / 2, h / 2, 0, k, () => {
    const gilt = metal(c, -35, -229, 11, 227);
    sprays(c);
    line(c, 'M-98 -346Q-26 -331 0 -393Q26 -331 98 -346', gilt, 3);
    sparkle(c, 0, -336, 32, gold);
    const rand = random(118);
    for (let j = 0; j < 51; j++) {
      const a = rand() * TAU,
        r = 280 + 155 * rand();
      sparkle(c, sin(a) * r, cos(a) * r, 5 + 13 * rand(), ivory);
    }
    for (let side = 0; side < 2; side++) {
      line(c, 'M0 -42Q-17 -178 122 -211C218 -250 80 -265 102 -218', navy, 10);
      line(c, 'M0 -42Q-17 -178 122 -211C218 -250 80 -265 102 -218', gilt, 4.2);
      oval(c, 106, -220, 9, 11, ivory);
      c.scale(-1, 1);
    }
    brush(c, 'M0 239C-19 206 -41 148 -21 21L-23 -57H23L21 21Q39 158 0 239Z', gilt, navy, 9);
    for (let i = 0; i < 7; i++) oval(c, 0, 63 + i * 21, 25 - i * 1.5, 12, navy, 0, gold, 3);
    oval(c, 0, -61, 35, 30, navy, 0, gold, 6);
    oval(c, 0, 4, 41, 65, navy, 0, ivory, 4);
    oval(c, 0, 2, 23, 50, sea, 0, gold, 4);
    sparkle(c, 0, -1, 31, ivory);
    for (const side of [-1, 1]) oval(c, side * 22, -67, 9, 12, sea, 0, ivory, 3);
  });
  border(c, w, h);
}
