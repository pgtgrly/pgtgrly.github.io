/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A big cat on the prowl, drawn with the burnt stick alone: a few lines, a little soot in the shoulder.
import { curve } from '../hand/sheet.js';
import { four } from './beast.js';
import { PROWL } from './gait.js';

const TOP = [
  [-0.58, 0.66],
  [-0.5, 0.75],
  [-0.32, 0.785],
  [-0.1, 0.72],
  [0.12, 0.725],
  [0.28, 0.82],
  [0.42, 0.78],
  [0.56, 0.77],
  [0.66, 0.815],
];
const HEAD = [
  [0.66, 0.815],
  [0.74, 0.83],
  [0.83, 0.77],
  [0.92, 0.675],
  [0.935, 0.62],
  [0.89, 0.575],
  [0.8, 0.575],
  [0.72, 0.6],
];
const LOW = [
  [0.72, 0.6],
  [0.6, 0.54],
  [0.5, 0.45],
  [0.34, 0.385],
  [0.1, 0.385],
  [-0.12, 0.42],
  [-0.28, 0.47],
  [-0.42, 0.49],
  [-0.55, 0.53],
  [-0.61, 0.6],
  [-0.58, 0.66],
];
const FORE = {
  from: [0.36, 0.6],
  far: -0.1,
  bones: [0.25, 0.2, 0.05],
  cut: 0.32,
  press: [0.12, 0.45, 0.95],
  where: [
    [0, 0, 0.11, 0.12],
    [0, 0.4, 0.085, 0.085],
    [0, 0.75, 0.055, 0.052],
    [1, 0, 0.05, 0.045],
    [1, 0.4, 0.042, 0.04],
    [1, 0.9, 0.036, 0.036],
    [2, 0.5, 0.036, 0.034],
    [2, 1, 0.036, 0.03],
  ],
};
const HIND = {
  from: [-0.4, 0.66],
  far: 0.1,
  bones: [0.23, 0.22, 0.17, 0.05],
  cut: 0.36,
  press: [0.05, 0.5, 0.95],
  where: [
    [0, 0, 0.11, 0.13],
    [0, 0.45, 0.12, 0.12],
    [0, 0.95, 0.085, 0.09],
    [1, 0.35, 0.058, 0.066],
    [1, 0.8, 0.036, 0.042],
    [1, 0.98, 0.034, 0.05],
    [2, 0.3, 0.034, 0.036],
    [2, 0.9, 0.034, 0.034],
    [3, 0.5, 0.034, 0.032],
    [3, 1, 0.036, 0.03],
  ],
};
export const cat = {
  box: [-1.3, -0.06, 2.4, 1.06],
  legs: four(PROWL, FORE, HIND),
  foot: 'paw',
  stick: 1.15,
  wash: 0.34, // the legs are hardly coloured in
  trunk: [...TOP, ...HEAD.slice(1), ...LOW.slice(1, -1)],
  bulge: [
    [-0.38, 0.62, 0.26, 0.2, 0.8],
    [0, 0.56, 0.44, 0.2, 0.8],
    [0.34, 0.62, 0.26, 0.24, 0.9],
  ],
  moving({ coal }, t) {
    const w = Math.sin(t * Math.PI * 2) * 0.05;
    coal.line(
      curve([
        [-0.57, 0.7],
        [-0.72, 0.62],
        [-0.86, 0.45 + w * 0.4],
        [-1.02, 0.4 + w],
        [-1.14, 0.5 + w * 1.6],
      ]),
      0.032,
      (u) => 0.7 + 0.4 * u,
    );
  },
  body({ red, coal, pale }) {
    const [top, head, low] = [curve(TOP), curve(HEAD), curve(LOW)];
    red.fill([...top, ...head, ...low], 0.22, 0.03);
    // soot rubbed in with the ball of the thumb, along the muscles
    for (const [x, y, w, h] of [
      [0.33, 0.62, 0.1, 0.12],
      [0.24, 0.5, 0.07, 0.06],
      [-0.4, 0.63, 0.12, 0.1],
      [-0.33, 0.52, 0.08, 0.06],
      [0.52, 0.64, 0.07, 0.07],
    ])
      coal.fill(
        curve(
          [
            [x - w, y - h * 0.4],
            [x - w * 0.3, y + h],
            [x + w, y + h * 0.5],
            [x + w * 0.4, y - h],
          ],
          6,
          true,
        ),
        0.3,
        0.035,
      );
    coal.hair(
      70,
      (u, r) => [-0.52 + r() * 1.1, 0.5 + r() * 0.22, -1.2 + r() * 0.5, 0.03 + r() * 0.03],
      0.008,
      0.35,
    );
    coal.line(top, 0.034, (u) => 0.6 + 0.5 * Math.sin(u * 8.5) ** 2);
    coal.line(head.slice(10, 66), 0.026, (u) => 0.9 - 0.4 * Math.abs(u - 0.6));
    coal.line(low.slice(2, 34), 0.024, (u) => 0.8 - 0.6 * u);
    coal.line(low.slice(38, 72), 0.022, (u) => Math.sin(u * Math.PI) * 0.8);
    coal.line(low.slice(84), 0.03, (u) => 0.4 + 0.5 * u);
    coal.line(
      curve([
        [0.66, 0.81],
        [0.655, 0.87],
        [0.7, 0.885],
        [0.735, 0.83],
      ]),
      0.018,
    ); // ears
    coal.line(
      curve([
        [0.61, 0.8],
        [0.6, 0.85],
        [0.635, 0.865],
      ]),
      0.014,
    );
    coal.fill(
      curve(
        [
          [0.8, 0.73],
          [0.825, 0.742],
          [0.845, 0.722],
          [0.82, 0.712],
        ],
        6,
        true,
      ),
      1,
      0.003,
    );
    coal.line(
      curve([
        [0.845, 0.715],
        [0.86, 0.665],
        [0.89, 0.64],
      ]),
      0.012,
    ); // the tear line
    coal.fill(
      curve(
        [
          [0.905, 0.665],
          [0.935, 0.65],
          [0.925, 0.625],
        ],
        5,
        true,
      ),
      0.9,
      0.004,
    );
    coal.line(
      curve([
        [0.925, 0.612],
        [0.87, 0.605],
        [0.83, 0.615],
      ]),
      0.012,
    );
    coal.x.fillStyle = '#fff';
    for (let i = 0; i < 9; i++)
      coal.dot(0.865 + (i % 3) * 0.014, 0.628 + Math.floor(i / 3) * 0.013, 0.004, 0.9); // whisker spots
    pale.line(
      curve([
        [0.46, 0.74],
        [0.42, 0.62],
        [0.44, 0.5],
      ]),
      0.014,
      (u) => 0.8 - 0.4 * u,
    );
    pale.line(
      curve([
        [-0.22, 0.7],
        [-0.18, 0.6],
        [-0.24, 0.5],
      ]),
      0.013,
      (u) => 0.8 - 0.4 * u,
    );
  },
};
