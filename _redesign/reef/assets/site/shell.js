/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fluted shell is two valves turning at the same hinge. Each rib
// records its old edges in faint nested arcs of mother of pearl.
import { random, oval, bloom, line, wash, brush, sin, cos, place, PI } from './paintbox.js';
import { tile } from './tide.js';

const RIBS = 15;
const edge = '#612f67',
  gold = '#ffea9e';
function end(j) {
  const a = (j / RIBS - 0.5) * PI;
  const r = 300 * (1 + 0.043 * cos(7 * a));
  return [r * sin(a), r * cos(a)];
}
function ribs(c, lower) {
  const border = new Path2D(),
    paths = [];
  const r = random(788);
  for (let j = 0; j < RIBS; j++) {
    const [x, y] = end(j),
      [xx, yy] = end(j + 1);
    const [tx, ty] = end(j + 0.5),
      cap = [tx * 1.16, ty * 1.16];
    border.lineTo(x, y);
    border.quadraticCurveTo(...cap, xx, yy);
    const path = new Path2D();
    path.moveTo(x, y);
    path.quadraticCurveTo(...cap, xx, yy);
    path.bezierCurveTo(xx * 0.5, yy * 0.53, xx * 0.23 + 4, yy * 0.15, 0, 0);
    path.bezierCurveTo(x * 0.26, x * 0.04 + y * 0.17, x * 0.58, y * 0.63, x, y);
    paths.push({ x, y, xx, yy, tx, ty, path, cap });
  }
  border.closePath();
  place(c, 0, 10, 0, 1, () => brush(c, border, edge, edge, 4));
  brush(c, border, '#cf5a84', edge, 7);
  for (const { x, y, xx, yy, tx, ty, path, cap } of paths) {
    const satin = lower
      ? wash(c, x, y, xx, yy, '#a43071', '#de547c', '#ff8e80', '#ffd180', '#fc9482', '#d66189', '#a43071')
      : wash(c, x, y, xx, yy, '#a6679b', '#ef95a4', '#ffc4a0', '#fff6c5', '#ffbad1', '#b56fb0', '#97509b');
    brush(c, path, satin);
    const shape = new Path2D();
    shape.moveTo(x, y);
    shape.quadraticCurveTo(...cap, xx, yy);
    for (let j = 0; j < 6; j++) {
      place(c, 0, 0, 0, 1 - j * 0.028, () =>
        line(c, shape, j % 2 ? '#d956834a' : '#fff6d9ce', j ? 1.56 : 4.72),
      );
    }
    for (let j = 0; j < 28; j++) {
      const u = 0.8 + 0.255 * r(),
        k = r();
      oval(
        c,
        tx * u + (xx - x) * 0.4 * (k - 0.5),
        ty * u + (yy - y) * 0.4 * (k - 0.5),
        1 + r() * 1.84,
        1 + r() * 2.38,
        j % 2 ? '#ae497a9c' : '#fff6d8bd',
      );
    }
  }
  line(c, border, gold, 3.6);
  if (lower) {
    const light = bloom(c, -40, 20, 321, '#441249', '#86285281', '#af3d6200');
    brush(c, border, light);
  } else {
    const pearl = bloom(c, -22, 66, 247, '#0b203d', '#0f3a62', '#412277', '#853089', '#ec89a3', '#9bf4d7');
    place(c, 0, 9, 0, 0.82, () => brush(c, border, pearl, '#ffedd1', 4.83));
    for (let i = 0; i < 4; i++)
      place(c, 0, 8, 0, 0.8 - 0.024 * i, () => line(c, border, i % 2 ? '#ffd9e56e' : '#ace3e4b5', 2));
    for (let i = 0; i < 160; i++) {
      const a = PI * r(),
        d = 143 + 81 * r();
      oval(c, cos(a) * d, sin(a) * d, 1.61, 1.61, i % 3 ? '#fff2ca98' : '#a5fff6');
    }
  }
}
const back = tile(-338, -20, 676, 392, (c) => ribs(c, false), 1.36),
  front = tile(-338, -20, 676, 392, (c) => ribs(c, true), 1.36);
function muscle(c) {
  oval(c, 0, 2, 336, 104, wash(c, 0, -114, 0, 92, '#65436b', '#ae457d', '#521c54'), 0, '#ff9977', 6.51);
  oval(c, 0, -11, 314, 86, bloom(c, 0, -3, 314, '#1b1d4c', '#42235a', '#5c346d', '#945999'), 0, gold, 3.6);
  for (let i = -10; i <= 10; i++) {
    const a = i / 11;
    const x = a * 315,
      y = 79 * (1 - a * a);
    oval(
      c,
      x,
      y,
      21,
      13,
      wash(c, x, y - 15, x, y + 15, '#fff19f', '#fc83af', '#8d3351'),
      -0.48 * a,
      edge,
      2.6,
    );
    oval(c, x, y - 5, 4, 3, '#ffffff');
  }
}
const hinge = tile(-352, -119, 704, 242, muscle, 1.31);
export const valves = [back, front, hinge];
export function lid(c, t, open, pop) {
  const angle = 0.95 + open * 0.19 + 0.023 * sin(t * 1.8) + 0.064 * pop;
  place(c, 0, 69 - open * 40, 0, 1, () => {
    c.scale(1, -angle);
    back(c);
  });
}
export function lip(c, t, open, pop) {
  place(c, 0, 74 + open * 18, 0, 1, () => {
    c.scale(1, 0.64 + open * 0.052 + sin(t * 1.73) * 0.015 + 0.036 * pop);
    front(c);
  });
  place(c, 0, 83 + open * 14, 0, 1, () => hinge(c));
}
