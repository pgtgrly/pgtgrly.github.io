/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's dog, painted as the animals are: a square trunk, a square head, a tail that is an antenna, and eight times four legs.
import { curve } from '../hand/sheet.js';
import { four, limb } from '../beasts/beast.js';
import { GALLOP, joints } from '../beasts/gait.js';

const TRUNK = [
  [-0.46, 0.52],
  [-0.485, 0.7],
  [-0.45, 0.86],
  [-0.2, 0.885],
  [0.1, 0.875],
  [0.36, 0.89],
  [0.42, 0.74],
  [0.4, 0.54],
  [0.2, 0.49],
  [-0.2, 0.5],
];
const HEAD = [
  [0.33, 0.95],
  [0.3, 1.2],
  [0.36, 1.33],
  [0.6, 1.345],
  [0.74, 1.31],
  [0.77, 1.2],
  [0.93, 1.17],
  [0.95, 1.03],
  [0.86, 0.96],
  [0.6, 0.93],
];
const NECK = [
  [0.22, 0.82],
  [0.32, 1.02],
  [0.48, 1.0],
  [0.44, 0.78],
];
const FORE = {
  from: [0.3, 0.64],
  far: -0.1,
  bones: [0.27, 0.23, 0.05],
  cut: 0.36,
  press: [0.15, 0.45, 0.9],
  where: [
    [0, 0, 0.085, 0.09],
    [0, 0.5, 0.07, 0.07],
    [0, 0.92, 0.06, 0.06],
    [1, 0.1, 0.052, 0.05],
    [1, 0.5, 0.046, 0.046],
    [1, 0.95, 0.045, 0.045],
    [2, 1, 0.045, 0.045],
  ],
};
const HIND = {
  from: [-0.32, 0.68],
  far: 0.1,
  bones: [0.22, 0.2, 0.2, 0.05],
  cut: 0.34,
  press: [0.1, 0.45, 0.85],
  where: [
    [0, 0, 0.1, 0.11],
    [0, 0.5, 0.09, 0.1],
    [0, 0.95, 0.07, 0.075],
    [1, 0.5, 0.055, 0.055],
    [1, 0.95, 0.05, 0.055],
    [2, 0.3, 0.046, 0.046],
    [2, 0.9, 0.045, 0.045],
    [3, 1, 0.045, 0.045],
  ],
};
// her shape, for paint that is blown past her: outlines around her feet
export const shape = () => {
  const legs = fetch.legs.map((l) => {
    const { pts } = joints(l.gait, 0.25 - l.when, l.from, l.bones, 1);
    const { front, back } = limb(pts, l.where);
    return [...front, ...back.reverse()];
  });
  const ears = [0.36, 0.56].map((a) => [
    [a, 1.28],
    [a - 0.08, 1.56],
    [a + 0.13, 1.3],
  ]);
  const tail = [
    [-0.44, 0.8],
    [-0.66, 1.3],
    [-0.68, 1.42],
    [-0.58, 1.42],
    [-0.58, 1.3],
    [-0.38, 0.85],
  ];
  return [curve(TRUNK, 8, true), curve(HEAD, 8, true), curve(NECK, 6, true), tail, ...ears, ...legs];
};
export const fetch = {
  box: [-0.98, -0.07, 2.02, 1.72],
  legs: four(GALLOP, FORE, HIND),
  swing: 0.86,
  foot: 'paw',
  stick: 1.25,
  trunk: curve(TRUNK, 4, true),
  bulge: [
    [0, 0.68, 0.5, 0.26, 1],
    [0.6, 1.14, 0.3, 0.24, 0.8],
  ],
  moving({ coal, red }, t) {
    const wag = Math.sin(t * Math.PI * 2) * 0.09;
    const pts = curve([
      [-0.45, 0.83],
      [-0.56, 0.98],
      [-0.6 - wag * 0.4, 1.14],
      [-0.62 - wag, 1.3],
    ]);
    coal.line(pts, 0.04, () => 0.95);
    red.blow(
      curve(
        [
          [-0.69 - wag, 1.36],
          [-0.62 - wag, 1.43],
          [-0.55 - wag, 1.36],
          [-0.62 - wag, 1.29],
        ],
        6,
        true,
      ),
      0.9,
      0.03,
      80,
    );
    coal.line(
      curve([
        [-0.69 - wag, 1.36],
        [-0.62 - wag, 1.43],
        [-0.55 - wag, 1.36],
        [-0.62 - wag, 1.29],
        [-0.69 - wag, 1.36],
      ]),
      0.02,
    );
  },
  body({ red, coal, pale }) {
    const [trunk, head, neck] = [curve(TRUNK, 8, true), curve(HEAD, 8, true), curve(NECK, 6, true)];
    red.fill(neck, 0.7, 0.012);
    red.blow(trunk, 0.72, 0.045, 700);
    red.blow(head, 0.72, 0.045, 500);
    red.fill(
      curve(
        [
          [-0.3, 0.56],
          [0, 0.55],
          [0.26, 0.56],
          [0.2, 0.46],
          [-0.2, 0.46],
        ],
        6,
        true,
      ),
      0.5,
      0.04,
      '#000',
    );
    // a plate on the side, held by four dots
    pale.line(
      curve([
        [-0.3, 0.8],
        [-0.02, 0.815],
        [0.2, 0.8],
        [0.22, 0.66],
        [0.1, 0.6],
        [-0.18, 0.605],
        [-0.3, 0.66],
        [-0.3, 0.8],
      ]),
      0.018,
      () => 0.8,
    );
    for (const [a, b] of [
      [-0.22, 0.74],
      [0.13, 0.74],
      [0.13, 0.66],
      [-0.22, 0.66],
    ])
      coal.dot(a, b, 0.014, 1);
    coal.x.globalAlpha = 1;
    coal.line([...trunk.slice(8, 48)], 0.036, (u) => 0.6 + 0.5 * Math.sin(u * 7) ** 2);
    coal.line([...trunk.slice(56, 78)], 0.024, (u) => Math.sin(u * 3.1) * 0.8);
    coal.line([...head.slice(4, 68), head[68]], 0.032, (u) => 0.65 + 0.4 * Math.sin(u * 8 + 1) ** 2);
    // the window he looks out of is scraped white, and two black eyes stand in it
    const pane = curve(
      [
        [0.46, 1.09],
        [0.45, 1.25],
        [0.57, 1.28],
        [0.71, 1.25],
        [0.72, 1.12],
        [0.6, 1.07],
      ],
      7,
      true,
    );
    red.clear(pane, 0, 0.004);
    pale.fill(pane, 1, 0.006);
    coal.line([...pane, pane[0]], 0.018, (u) => 0.5 + 0.3 * Math.sin(u * 11));
    for (const a of [0.55, 0.645])
      coal.fill(
        curve(
          [
            [a - 0.022, 1.175],
            [a, 1.215],
            [a + 0.022, 1.175],
            [a, 1.135],
          ],
          6,
          true,
        ),
        1,
        0.003,
      );
    coal.fill(
      curve(
        [
          [0.89, 1.16],
          [0.945, 1.15],
          [0.94, 1.09],
          [0.89, 1.1],
        ],
        5,
        true,
      ),
      1,
      0.004,
    ); // nose
    coal.line(
      curve([
        [0.93, 1.05],
        [0.84, 1.02],
        [0.76, 1.03],
      ]),
      0.018,
    );
    for (const [a, b] of [
      [0.34, 0.09],
      [0.62, 0],
    ]) {
      const ear = curve(
        [
          [a, 1.3],
          [a - 0.05 - b * 0.4, 1.46],
          [a - 0.01 - b, 1.58],
          [a + 0.09, 1.44],
          [a + 0.12, 1.31],
        ],
        6,
      );
      red.fill(ear, 0.7, 0.01);
      coal.fill(ear, 0.4, 0.012);
      coal.line(ear, 0.028, () => 0.9);
    }
    // the collar: a row of dots
    for (let i = 0; i < 6; i++) coal.dot(0.29 + i * 0.034, 0.915 - i * 0.012, 0.017, 1);
    coal.x.globalAlpha = 1;
  },
};
