/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The log. It lies in the water with its back out, and it has eyes. The water stands at y = 0.
import { clay } from '../sculpt.js';
import { SCALES, HARD } from '../stuffs.js';
import { sin } from '../paintbox.js';

const olive = '#5f5a3a',
  pale = '#b9a877';
export const bones = [
  [-1, 0, 0, 0], // body
  [0, 0, 0.05, 1.0], // head, with the upper jaw
  [1, 0, 0.02, 1.15], // lower jaw
  [0, 0, 0, -0.9], // tail, in two parts
  [3, 0, 0, -1.7],
];
export const eyes = [1, [0.1, 0.235, 1.3], [-0.1, 0.235, 1.3]];
export const { gait, pace, head, long } = { gait: 2, pace: 0.5, head: 0.2, long: 4 };

export function* model(cell = 0.07) {
  const m = clay(),
    a = { ink: olive, kind: SCALES };
  m.egg([0, -0.06, 0.1], [0.33, 0.21, 1.1], { ...a, melt: 0.12 });
  m.limb([0, -0.02, 0.8], 0.17, [0, 0.03, 1.15], 0.15, { ...a, bone: 1, melt: 0.1 });
  m.limb([0, -0.05, -0.8], 0.18, [0, -0.06, -1.8], 0.09, { ...a, bone: 3, melt: 0.1, wide: 0.8 });
  m.limb([0, -0.06, -1.8], 0.09, [0.05, -0.06, -2.7], 0.03, { ...a, bone: 4, melt: 0.06, wide: 0.6 });
  m.pair(() => m.limb([0.28, -0.08, 0.6], 0.09, [0.5, -0.25, 0.75], 0.06, { ...a, melt: 0.08 }));
  yield* m.skin(cell, { shade: 0.6 });
  m.egg([0, 0.07, 1.22], [0.16, 0.1, 0.2], { ...a, bone: 1, melt: 0.06 });
  m.limb([0, 0.075, 1.35], 0.1, [0, 0.055, 1.95], 0.072, { ...a, bone: 1, melt: 0.06 });
  m.egg([0, 0.085, 1.98], [0.075, 0.05, 0.06], { ...a, bone: 1, melt: 0.04 });
  m.pair(() => m.egg([0.092, 0.19, 1.27], [0.052, 0.062, 0.075], { ...a, bone: 1, melt: 0.04 }));
  yield* m.skin(cell * 0.6, { shade: 0.5 });
  m.limb([0, -0.035, 1.2], 0.1, [0, -0.02, 1.96], 0.058, { ink: pale, kind: SCALES, bone: 2, melt: 0.04 });
  yield* m.skin(cell * 0.7, { shade: 0.5 });
  m.pair(() => {
    m.egg([0.112, 0.205, 1.305], [0.026, 0.026, 0.03], { ink: '#d8b830', kind: HARD, bone: 1, melt: 0.004 });
    for (let i = 0; i < 9; i++) {
      const z = 1.38 + i * 0.066;
      m.tube([[0.088 - i * 0.003, 0.03, z], [0.09 - i * 0.003, -0.02, z], [0.088 - i * 0.003, -0.05, z]], [0.013, 0.01, 0.001], { ink: '#f3e6c4', kind: HARD, bone: 1, round: 5 }); // prettier-ignore
      m.tube([[0.074 - i * 0.003, 0.005, z + 0.03], [0.076 - i * 0.003, 0.05, z + 0.03], [0.074 - i * 0.003, 0.085, z + 0.03]], [0.012, 0.009, 0.001], { ink: '#f3e6c4', kind: HARD, bone: 2, round: 5 }); // prettier-ignore
    }
    // two rows of plates down the back, one on the tail
    for (let i = 0; i < 15; i++) {
      const z = 0.95 - i * 0.13;
      m.tube([[0.1, 0.09, z], [0.105, 0.2, z - 0.05], [0.1, 0.24, z - 0.12]], [0.055, 0.035, 0.003], { ...a, bone: z > -0.85 ? 0 : 3, round: 5, flat: 0.5 }); // prettier-ignore
    }
  });
  yield* m.skin(0.014);
  for (let i = 0; i < 13; i++) {
    const z = -1.0 - i * 0.13,
      k = 1 - i / 15;
    m.tube([[0, 0.02, z], [0, 0.1 + 0.1 * k, z - 0.05], [0, 0.12 + 0.12 * k, z - 0.13]], [0.05, 0.035, 0.003], { ...a, bone: z > -1.75 ? 3 : 4, round: 5, flat: 0.4 }); // prettier-ignore
  }
  return m.done();
}
export function pose(turns, { time = 0, open = 0, go = 0 }) {
  turns.fill(0);
  const sway = 0.1 * sin(time * 0.8) * (0.3 + go);
  turns[3] = -open * 0.5;
  turns[6] = open * 0.75;
  turns[10] = sway;
  turns[13] = sway * 1.6;
  return turns;
}
