/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tiny theatre with pine trees cut from flat wood. The edge of each
// tier catches a different light. Only the curtains and notes move.
import { PI, cos, sin, oval, line, brush, wash, random, paper } from './paintbox.js';
import {
  deep,
  night,
  ilex,
  grass,
  cherry,
  scarlet,
  apricot,
  chalk,
  gold,
  brass,
  gilt,
  grain,
} from './petals.js';
import { blossom } from './stems.js';
import { rails } from './shelf.js';
const dark = '#12213a',
  snow = '#fff9e5';
export function fir(c, x, y, k, shadow = false) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const lit = shadow ? '#3f6375' : grass;
  brush(c, 'M-9 0L-6-163L6-163L8 0Z', shadow ? dark : brass, deep, 2);
  const bough =
    'M-48-72Q-14-121 0-175Q12-123 48-72Q30-70 23-74Q46-43 64-22Q29-4 0-19Q-27-5-64-18Q-38-42-28-74Q-35-69-48-72Z';
  brush(c, bough, shadow ? dark : ilex, dark, 3);
  brush(c, 'M0-175Q-19-117-47-73Q-22-66-16-99L-15-77Q-27-43-62-19Q-27-9-5-29Z', lit);
  line(c, 'M-27-73Q-3-74 7-87Q24-70 48-72 M-11-51Q8-44 13-49 M-29-35Q-14-28-5-42', dark, 2);
  if (!shadow) {
    brush(c, 'M-52-73Q-11-141 0-181Q2-146 31-112Q8-118 2-133Q-1-107-27-95L-10-96Q-18-79-52-73Z', snow);
    brush(c, 'M-63-16Q-47-33-29-74L-18-91Q-13-80-19-61Q-22-50-38-43Q-44-22-63-16Z', chalk);
  }
  c.restore();
}
export function flakes(c, x, y, w, h, n = 50) {
  const r = random(6637);
  for (let i = 0; i < n; i++) {
    const radius = 0.88 + r() ** 2 * 3.6;
    oval(c, x + w * r(), y + h * r(), radius, radius, i % 3 ? snow : gold);
  }
}
function backdrop(c) {
  c.translate(430, 329);
  const arch = 'M-353 201V-62C-351-349 343-349 353-62V201Z';
  line(c, arch, deep, 96);
  line(c, arch, gilt(c, -246, -103, 252, 94), 85);
  line(c, arch, cherry, 67);
  brush(c, arch, wash(c, 0, -278, 0, 155, night, '#155279', '#238f92', '#b6dad2'), deep, 11);
  c.save();
  c.clip(new Path2D(arch));
  flakes(c, -355, -289, 714, 392, 147);
  for (const flip of [-1, 1]) {
    c.save();
    c.scale(flip, 1);
    for (const [x, y, k] of [
      [0, 137, 1.3],
      [89, 108, 1.17],
      [192, 153, 1.96],
      [278, 94, 0.91],
      [368, 128, 2.09],
    ])
      fir(c, x, y, k, true);
    fir(c, 265, 132, 1.5);
    fir(c, 321, 157, 1.88);
    c.restore();
  }
  brush(c, 'M-394 113Q-245 85-109 128Q28 99 139 139Q265 94 393 134V247H-393Z', '#cfe1d7', snow, 13);
  brush(c, 'M-329 179Q-82 84 334 162L378 277H-364Z', snow);
  grain(c, -366, -320, 732, 516, 0.48);
  c.restore();
  // Follow the cubic arch with a dotted string of little brass bulbs.
  for (let j = 0; j < 21; j++) {
    const a = (PI * j) / 20;
    const x = 357 * cos(a),
      y = -45 - 260 * sin(a);
    oval(c, x, y, 10, 10, gilt(c, x - 9, y - 9, x + 6, y + 4), 0, deep, 3);
    oval(c, x - 1.7, y - 1, 5.7, 5.7, chalk);
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    brush(
      c,
      'M311 184V-51Q362-73 405-47V184Z',
      wash(c, 313, 0, 408, 0, deep, '#832436', scarlet, cherry, deep),
      deep,
      5,
    );
    for (let j = 0; j <= 4; j++) {
      const x = 322 + j * 17;
      line(c, 'M' + x + ' -27v186', j % 2 ? cherry : '#e79758', 6);
    }
    for (const y of [-50, 169]) {
      oval(c, 357, y, 60, 19, gilt(c, 296, y - 8, 411, y + 7), 0, deep, 5);
      blossom(c, 357, y, 0.52, 0, 2);
    }
    c.restore();
  }
  c.save();
  c.translate(0, 229);
  brush(
    c,
    'M-428 0Q-420-69-277-69H265Q421-61 425 0V40H-424Z',
    wash(c, 0, -75, 0, 25, brass, apricot, gold, '#863328'),
    deep,
    7,
  );
  rails(c, 423);
  c.restore();
}
function drape(c) {
  c.translate(191, 52);
  const tie = 'M-145-3Q-53-96 47-8Q49 80 99 133Q20 135 0 100Q-9 133-12 151Q-72 163-119 126Q-72 84-94 7Z';
  brush(c, tie, wash(c, -101, 0, 83, 0, cherry, scarlet, cherry, deep, cherry, scarlet, cherry), deep, 6);
  line(c, 'M-110 125Q-74 147-19 143 M-110 113Q-74 134-17 133 M7 99Q27 122 86 127', gold, 5);
  line(c, 'M-29-17Q-7 51-53 116 M-54-10Q-47 59-84 100 M21-3Q35 73 67 91', deep, 7);
  const peak = 'M-128 4Q-51-96 43-9Q18 18-111 35Q-139 22-128 4Z';
  brush(c, peak, scarlet, deep, 6);
  line(c, 'M-117 11Q-67 10 15-18', gold, 7);
  blossom(c, -37, -6, 0.73, 0.26, 2);
}
let house, curtain;
export function stage(s, k) {
  const { c } = s;
  if (!house) {
    house = paper(860, 658, backdrop, s.low ? 0.65 : 1.03);
    curtain = paper(302, 218, drape, s.low ? 0.68 : 1);
  }
  c.drawImage(house, -430, -329, 860, 658);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(303 + 16 * k, -133 + 10 * k);
    c.rotate(-0.19 + 0.39 * k);
    c.scale(0.75, 0.88);
    c.drawImage(curtain, -191, -52, 302, 218);
    c.restore();
  }
}
export function wings(c, k, time) {
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.31 + i * 0.338 + k * 0.23) % 1;
    c.save();
    c.translate(-58 + 56 * i + 33 * sin(t * 8 + i), -115 - t * 138);
    c.rotate(-0.31 + 0.4 * sin(t * 4 + i));
    c.globalAlpha *= Math.max(0, Math.min(1, 4.7 * t, 4.7 - 4.7 * t));
    line(c, 'M-12 6V-21L22-31V-5', gold, 5);
    line(c, 'M-12-14L22-24', gold, 5);
    oval(c, -20, 8, 12, 8, chalk, -0.32);
    oval(c, 14, -2, 12, 8, chalk, -0.31);
    c.restore();
  }
}
