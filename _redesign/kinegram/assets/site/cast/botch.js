/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch in plaster: what the sculptor made of him (figures/botch.js), and the hard pieces that go on top.
import * as T from '../kit/three.min.js';
import { V, at, box, can, paint, pipe } from '../kit/geo.js';
import { HEAD, MUG } from '../figures/botch.js';
import { TAU } from '../kit/shape.js';
import { PLASTER, dress, fixed, plate } from '../parts.js';
import { eyes } from './eyes.js';

const SHELL = '#ff6a24',
  DEEP = '#c23c10',
  PALE = '#ffd9a3',
  TIP = '#ffc21f',
  SCREEN = '#14131c',
  STEEL = '#8b8a86';
const FACE = HEAD[2] + 0.001;

/* { body, eyes }: painted pieces for one moment of the run, standing at 0, 0, 0 and running along x. `ph` is the same number the sculptor got. */
export function botch(figure, ph) {
  const on = (list) => fixed(list, figure.head);
  const look = eyes({ apart: 0.105, tall: 0.115, thick: 0.034, y: 0.005 });
  for (const g of Object.values(look)) g.translate(0, 0, FACE + 0.034);
  return {
    body: [
      dress(figure, [
        [SHELL, 0.5],
        [PALE, 0.6],
        [DEEP, 0.55],
      ]),
      ...on([
        paint(at(plate(0.6, 0.455, 0.11, 0.045), 0, 0, FACE - 0.024), '#ffa35e', 0.45),
        paint(at(plate(0.52, 0.375, 0.085, 0.045), 0, 0, FACE - 0.012), SCREEN, 0.16),
        ...[-1, 1].flatMap(ear),
        ...antenna(ph),
      ]),
      ...mug(ph),
    ],
    eyes: Object.fromEntries(Object.entries(look).map(([name, g]) => [name, on([g])[0]])),
  };
}

const ear = (s) => [
  paint(at(can(0.135, 0.145, 0.07, 28), s * (HEAD[0] + 0.02), -0.01, 0, 0, 0, (-s * TAU) / 4), DEEP, 0.5),
  paint(at(can(0.082, 0.088, 0.045, 24), s * (HEAD[0] + 0.065), -0.01, 0, 0, 0, (-s * TAU) / 4), PALE, 0.5),
];

// it is bent already, and it whips about
function antenna(ph) {
  const w = 0.06 * Math.sin(TAU * 2 * ph + 0.8),
    top = V(-0.24 + w, HEAD[1] + 0.31, -0.03);
  return [
    paint(
      pipe(
        [
          V(-0.13, HEAD[1] - 0.02, -0.02),
          V(-0.14, HEAD[1] + 0.13, -0.02),
          V(-0.2 + w * 0.6, HEAD[1] + 0.21, -0.03),
          top,
        ],
        0.021,
        8,
        14,
      ),
      STEEL,
      0.5,
    ),
    paint(
      at(box(0.115, 0.115, 0.115, 0.028, 3), top.x, top.y + 0.04, top.z, 0, 0.3, w * 3 + 0.2),
      TIP,
      0.35,
      0,
      0.18,
    ),
  ];
}

// the only thing that never moves. What it gives off does, but it keeps clear of his face
function mug(ph) {
  const [x, y, z] = MUG,
    curl = [];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9,
      wave = TAU * (t * 1.2 - ph);
    curl.push(
      V(x + 0.07 + 0.09 * t + 0.04 * t * Math.sin(wave), y + 0.13 + 0.25 * t, z + 0.04 * t * Math.cos(wave)),
    );
  }
  return [
    paint(at(can(0.118, 0.1, 0.2, 32), x, y, z), PLASTER, 0.35),
    paint(at(can(0.1, 0.1, 0.012, 28), x, y + 0.098, z), '#4a2513', 0.15),
    paint(at(new T.TorusGeometry(0.062, 0.02, 10, 24), x + 0.128, y - 0.005, z), PLASTER, 0.35),
    paint(
      pipe(curl, (t) => 0.024 * Math.sin(Math.PI * (0.1 + t * 0.86)), 8, 24),
      '#ffffff',
      0.8,
    ),
  ];
}
