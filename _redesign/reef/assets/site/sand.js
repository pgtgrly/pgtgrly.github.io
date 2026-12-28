/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rippled carbonate sand, the channels among it and the raised edges of each burrow.
import { tile } from './tide.js';
import { oval, wash, place, line, brush, sin, cos, bloom, random, spray } from './paintbox.js';

function star(c) {
  const path = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 0.2,
      r = i % 2 ? 14 : 42;
    path.lineTo(r * sin(a), r * cos(a) * 0.82);
  }
  path.closePath();
  place(c, 4, 5, 0, 1, () => brush(c, path, '#994748ad', '#994748ad', 9));
  brush(c, path, '#f16439', '#aa4551', 9);
  line(c, path, '#ff9949', 5);
  for (let j = 0; j < 5; j++) {
    const a = j * 1.2566;
    for (let k = 9; k < 41; k += 6) oval(c, k * sin(a), k * cos(a) * 0.82, 2, 1.72, '#ffe09d');
  }
}
function shallows(c) {
  const r = random(8581);
  const path = new Path2D();
  for (let i = 0; i < 142; i++) {
    const a = (i * Math.PI) / 70;
    const k = 1 + sin(6 * a) * 0.033 + sin(17 * a) * 0.02;
    path.lineTo(k * 428 * cos(a), k * 141 * sin(a));
  }
  path.closePath();
  place(c, 0, 11, 0, 1, () => brush(c, path, '#704255'));
  brush(
    c,
    path,
    wash(c, 0, -148, 0, 148, '#42c3b8', '#a2e0ba', '#ffeab7', '#ffd989', '#bf815b'),
    '#b6dcb2',
    2.2,
  );
  c.save();
  c.clip(path);
  const surf = wash(c, -260, -45, 420, 30, '#8edab875', '#fffac4ac', '#ffe2a24c', '#fff7c4a2');
  for (let j = -7; j < 13; j++) {
    const ridge = new Path2D();
    for (let i = -35; i <= 35; i++) {
      const x = 13 * i,
        y = 17 * j + sin(i * 0.44 + j * 0.51) * 6 + cos(i * 0.123 - j * 0.23) * 12;
      ridge.lineTo(x, y);
    }
    place(c, 0, 4, 0, 1, () => line(c, ridge, '#649f983a', 4.8));
    line(c, ridge, surf, 4.2);
  }
  spray(c, r, 1606, -429, -157, 856, 326, '#7945534d', 1.81);
  spray(c, r, 1011, -429, -157, 856, 326, '#fffcd6c2', 2.41);
  for (let j = 0; j < 20; j++) {
    const x = r() * 691 - 344,
      y = r() * 195 - 88;
    oval(c, x, y, 8, 4, '#94645e68');
    oval(c, x - 2, y - 2, 7, 4, wash(c, x, y - 6, x, y + 3, '#ffebaf', '#af6b59', '#843456'));
  }
  place(c, -192, 73, 0.46, 1.16, () => star(c));
  place(c, 257, -44, -0.38, 0.69, () => star(c));
  c.restore();
}
export const sand = tile(-465, -166, 930, 329, shallows, 1.24);
export function opening(c, x, y, k) {
  oval(c, x + 7, y + 4, k * 2.6, k * 0.84, '#8650445a');
  oval(c, x, y, k * 2.13, k * 0.73, bloom(c, x, y - 7, k * 2.6, '#463045', '#885044', '#bd8457', '#eed294'));
  oval(c, x, y - 1, k * 1.6, k * 0.51, '#432848');
}
export function rim(c, x, y, k) {
  const p = new Path2D();
  p.moveTo(x - 1.75 * k, y);
  p.bezierCurveTo(x - 1.24 * k, y + 0.64 * k, x + 1.21 * k, y + 0.64 * k, x + 1.75 * k, y);
  line(c, p, '#f5d580', k * 0.21);
  line(c, p, '#ffefb2', k * 0.08);
}
