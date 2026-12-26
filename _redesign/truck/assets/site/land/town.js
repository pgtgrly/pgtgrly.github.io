/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town at night: tea shops open to the road, and street lamps.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, join, paint, painted, pipe } from '../kit/geo.js';
import { phase as P, share } from './shape.js';
import { Row } from './row.js';

// a lit room, a painted board, a string of bulbs, two charpoys
const room = (c1, c2) => {
  const L = [
    paint(at(box(5.2, 0.3, 3.6), 0, 0.15, 0), '#8a7f70', 0.9),
    paint(at(box(5.2, 3.1, 0.14), 0, 1.75, -1.7), '#ffcf8a', 0.8, 0, 0.55),
    paint(at(box(0.16, 3.1, 3.4), -2.5, 1.75, 0), c1, 0.7),
    paint(at(box(0.16, 3.1, 3.4), 2.5, 1.75, 0), c1, 0.7),
    paint(at(box(5.7, 0.14, 4.1), 0, 3.36, 0), '#7a6a58', 0.9),
    paint(at(box(3.6, 1, 0.8), -0.6, 0.8, 1.1), c2, 0.5),
    paint(at(box(3.8, 0.07, 0.95), -0.6, 1.33, 1.1), '#d9cfc0', 0.4),
  ];
  for (let i = 0; i < 9; i++)
    L.push(
      paint(
        at(can(0.1, 0.09, 0.2 + (i % 3) * 0.06, 10), -2.1 + i * 0.36, 1.5, 1.05),
        ['#cfd4da', '#c9141b', '#ffc917'][i % 3],
        0.3,
        i % 3 ? 0 : 1,
      ),
      paint(
        at(box(0.36, 0.3, 0.1), -2 + i * 0.5, 2.5, -1.55),
        ['#1650c4', '#0b9a4e', '#e0218a', '#ffc917'][i % 4],
        0.5,
        0,
        0.2,
      ),
    );
  for (let i = 0; i < 12; i++)
    L.push(paint(at(box(0.44, 0.05, 1.2), -2.42 + i * 0.44, 3.02, 2.35, 0.42), i % 2 ? '#f7f1e2' : c2, 0.8));
  for (let i = 0; i < 16; i++)
    L.push(
      paint(
        at(ball(0.06, 7, 5), -2.6 + i * 0.347, 2.72 - 0.12 * Math.abs(Math.sin(i * 0.78)), 2.86),
        ['#ffd98a', '#ff7a4a', '#8adf9a', '#8ab8ff'][i % 4],
        0.4,
        0,
        5,
      ),
    );
  for (const x of [2.1, 4.1])
    L.push(
      paint(at(box(0.95, 0.08, 1.9), x, 0.52, 3.9), '#d9b98a', 0.9),
      ...[
        [-0.4, -0.85],
        [0.4, -0.85],
        [-0.4, 0.85],
        [0.4, 0.85],
      ].map(([a, b]) => paint(at(can(0.035, 0.035, 0.5, 6), x + a, 0.26, 3.9 + b), '#7a4a26')),
    );
  return join(L);
};

// Three kinds of shop, on both sides.
export function shops(k) {
  const { inst, rows } = k;
  const boards = k.signs.shops(),
    shop = (g, i) => {
      const f = new T.PlaneGeometry(4.6, 1.05);
      f.translate(0, 4.0, 1.9);
      const o = inst(f, boards[i], 8, false);
      return [inst(g, shopM, 8), o];
    },
    shopM = painted({ glow: 1 });
  const set = [
    shop(room('#2f8f8a', '#c9141b'), 0),
    shop(room('#e0a030', '#1650c4'), 1),
    shop(room('#c55a86', '#0b7a43'), 2),
  ];
  rows.push(
    new Row(set, 7, 18, (s, r, j) => {
      const p = P(s),
        L = j % 2 === 0;
      return r() < (share(5, p) > 0.5 ? 0.85 : share(1, p) > 0.5 || share(4, p) > 0.5 ? 0.08 : 0)
        ? [
            r() * 2,
            L ? -10.2 - r() * 1.6 : 19 + r() * 2,
            1,
            L ? 0.5 : -0.5,
            0.1,
            j % 3 < 0 ? (j % 3) + 3 : j % 3,
          ]
        : null;
    }),
  );
}

// Street lamps. Gives back what glows, for light.js.
export function lamps(k) {
  const { inst, bark, rows } = k;
  const lamp = join([
      paint(at(can(0.05, 0.09, 6.4, 8), 0, 3.2, 0), '#4a4a52', 0.6),
      paint(
        pipe(
          [
            [0, 6.3, 0],
            [0.3, 6.9, 0],
            [1.4, 7.05, 0],
          ],
          0.04,
          6,
          8,
        ),
        '#4a4a52',
        0.6,
      ),
    ]),
    glowM = new T.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb050', emissiveIntensity: 0 }),
    set = [
      [
        inst(lamp, bark, 12),
        inst(at(ball(0.2, 10, 8), 1.4, 6.95, 0, 0, 0, 0, [1.3, 0.5, 0.8]), glowM, 12, false),
      ],
    ];
  rows.push(new Row(set, 28, 24, (s) => (share(5, P(s)) > 0.5 ? [6, -3.9, 1] : null)));
  return glowM;
}
