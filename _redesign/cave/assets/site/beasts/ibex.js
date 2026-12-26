/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An ibex: a small animal under two very large horns.
import { curve } from '../hand/sheet.js';
import { four } from './beast.js';
import { GALLOP } from './gait.js';

const TOP = [
  [-0.5, 0.78],
  [-0.46, 0.87],
  [-0.3, 0.92],
  [-0.05, 0.875],
  [0.15, 0.905],
  [0.28, 0.98],
  [0.38, 1.07],
  [0.47, 1.15],
  [0.54, 1.18],
];
// the head is drawn where a longer neck would have it, and comes down to where it belongs
const sit = (pts) => pts.map(([x, y]) => [x - 0.04, y - 0.12]);
const HEAD = sit([
  [0.58, 1.3],
  [0.66, 1.315],
  [0.76, 1.23],
  [0.86, 1.14],
  [0.88, 1.085],
  [0.835, 1.06],
  [0.74, 1.075],
  [0.67, 1.06],
]);
const LOW = [
  [0.63, 0.94],
  [0.59, 0.87],
  [0.56, 0.79],
  [0.53, 0.7],
  [0.47, 0.6],
  [0.34, 0.53],
  [0.1, 0.5],
  [-0.12, 0.52],
  [-0.26, 0.585],
  [-0.38, 0.6],
  [-0.49, 0.64],
  [-0.53, 0.71],
  [-0.5, 0.78],
];
const FORE = {
  from: [0.39, 0.68],
  far: -0.07,
  bones: [0.29, 0.21, 0.075],
  cut: 0.3,
  press: [0.1, 0.44, 0.84],
  where: [
    [0, 0, 0.09, 0.11],
    [0, 0.35, 0.08, 0.08],
    [0, 0.65, 0.05, 0.048],
    [0, 0.92, 0.034, 0.031],
    [1, 0.05, 0.036, 0.03],
    [1, 0.4, 0.019, 0.02],
    [1, 0.86, 0.02, 0.024],
    [2, 0, 0.024, 0.032],
    [2, 0.5, 0.017, 0.02],
    [2, 1, 0.023, 0.022],
  ],
};
const HIND = {
  from: [-0.34, 0.75],
  far: 0.07,
  bones: [0.24, 0.24, 0.235, 0.07],
  cut: 0.34,
  press: [0.05, 0.43, 0.86],
  where: [
    [0, 0, 0.12, 0.14],
    [0, 0.45, 0.12, 0.13],
    [0, 0.95, 0.08, 0.09],
    [1, 0.35, 0.05, 0.064],
    [1, 0.75, 0.03, 0.04],
    [1, 0.97, 0.028, 0.048],
    [2, 0.14, 0.026, 0.032],
    [2, 0.5, 0.019, 0.021],
    [2, 0.88, 0.021, 0.025],
    [3, 0, 0.025, 0.033],
    [3, 0.5, 0.017, 0.02],
    [3, 1, 0.023, 0.022],
  ],
};
export const ibex = {
  box: [-0.92, -0.06, 1.9, 1.74],
  legs: four(GALLOP, FORE, HIND),
  swing: 0.95,
  shoe: 0.8,
  stick: 0.85,
  trunk: [...TOP, ...HEAD.slice(1), ...LOW.slice(1, -1)],
  bulge: [
    [-0.3, 0.74, 0.26, 0.22, 0.8],
    [0.04, 0.7, 0.44, 0.24, 0.9],
    [0.36, 0.78, 0.24, 0.28, 0.85],
  ],
  moving({ coal }, t) {
    const up = 0.03 * Math.sin(t * Math.PI * 2);
    coal.hair(8, (u, r) => [-0.49, 0.82 - u * 0.03, 2.5 + r() * 0.3, 0.09 + up + r() * 0.02], 0.015, 0.9);
  },
  body({ red, coal, pale }) {
    const [top, head, low] = [curve(TOP), curve(HEAD), curve(LOW)];
    red.blow([...top, ...head, ...low], 0.58, 0.05, 1200);
    red.fill(
      curve(
        [
          [-0.44, 0.84],
          [-0.2, 0.89],
          [0.12, 0.87],
          [0.34, 1.0],
          [0.48, 1.1],
          [0.48, 0.8],
          [0.1, 0.72],
          [-0.3, 0.72],
        ],
        8,
        true,
      ),
      0.45,
      0.05,
    );
    red.fill(
      curve(
        [
          [-0.18, 0.57],
          [0.08, 0.57],
          [0.32, 0.6],
          [0.36, 0.52],
          [0.1, 0.45],
          [-0.18, 0.48],
        ],
        8,
        true,
      ),
      0.65,
      0.04,
      '#000',
    );
    // a dark stripe between the light belly and the red flank
    coal.line(
      curve([
        [-0.28, 0.62],
        [-0.05, 0.585],
        [0.2, 0.6],
        [0.4, 0.64],
      ]),
      0.03,
      (u) => 0.45 + 0.3 * Math.sin(u * 8),
      0.6,
    );
    coal.line(top, 0.028, (u) => 0.55 + 0.5 * Math.sin(u * 8 + 1) ** 2);
    coal.line(head.slice(8, 52), 0.02, (u) => 0.85 - 0.4 * Math.abs(u - 0.6));
    coal.line(low.slice(4, 40), 0.02, (u) => 0.7 - 0.8 * Math.abs(u - 0.4));
    coal.line(low.slice(54, 82), 0.018, (u) => Math.sin(u * Math.PI) * 0.6);
    coal.line(low.slice(100), 0.024, (u) => 0.3 + 0.5 * u);
    // the horns, with their knots
    for (const [dx, dy, m] of [
      [-0.055, -0.01, 0.6],
      [0, 0, 1],
    ]) {
      const h = curve(
        sit([
          [0.62 + dx, 1.3 + dy],
          [0.6 + dx, 1.48 + dy],
          [0.48 + dx, 1.64 + dy],
          [0.28 + dx, 1.7 + dy],
          [0.08 + dx, 1.62 + dy],
          [-0.03 + dx, 1.5 + dy],
        ]),
      );
      coal.line(h, 0.06, (u) => m * (1.1 - u * 0.95), 0.6);
      coal.line(
        h.map(([x, y], i) => [x + 0.028 * (1 - i / 50), y + 0.03 * (1 - i / 60)]),
        0.016,
        (u) => m * (1 - u * 0.6),
      );
      for (let i = 5; i < 38; i += 4) {
        const [p, q] = [h[i], h[i + 1]];
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const n = [(q[1] - p[1]) / d, -(q[0] - p[0]) / d];
        const l = 0.05 * (1 - i / 52);
        pale.line(
          [
            [p[0] - n[0] * l * 0.5, p[1] - n[1] * l * 0.5],
            [p[0] + n[0] * l, p[1] + n[1] * l],
          ],
          0.01,
          () => m,
        );
      }
    }
    coal.hair(16, (u, r) => [0.66 + u * 0.04, 0.955, -1.75 + r() * 0.25, 0.1 + r() * 0.04], 0.012, 0.85); // beard
    coal.line(
      curve(
        sit([
          [0.6, 1.24],
          [0.54, 1.22],
          [0.5, 1.16],
          [0.575, 1.18],
        ]),
      ),
      0.015,
    ); // ear
    coal.fill(
      curve(
        sit([
          [0.715, 1.215],
          [0.735, 1.228],
          [0.755, 1.21],
          [0.73, 1.2],
        ]),
        6,
        true,
      ),
      1,
      0.003,
    );
    pale.line(curve(TOP.slice(1, 7).map(([x, y]) => [x - 0.02, y + 0.034])), 0.016, (u) => 0.8 - 0.4 * u);
    pale.line(
      curve([
        [0.33, 0.9],
        [0.27, 0.78],
        [0.29, 0.64],
      ]),
      0.013,
      (u) => 0.7 - 0.3 * u,
    );
  },
};
