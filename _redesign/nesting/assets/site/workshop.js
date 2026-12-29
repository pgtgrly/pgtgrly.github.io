/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The smallest three blanks become the studio's clockwork dog,
// its orange companion and the letter game's little penguin.
import { line, brush, wash, oval, paper } from './paintbox.js';
import {
  scarlet,
  cherry,
  deep,
  gold,
  brass,
  chalk,
  night,
  ilex,
  apricot,
  gilt,
  grain,
  daisy,
  cream,
} from './petals.js';
import { blossom } from './stems.js';
const black = '#1f1b2a',
  white = '#ffffed';
const shape =
  'M-80 135Q-113 94-108 50Q-105 21-73-15C-137-139 89-179 94-62Q99-31 78-9Q134 74 83 134Q4 169-80 135Z';
const lace = 'M-104 55Q-1 78 104 55';
function coat(c, who) {
  const near = who === 0 ? scarlet : who === 1 ? '#ffefd1' : '#1b4256';
  const lit = who === 0 ? '#ff9628' : who === 1 ? white : '#376c7b';
  const shade = who === 0 ? '#ba2915' : who === 1 ? '#d79370' : '#0d1925';
  c.save();
  c.clip(new Path2D(shape));
  c.fillStyle = wash(c, -108, 0, 106, 0, shade, lit, near, near, shade);
  c.fillRect(-118, -173, 236, 342);
  grain(c, -118, -173, 236, 342);
  c.fillStyle = wash(c, -69, -99, 45, 178, '#fffbba32', '#ffe9be00', '#ad243c61');
  c.fillRect(-118, -173, 236, 342);
  if (who === 1) {
    brush(c, 'M-90-3Q-1 8 93-3V46Q0 60-90 46Z', scarlet, deep, 4);
    blossom(c, 0, 26, 0.35, -0.47, 2);
  } else if (who === 0) {
    brush(c, 'M-113 0Q0 24 113 0V49Q0 73-112 47Z', cherry, deep, 4);
    for (let x = -64; x <= 66; x += 33) blossom(c, x, 28, 0.24, x * 0.1, 0);
  }
  if (who !== 2) {
    line(c, lace, deep, 9);
    line(c, lace, gold, 4);
    const hem = 'M-111 116Q0 147 112 114L101 154H-103Z';
    brush(c, hem, who ? cherry : ilex, deep, 4);
    for (let i = -3; i < 4; i++) {
      const x = 28 * i;
      const y = 135 - (11 * Math.abs(i)) / 3;
      oval(c, x, y, 6, 4, chalk);
    }
  }
  c.restore();
  line(c, shape, deep, 5);
}
function screen(c) {
  const front = 'M-69-15Q-74-51-41-58Q5-71 55-51Q77-38 65-5Q54 28-5 27Q-55 26-69-15Z';
  brush(c, front, wash(c, -6, -58, 0, 27, '#356f7b', '#142d42', '#10162a'), black, 6);
  line(c, 'M-57-34Q-45-58 9-56', '#b2eae0', 4);
  for (const x of [-21, 23]) {
    oval(c, x, -13, 9, 21, '#9fd8cb');
    oval(c, x + 2, -16, 7.4, 17, white);
  }
}
function botch(c) {
  c.translate(133, 179);
  line(c, 'M9-114L21-138L42-148', black, 14);
  line(c, 'M9-114L21-138L42-148', brass, 6);
  oval(c, 45, -149, 14, 14, scarlet, 0, deep, 5);
  oval(c, 40, -155, 5, 4, chalk);
  for (const side of [-1, 1]) oval(c, 89 * side, -53, 19, 29, brass, 0, deep, 5);
  coat(c, 0);
  c.save();
  c.translate(4, -27);
  screen(c);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const hand = 'M71 15Q78 29 57 62Q32 76 45 93Q60 118 84 90Q121 50 82 27Z';
    brush(c, hand, wash(c, 57, 35, 105, 45, '#f79d32', scarlet, cherry), deep, 4.5);
    oval(c, 58, 82, 19, 19, cherry, 0, deep, 4);
    oval(c, 58, 82, 13, 13, gilt(c, 39, 65, 81, 97), 0, black, 2);
    line(c, 'M50 76L64 89', deep, 4);
    c.restore();
  }
  daisy(c, 0, 93, 29, -0.2, cream);
  line(c, 'M-72-66Q-58-99-22-104', '#fff8a4bf', 7);
}
function fetch(c) {
  c.translate(132, 139);
  line(c, 'M71 105Q130 120 133 59C134 48 126 26 114 36', deep, 19);
  line(c, 'M71 105Q130 120 133 59C134 48 126 26 114 36', gold, 9);
  oval(c, 113, 35, 12, 12, scarlet, 0, deep, 4);
  coat(c, 1);
  c.save();
  c.translate(-7, -37);
  c.scale(0.86, 0.82);
  screen(c);
  c.restore();
  oval(c, -26, -14, 37, 21, '#ffe8bf', 0, deep, 3.5);
  oval(c, -32, -23, 15, 9, night);
  oval(c, -36, -25, 4, 2, chalk);
  line(c, 'M-32-19Q-33-2-20-10', deep, 3);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(side > 0 ? 8 : 0, side > 0 ? -3 : 0);
    const ear = 'M36-95Q98-106 112-39Q126 12 86 17Q66 21 62-14Q65-74 36-95Z';
    brush(c, ear, wash(c, 59, -86, 94, 15, '#366261', '#0b3747', black), deep, 5);
    line(c, 'M55-89Q91-84 102-38', '#87bca6', 4);
    oval(c, 48, 93, 27, 20, white, -0.1, brass, 4);
    line(c, 'M42 96L39 111 M54 98L56 110', deep, 3);
    c.restore();
  }
  blossom(c, 0, 83, 0.25, -0.14, 3);
}
function fizz(c) {
  c.translate(133, 138);
  coat(c, 2);
  const belly = 'M0-56C-52-140-92-14-44 13Q-91 36-51 113Q-4 146 44 118Q95 76 48 14C94-50 39-134 0-56Z';
  brush(c, belly, wash(c, -58, -48, 53, 64, apricot, white, '#ffdda6'), deep, 4);
  for (const p of [-1, 1]) {
    oval(c, 31 * p, -25, 11, 20, black);
    oval(c, 31 * p + 3, -30, 4, 6, white);
    oval(c, 48 * p, 113, 33, 17, '#ffb333', 0.15 * p, deep, 5);
  }
  brush(c, 'M-28 2Q0-7 28 2Q4 37-28 2Z', '#ffab45', deep, 4);
  brush(c, 'M-34 34L-1 51L35 33L29 73L0 59L-30 75Z', cherry, deep, 3);
  oval(c, 0, 53, 10, 11, scarlet, 0, deep, 4);
  line(c, 'M-79 75Q-23 94 82 75', gold, 4);
}
let family;
export function carve(s) {
  if (family) return family;
  const d = s.low ? 0.82 : 1.13;
  return (family = {
    botch: paper(266, 351, botch, d),
    fetch: paper(292, 314, fetch, d),
    penguin: paper(275, 314, fizz, 0.66),
  });
}
