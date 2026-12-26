/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one that got out: a newt with a painted back, seen from above. It walks as newts do, one side long while the other is short.
import { blend, dye } from './dyes.js';
import { curve, Form } from './form.js';
import { smooth, TAU } from './sums.js';

const MANY = 14; // joints from its nose to the end of its tail
const LEGS = [
  [0.24, 1, 0],
  [0.24, -1, Math.PI],
  [0.47, 1, Math.PI],
  [0.47, -1, 0],
];

// lying along x, its nose at 0.5 and its tail at -0.5
export function runaway() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const line = curve([
    [0.5, 0, 0.02, 0.012],
    [0.485, 0, 0.022, 0.034],
    [0.44, 0, 0.03, 0.056],
    [0.38, 0, 0.034, 0.06],
    [0.33, 0, 0.03, 0.046],
    [0.27, 0, 0.034, 0.056],
    [0.15, 0, 0.042, 0.066],
    [0.03, 0, 0.036, 0.055],
    [-0.05, 0, 0.028, 0.042],
    [-0.2, 0, 0.022, 0.027],
    [-0.38, 0, 0.015, 0.014],
    [-0.5, 0, 0.01, 0.002],
  ]);
  f.chain('a', line, MANY, 'root');
  const span = [f.names.a0, MANY];
  f.tube({
    path: line,
    span,
    rings: 170,
    sides: 36,
    flat: 0.74,
    // a band of flame down the back, spots at the sides
    dye: (u, v) => {
      const top = Math.cos((u - 0.5) * TAU);
      const edge = 0.62 + 0.12 * Math.sin(v * 66) + 0.06 * Math.sin(v * 151);
      const spot = Math.sin(v * 118) * Math.sin(u * TAU * 6);
      return blend(
        blend('indigo', 'soot', 0.35 + 0.4 * smooth(0.5, 0.8, spot)),
        'orange',
        smooth(edge, edge + 0.1, top),
      );
    },
    kind: 3,
    gloss: 1,
    tone: 1.12,
  });
  for (const s of [-1, 1]) {
    f.ball({
      at: [0.45, s * 0.036, 0.062],
      r: 0.017,
      dye: dye.gamboge,
      gloss: 1,
      tone: 1.2,
      joint: f.names.a1,
    });
    f.ball({
      at: [0.454, s * 0.041, 0.073],
      r: 0.009,
      dye: '#2b211b',
      tone: 0.3,
      gloss: 1,
      joint: f.names.a1,
    });
  }
  LEGS.forEach(([t, s], i) => {
    const p = line(t);
    const back = t > 0.4 ? -1 : 1;
    const hip = f.joint(`leg${i}`, [p[0], p[1] + s * 0.035, p[2]], span[0] + Math.round(t * (MANY - 1)));
    const foot = [p[0] + back * 0.085, s * 0.165, 0.004];
    f.tube({
      path: [
        [p[0], p[1] + s * 0.03, p[2], 0.02],
        [p[0] + back * 0.02, s * 0.1, 0.03, 0.019],
        [p[0] + back * 0.045, s * 0.14, 0.016, 0.013],
        [...foot, 0.01],
      ],
      joint: hip,
      rings: 26,
      sides: 14,
      dye: dye.indigo,
      kind: 3,
    });
    for (let k = 0; k < 4; k++) {
      const a = s * (0.25 + (k / 3) * 1.5) * back + (back < 0 ? Math.PI : 0);
      f.tube({
        path: [
          [...foot, 0.008],
          [foot[0] + Math.cos(a) * 0.024, foot[1] + Math.sin(a) * 0.024, 0.004, 0.0055],
          [foot[0] + Math.cos(a) * 0.043, foot[1] + Math.sin(a) * 0.043, 0.002, 0.0065],
          [foot[0] + Math.cos(a) * 0.05, foot[1] + Math.sin(a) * 0.05, 0.002, 0.001],
        ],
        joint: hip,
        rings: 9,
        sides: 8,
        dye: dye.orange,
        tone: 1.1,
      });
    }
  });
  return {
    form: f,
    // t: how far it has walked, in steps. act: how much it bends with them
    pose: (t, m, act = 0) => {
      const go = 0.35 + 0.65 * act;
      for (let j = 1; j < MANY; j++)
        m(`a${j}`, 0, 0, go * (j < 7 ? 0.085 : 0.15) * Math.sin(t * TAU - j * 0.55 + (j < 7 ? 0 : 0.5)));
      LEGS.forEach(([, , late], i) => {
        const p = t * TAU + late;
        m(`leg${i}`, 0, 0, go * 0.5 * Math.sin(p) * LEGS[i][1], 1, [
          0,
          0,
          0.02 * Math.max(0, Math.cos(p)) * go,
        ]);
      });
    },
  };
}
