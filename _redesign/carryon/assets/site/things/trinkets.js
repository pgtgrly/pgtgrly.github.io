/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small working sample of the toy from the box. Thin metal reads blue in the
// scanner, glass is green and the wax, wood and sand look like honey.
import { arc, TAU } from '../forge.js';
import { wheel, clip } from './play.js';

const { PI, sin, cos } = Math;
function magnet(f) {
  const line = arc(0, 0.22, 0.94, 0.94, 0, PI, 32);
  f.sweep(
    'ferrite',
    [[0.94, -0.31, 0], ...line, [-0.94, -0.31, 0]],
    [
      [-0.34, -0.21],
      [0.34, -0.21],
      [0.34, 0.21],
      [-0.34, 0.21],
    ],
  );
  for (const side of [-1, 1]) {
    const x = side * 0.94;
    f.box('tin', x, -0.54, 0, 0.68, 0.46, 0.42, 0.04)
      .box('plastic', x, -0.31, 0, 0.73, 0.11, 0.48, 0.03)
      .box('brass', x, -0.53, 0.222, 0.36, 0.061, 0.018);
    if (side > 0) f.box('brass', x, -0.53, 0.222, 0.061, 0.34, 0.018);
  }
}
function globe(f) {
  f.ball('beech', 0, 0, 0, 0.92, 28);
  f.put({ rz: 0.38, rx: 0.45 }, () => {
    f.pipe('tin', 1.61, 1.23, -0.035, 0.035, 48).pipe('brass', 1.8, 1.69, -0.022, 0.022, 48);
    for (const y of [-0.5, -0.29, 0.43]) {
      const r = Math.sqrt(0.92 ** 2 - y * y);
      f.pipe('shellac', r + 0.025, r - 0.06, y - 0.046, y + 0.046, 38);
    }
  });
  f.put({ rx: PI / 2 }, () => f.rod('steel', 0.092, -1.09, 1.08, 10));
}
function moon(f) {
  f.wire('brass', arc(0, 0, 1.68, 1.68, 0, TAU, 48, -0.3).slice(0, -1), 0.018, 6, { closed: true });
  f.put({ z: -0.4 }, () => wheel(f, 'brass', 0.47, 29, 0.045, 5, 0.26));
  for (const angle of [0, PI]) {
    const x = cos(angle) * 1.68,
      y = sin(angle) * 1.68;
    f.ball('glass', x, y, -0.3, angle ? 0.17 : 0.29, 14).wire(
      'copper',
      [
        [0, 0, -0.43],
        [x, y, -0.43],
      ],
      0.025,
    );
  }
}
function bottle(f) {
  const bulb = [
    [0.105, 0],
    [0.15, 0.12],
    [0.29, 0.26],
    [0.62, 0.48],
    [0.76, 0.68],
    [0.81, 0.88],
    [0.79, 1.03],
    [0.72, 1.15],
    [0.62, 1.25],
  ];
  for (const sign of [-1, 1])
    f.put({ rz: sign < 0 ? PI : 0 }, () => {
      f.lathe('glass', [...bulb, ...bulb.map(([r, y]) => [r - 0.055, y]).reverse()], 24, { loop: true });
      f.rod('beech', 1.18, 1.28, 1.47, 32).rod('brass', 1.04, 1.21, 1.28, 32);
      for (const x of [-1, 1]) f.ball('brass', x, 1.49, 0, 0.115, 10);
    });
  for (const x of [-1, 1])
    f.put({ x }, () => {
      f.rod('brass', 0.05, -1.32, 1.32, 10);
      for (const y of [-0.98, 0.98]) f.rod('tin', 0.094, y - 0.17, y + 0.17, 12);
    });
  f.pipe('copper', 0.142, 0.11, -0.063, 0.063, 14);
}
function sand(f) {
  f.lathe(
    'wood',
    [
      [0.55, 0],
      [0.68, 0.14],
      [0.73, 0.31],
      [0.7, 0.45],
      [0.6, 0.64],
      [0.32, 0.73],
      [0, 0.85],
    ],
    22,
  );
  for (let i = 0; i < 25; i++) {
    const r = 0.58 * Math.sqrt((i + 0.5) / 25);
    f.ball('tin', r * cos(2.4 * i), 0.85 - r * 0.31, r * sin(2.4 * i), 0.035, 6);
  }
}
export function trinkets(motion) {
  const part = (what, build, more = {}, how = {}) => ({
    what,
    build,
    how: { x: 0.33, y: -4.61, ...how },
    drives: true,
    ...more,
  });
  switch (motion) {
    case 'attract':
      return [
        part('magnet', magnet),
        ...[-1, 1].flatMap((side) =>
          [0, 1].map((i) => part('clips', (f) => clip(f, 0.79, 0.03), { side, i }, { z: 0.24 })),
        ),
      ];
    case 'orbit':
      return [part('globe', globe), part('satellites', moon)];
    case 'pour':
      return [
        part('bottle', bottle),
        ...[-1, 1].map((side) => part('sand', sand, { side })),
        part('stream', (f) => {
          for (let i = 0; i < 12; i++) f.ball('tin', 0.031 * sin(i * 4), -0.064 * i, 0, 0.031, 6);
        }),
      ];
    default:
      return [];
  }
}
