/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pigments for the turner's family. The dark ground shows between strokes,
// and a little gold is laid on top after the colours have dried.
import { TAU, cos, sin, random, oval, line, brush, wash, paper } from './paintbox.js';
export const deep = '#501826',
  cherry = '#ae182d',
  scarlet = '#ef4223',
  chalk = '#fff3c4',
  gold = '#f7be42',
  brass = '#c66d1e',
  ilex = '#0a413e',
  grass = '#288063',
  meadow = '#70b958',
  night = '#162643',
  sky = '#298398',
  apricot = '#ffb479';
export const rose = [cherry, scarlet, '#ff7845'];
export const lake = ['#17516b', sky, '#56b8ad'];
export const berry = ['#801b51', '#db3d70', '#f87183'];
export const cream = ['#ed8f43', '#ffcc75', '#fff7c7'];
export const gilt = (c, x, y, X, Y) => wash(c, x, y, X, Y, brass, '#ffff9d', gold, '#d77b24', '#ffe99c');
export function drop(c, x, y, w, h, angle, ink) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(w, h);
  brush(c, 'M0 0Q-1.2-.84 0-1Q1.2-.84 0 0Z', ink);
  c.restore();
}
// Four turns of a brush make the broad petal, the lighter centre and two veins.
export function daisy(c, x, y, r, a, inks = rose, n = 8) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 64, r / 64);
  for (let i = 0; i < n; i++) {
    const size = i % 2 ? 0.91 : 1;
    drop(c, 0, 0, 37, 64 * size, 0, inks[0]);
    drop(c, 1, 1, 31, 59 * size, 0.06, inks[1]);
    drop(c, -1, -8, 22, 45 * size, 0.02, inks[2]);
    line(c, 'M-3-21Q-12-37-5-46', chalk, 2.3);
    line(c, 'M1-10Q5-16 6-33', inks[0], 3);
    c.rotate(TAU / n);
  }
  oval(c, 0, 0, 20, 20, deep, 0, gold, 3);
  for (let j = 0; j < 11; j++) {
    const a = (j * TAU) / 11;
    oval(c, 14 * cos(a), 14 * sin(a), 2.7, 2.7, chalk);
  }
  oval(c, 0, 0, 9.8, 9.8, gold);
  oval(c, -3, -2, 4, 4, '#fff7c0');
  c.restore();
}
export function twig(c, x, y, k, a, tip = grass) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  line(c, 'M0 0C31-72 71-36 99-90Q120-132 86-134Q63-129 78-115Q84-109 90-122', ilex, 8);
  line(c, 'M0 0C31-72 71-36 99-90Q120-132 86-134Q63-129 78-115Q84-109 90-122', gold, 3);
  const leaf = 'M0 0Q-4-42 56-67Q56-24 37-11Q23 0 0 0Z';
  for (const [x, y, r, k] of [
    [15, -24, -0.85, 0.95],
    [42, -43, 1.1, 0.98],
    [70, -60, -1.45, 0.91],
    [97, -85, 1, 0.73],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(k, k);
    brush(c, leaf, tip, ilex, 3.5);
    brush(c, 'M4-2Q-1-30 54-64Q11-24 4-2Z', meadow);
    line(c, 'M3-1Q37-31 51-59M15-14L32-18M29-31L41-34M40-47L47-48', gold, 2.3);
    c.restore();
  }
  oval(c, 88, -122, 5, 5, scarlet);
  c.restore();
}
// A dry, narrow grain follows the circles left by the lathe.
let rings;
export function grain(c, x, y, w, h, strength = 0.6) {
  rings ??= paper(310, 186, (q) => {
    const r = random(172);
    for (let i = 0; i < 320; i++) {
      const x = r() * 324,
        y = r() * 185;
      const streak = new Path2D();
      const inc = 16 + r() ** 3 * 148;
      streak.moveTo(x, y);
      streak.quadraticCurveTo(x + inc * 0.5, y + r() * 5.1, x + inc, y);
      line(q, streak, i % 2 ? '#6812292c' : '#fff5b923', 0.58 + r() * 0.72);
    }
  });
  c.save();
  c.globalAlpha *= strength;
  c.fillStyle = c.createPattern(rings, 'repeat');
  c.fillRect(x, y, w, h);
  c.restore();
}
