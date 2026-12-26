/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the hall: oak pews, worn round at the ends, brass candlesticks, and a rack of small lights.
import * as T from '../kit/three.min.js';
import { at, box, can, turn } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { tone } from './stone.js';

const OAK = [0.62, 0.4, 0.24],
  IRON = [0.06, 0.055, 0.05],
  BRASS = [0.62, 0.42, 0.15],
  WAX = [0.85, 0.74, 0.52];

function pewEnd() {
  const s = new T.Shape();
  s.moveTo(-0.3, 0);
  s.lineTo(0.44, 0);
  s.lineTo(0.42, 0.55);
  s.quadraticCurveTo(0.4, 0.95, 0.4, 1.05);
  s.quadraticCurveTo(0.44, 1.3, 0.28, 1.3);
  s.quadraticCurveTo(0.16, 1.28, 0.2, 1.08);
  s.quadraticCurveTo(0.2, 0.72, -0.06, 0.66);
  s.quadraticCurveTo(-0.32, 0.62, -0.3, 0.4);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 6,
  });
  g.rotateY(-Math.PI / 2);
  return g;
}
function pew(x, z, l) {
  const planks = [
    at(box(l, 0.06, 0.42, 0.02), x, 0.46, z),
    at(box(l, 0.5, 0.045, 0.012), x, 0.76, z + 0.25, 0.13),
    at(box(l, 0.07, 0.1, 0.03), x, 1.03, z + 0.285),
    at(box(l, 0.05, 0.22, 0.015), x, 0.72, z + 0.42),
    at(box(l, 0.09, 0.05, 0.01), x, 0.12, z + 0.1),
  ];
  for (const q of [-1, 1]) planks.push(pewEnd().translate(x + (q * l) / 2 + 0.03, 0, z));
  return planks.map((g) => tone(g, OAK, 0.4, 3));
}
export const pews = (tall) =>
  [-1, 1].flatMap((side) =>
    (tall ? [4.9, 6.0, 7.1] : [5.2, 6.35, 7.5, 8.65]).flatMap((z) =>
      tall ? pew(side * 2.05, z, 1.5) : pew(side * 4.15, z, 3.5),
    ),
  );

const stick = (y) => [
  [0.24, 0],
  [0.25, 0.03],
  [0.12, 0.08],
  [0.05, 0.16],
  [0.035, 0.3],
  [0.06, 0.36],
  [0.035, 0.42],
  [0.028, y * 0.55],
  [0.055, y * 0.57],
  [0.028, y * 0.6],
  [0.028, y - 0.16],
  [0.06, y - 0.12],
  [0.03, y - 0.08],
  [0.12, y - 0.02],
  [0.13, y],
  [0.02, y],
];
/* hands back the shapes, and where every flame is: [x, y, z, how thick its candle is] */
export function candles(tall) {
  const shapes = [],
    flames = [],
    r = rng(12);
  const candle = (x, y, z, h, thick) => {
    shapes.push(
      tone(at(can(thick, thick * 1.05, h, 14), 0, -h / 2, 0), WAX, 0.5, 5).translate(x, y + h, z),
      tone(at(can(0.004, 0.004, 0.03, 5), x, y + h + 0.012, z), IRON, 0.8, 7),
    );
    flames.push([x, y + h + 0.03, z, thick]);
  };
  const [X, Z, up, thick] = tall ? [1.75, 2.3, 1.2, 0.035] : [5.1, 3.3, 1.5, 0.04];
  for (const [x, h] of tall
    ? [
        [-X, 0.42],
        [X, 0.36],
      ]
    : [
        [-X, 0.42],
        [X, 0.5],
      ]) {
    shapes.push(tone(at(turn(stick(up), 24), x, 0, Z), BRASS, 0.32, 4));
    candle(x, up, Z, h, thick);
  }
  if (tall) return { shapes, flames };
  const [x, z] = [7.6, 2.1];
  for (let j = 0; j < 3; j++) {
    shapes.push(tone(at(box(1.5, 0.025, 0.16, 0.005), x, 0.75 + j * 0.16, z - j * 0.17), IRON, 0.5, 4));
    for (let i = 0; i < 7; i++)
      if (r() > 0.15) candle(x - 0.6 + i * 0.2, 0.765 + j * 0.16, z - j * 0.17, 0.05 + r() * 0.06, 0.026);
  }
  for (const q of [-1, 1])
    shapes.push(tone(at(box(0.03, 1.1, 0.03), x + q * 0.7, 0.55, z - 0.17), IRON, 0.5, 4));
  return { shapes, flames };
}
