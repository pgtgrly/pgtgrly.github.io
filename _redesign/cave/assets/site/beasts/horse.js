/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A horse at a gallop, red earth and burnt stick. One unit is about the length of its trunk.
import { curve } from '../hand/sheet.js';
import { four } from './beast.js';
import { GALLOP } from './gait.js';

const TOP = [
  [-0.5, 0.86],
  [-0.42, 0.955],
  [-0.28, 0.985],
  [-0.08, 0.925],
  [0.08, 0.925],
  [0.22, 0.99],
  [0.34, 1.05],
  [0.47, 1.155],
  [0.6, 1.24],
];
const HEAD = [
  [0.6, 1.24],
  [0.69, 1.235],
  [0.82, 1.1],
  [0.95, 0.95],
  [1.02, 0.865],
  [1.015, 0.8],
  [0.955, 0.782],
  [0.885, 0.825],
  [0.78, 0.9],
  [0.7, 0.9],
];
const LOW = [
  [0.7, 0.9],
  [0.64, 0.83],
  [0.59, 0.75],
  [0.56, 0.665],
  [0.5, 0.58],
  [0.38, 0.5],
  [0.15, 0.445],
  [-0.08, 0.455],
  [-0.25, 0.525],
  [-0.38, 0.56],
  [-0.5, 0.63],
  [-0.545, 0.74],
  [-0.5, 0.86],
];
const FORE = {
  from: [0.4, 0.66],
  far: -0.08,
  bones: [0.31, 0.2, 0.085],
  cut: 0.27,
  press: [0.1, 0.42, 0.8],
  where: [
    [0, 0, 0.1, 0.13],
    [0, 0.35, 0.1, 0.1],
    [0, 0.62, 0.066, 0.062],
    [0, 0.88, 0.04, 0.037],
    [1, 0, 0.046, 0.036],
    [1, 0.16, 0.034, 0.032],
    [1, 0.5, 0.022, 0.024],
    [1, 0.86, 0.023, 0.028],
    [2, 0, 0.028, 0.039],
    [2, 0.5, 0.019, 0.023],
    [2, 1, 0.025, 0.024],
  ],
};
const HIND = {
  from: [-0.35, 0.8],
  far: 0.07,
  bones: [0.26, 0.25, 0.235, 0.08],
  cut: 0.34,
  press: [0.05, 0.42, 0.86],
  where: [
    [0, 0, 0.14, 0.17],
    [0, 0.45, 0.15, 0.15],
    [0, 0.95, 0.1, 0.115],
    [1, 0.3, 0.066, 0.085],
    [1, 0.72, 0.037, 0.05],
    [1, 0.97, 0.034, 0.055],
    [2, 0.12, 0.034, 0.04],
    [2, 0.5, 0.023, 0.026],
    [2, 0.88, 0.025, 0.03],
    [3, 0, 0.03, 0.041],
    [3, 0.5, 0.02, 0.024],
    [3, 1, 0.026, 0.026],
  ],
};
export const horse = {
  box: [-1.06, -0.06, 2.26, 1.56],
  legs: four(GALLOP, FORE, HIND),
  trunk: [...TOP, ...HEAD.slice(1), ...LOW.slice(1, -1)],
  // the painter saw these in the rock before there was a horse: x, y, width, height, how far they stand out
  bulge: [
    [-0.32, 0.76, 0.3, 0.26, 0.9],
    [0.02, 0.68, 0.5, 0.25, 1],
    [0.36, 0.76, 0.27, 0.3, 0.95],
    [0.56, 1.02, 0.2, 0.2, 0.5],
  ],
  moving({ red, coal }, t) {
    const wag = Math.sin(t * Math.PI * 2);
    for (let i = 0; i < 11; i++) {
      const d = i * 0.011;
      const { r } = coal;
      const pts = curve([
        [-0.5, 0.885 - d * 0.4],
        [-0.62 - d * 0.4, 0.93 + wag * 0.03 - d],
        [-0.79, 0.88 + wag * 0.06 - d * 1.6],
        [-0.98 + r() * 0.12, 0.76 + wag * 0.1 - d * 2.4 - r() * 0.07],
      ]);
      if (i % 3 === 0) red.line(pts, 0.03, (u) => 1 - u * 0.8, 0.5);
      coal.line(pts, 0.017, (u) => 0.95 - u * 0.75 - (r() < 0.02 ? 0.5 : 0), 0.8);
    }
  },
  body({ red, coal, pale }) {
    const [top, head, low] = [curve(TOP), curve(HEAD), curve(LOW)];
    red.blow([...top, ...head, ...low], 0.62, 0.055, 1500);
    // more of it along the back and on the neck, hardly any under the belly
    red.fill(
      curve(
        [
          [-0.46, 0.9],
          [-0.2, 0.95],
          [0.1, 0.9],
          [0.34, 0.98],
          [0.56, 1.14],
          [0.6, 0.92],
          [0.5, 0.72],
          [0.2, 0.7],
          [-0.2, 0.72],
          [-0.48, 0.72],
        ],
        8,
        true,
      ),
      0.5,
      0.05,
    );
    red.fill(
      curve(
        [
          [-0.16, 0.54],
          [0.08, 0.545],
          [0.34, 0.57],
          [0.4, 0.47],
          [0.1, 0.4],
          [-0.16, 0.44],
        ],
        8,
        true,
      ),
      0.62,
      0.045,
      '#000',
    );
    // the back is one long stroke, pressed hard at the withers and the croup; the belly is only begun
    coal.line(top.slice(0, 58), 0.034, (u) => 0.55 + 0.6 * Math.sin(u * 9) ** 2);
    coal.line(
      low.slice(4, 50),
      0.024,
      (u) => 0.9 - 1.1 * Math.abs(u - 0.45) - (Math.abs(u - 0.62) < 0.05 ? 0.6 : 0),
    );
    coal.line(
      low.slice(58, 86),
      0.02,
      (u) => Math.sin(u * Math.PI) * 0.75 - (Math.abs(u - 0.4) < 0.08 ? 0.5 : 0),
    );
    coal.line(low.slice(108), 0.03, (u) => 0.35 + 0.6 * u);
    coal.line(head.slice(4, 62), 0.024, (u) => 0.85 - 0.5 * Math.abs(u - 0.6));
    coal.line(head.slice(66), 0.02, (u) => 0.7 - 0.35 * u);
    coal.blow(
      curve(
        [
          [0.925, 0.965],
          [0.995, 0.89],
          [1.02, 0.83],
          [0.985, 0.785],
          [0.93, 0.8],
          [0.88, 0.86],
        ],
        8,
        true,
      ),
      0.62,
      0.03,
      160,
    );
    coal.fill(
      [
        [0.6, 1.225],
        [0.6, 1.345],
        [0.68, 1.24],
      ],
      0.7,
      0.005,
    );
    coal.line(
      curve([
        [0.595, 1.225],
        [0.59, 1.32],
        [0.612, 1.355],
        [0.68, 1.235],
      ]),
      0.016,
    );
    coal.fill(
      curve(
        [
          [0.755, 1.085],
          [0.785, 1.105],
          [0.81, 1.078],
          [0.775, 1.066],
        ],
        6,
        true,
      ),
      1,
      0.003,
    );
    coal.line(
      curve([
        [0.68, 1.17],
        [0.69, 1.06],
        [0.74, 0.96],
        [0.81, 0.915],
      ]),
      0.013,
      (u) => 0.75 - u * 0.4,
    );
    // the mane stands up, the coat hangs in short strokes
    coal.hair(
      64,
      (u, r) => {
        const p = top[Math.round((0.56 + 0.43 * u) * (top.length - 1))];
        return [p[0], p[1] - 0.012, 2.35 + r() * 0.4, 0.075 + 0.055 * Math.sin(u * 2.8) + r() * 0.03];
      },
      0.017,
      0.8,
    );
    coal.hair(
      34,
      (u, r) => [-0.46 + r() * 0.95, 0.6 + r() * 0.24, -1.9 + r() * 0.3, 0.05 + r() * 0.03],
      0.009,
      0.3,
    );
    // scraped down to the bright rock: over the back, round the shoulder, round the haunch
    pale.line(
      curve(TOP.map(([x, y], i) => [x - (i > 6 ? 0.03 : 0), y + 0.034])),
      0.02,
      (u) => 0.9 - (u > 0.55 ? 0.7 : 0),
    );
    pale.line(
      curve([
        [0.33, 0.93],
        [0.26, 0.8],
        [0.27, 0.66],
        [0.34, 0.55],
      ]),
      0.014,
      (u) => 0.8 - 0.3 * u,
    );
    pale.line(
      curve([
        [-0.22, 0.88],
        [-0.17, 0.74],
        [-0.22, 0.6],
      ]),
      0.013,
      (u) => 0.8 - 0.5 * u,
    );
  },
};
