/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bumblebees with jointed legs, pollen baskets and two planes of veined wings.

import { TAU, sin, cos, max, place, oval, brush, wash, bloom, line, random } from './paintbox.js';
import { pine, cream, ink, spot, dash, print } from './palette.js';

const dark = '#291d12',
  leg = '#32281b';
function wing(c) {
  const shape = new Path2D('M0 0Q-29 -15 -79 -17C-118 -23 -123 12 -88 21Q-42 23 0 0Z');
  brush(c, shape, wash(c, -72, -17, -71, 19, '#fbfcffc2', '#e5fbff85', '#f5f1efaa', '#b9d2cca8'), ink, 2.12);
  line(
    c,
    'M-2 -1Q-46 -8 -91 -11M-7 0L-66 8L-92 -9M-66 8L-78 19M-57 -15L-62 7M-37 3L-49 -14',
    '#355b4d',
    1.27,
  );
  line(c, 'M-105 -2Q-93 -19 -78 -10', '#fff', 4.1);
}
function bee(c) {
  const r = random(71867);
  // Bent legs and the pollen basket.
  for (let j = 0; j < 3; j++) {
    const x = j * 12 - 11,
      s = j * 28 - 42;
    dash(c, x, 5, s, 27, leg, 5.21);
    dash(c, s, 27, s + 6, 47, leg, 3.6);
    dash(c, s + 6, 47, s + 15, 44, leg, 2.53);
    if (j === 0) oval(c, s + 4, 32, 7, 12, '#fc9919', -0.3, dark, 2);
  }
  const body = new Path2D('M-11 -18C-49 -38 -82 -23 -92 -3Q-105 9 -80 11C-64 30 -34 31 -9 14Z');
  brush(c, body, wash(c, -39, -26, -39, 25, '#ffce41', '#f6a618', '#d2610a', '#653514'), dark, 3.71);
  c.save();
  c.clip(body);
  for (let j = 0; j < 3; j++) {
    const x = -31 - 22 * j;
    const p = new Path2D();
    p.moveTo(x, -31);
    p.quadraticCurveTo(x - 14, 0, x + 6, 27);
    line(c, p, wash(c, -33, -33, -28, 25, '#7d6241', dark, '#211a0d'), 12);
  }
  line(c, 'M-70 -16Q-56 -23 -23 -15', '#ffffcdad', 5.63);
  c.restore();
  spot(c, -8, -5, 30, bloom(c, -17, -19, 44, '#bc9f62', '#764c1f', '#2c2012', '#1a150e'), dark, 2);
  for (let i = 0; i < 219; i++) {
    const a = TAU * r(),
      rad = 8 + 23 * r(),
      x = -8 + cos(a) * rad,
      y = -5 + sin(a) * rad;
    dash(c, x, y, x + 5 * cos(a), y + 5 * sin(a), i % 3 ? '#f8be507d' : '#271d1378', r() + 0.86);
  }
  for (let d of [-1, 1]) {
    const k = d > 0 ? 1 : 0.6;
    const q = new Path2D();
    q.moveTo(31, -5);
    q.quadraticCurveTo(36 + d * 11, -34, 42 + d * 23, -37);
    line(c, q, leg, 4.2 * k);
    spot(c, 42 + d * 23, -37, 3.5 * k, leg);
  }
  oval(c, 27, -1, 23, 20, bloom(c, 18, -14, 30, '#775d3a', dark, '#140f0e'), 0.17, dark, 2.4);
  oval(c, 35, -6, 9, 12, bloom(c, 34, -9, 14, '#47707c', '#112521', '#0f1615'), -0.33, pine, 2.18);
  spot(c, 32, -12, 3.9, cream);
  line(c, 'M43 9L52 16L53 22', leg, 3.48);
}

export function hive() {
  const abdomen = print(210, 116, bee);
  const wings = print(236, 59, wing);
  return (c, x, y, a, width, t, face = 1) => {
    place(c, x, y, a, width / 149, () => {
      c.scale(face, 1);
      const blow = sin(t * 67);
      place(c, -8, -16, 0.74 + 0.42 * blow, 0.84, () => {
        c.scale(1, 0.73 + 0.21 * blow);
        wings(c);
      });
      abdomen(c);
      place(c, -14, -18, 0.64 - 0.35 * blow, 1.02, () => {
        c.scale(0.91 + 0.076 * cos(t * 67), max(0.27, 0.64 + 0.36 * blow));
        wings(c);
      });
    });
  };
}
