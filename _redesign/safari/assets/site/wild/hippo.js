/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hippo. By day there are ears, eyes, two nostrils, and a back that could be a stone. That is what a jeep may take it for.
// y = 0 is the water when he rests. His mouth is a third of him.
import { clay } from '../sculpt.js';
import { HIDE, HARD } from '../stuffs.js';
import { sin, max } from '../paintbox.js';

export const bones = [
  [-1, 0, 0, -1],
  [0, 0, -0.05, -0.3], // head
  [1, 0, -0.12, 0.08], // jaw
  [1, 0.21, 0.2, -0.1], // ears
  [1, -0.21, 0.2, -0.1],
];
export const eyes = [1, [0.19, 0.2, 0.12], [-0.19, 0.2, 0.12]];
export const { gait, pace, head, long } = { gait: 1, pace: 0, head: 0.2, long: 3.2 };

export function* model(cell = 0.055) {
  const m = clay(),
    skin = '#8a5c62',
    rose = '#a87070',
    inside = '#e88c8a',
    a = { ink: skin, kind: HIDE };
  m.egg([0, -0.3, -1.35], [0.74, 0.66, 1.05], { ...a, melt: 0.2 });
  m.egg([0, -0.34, -0.72], [0.56, 0.52, 0.5], { ...a, melt: 0.2 });
  yield* m.skin(cell * 1.6, { floor: -0.75, shade: 0.5 });
  const h = { ...a, bone: 1 };
  m.limb([0, -0.16, -0.5], 0.3, [0, -0.04, -0.12], 0.25, { ...h, melt: 0.14 });
  m.egg([0, 0.0, -0.06], [0.28, 0.21, 0.3], { ...h, melt: 0.1 });
  m.limb([0, 0.02, 0.1], 0.17, [0, 0.0, 0.58], 0.15, { ...h, melt: 0.14 });
  m.egg([0, 0.0, 0.68], [0.31, 0.13, 0.19], { ...h, melt: 0.1, ink: rose });
  m.pair(() => {
    m.egg([0.17, 0.13, 0.08], [0.075, 0.09, 0.1], { ...h, melt: 0.05 });
    m.egg([0.12, 0.1, 0.7], [0.065, 0.06, 0.08], { ...h, melt: 0.05, ink: rose });
    m.egg([0.22, 0.2, -0.12], [0.05, 0.075, 0.03], { ...h, bone: [3, 4], melt: 0.03, ink: rose });
  });
  yield* m.skin(cell, { shade: 0.5 });
  // the jaw, and all that is pink between the two
  const j = { ...a, bone: 2 };
  m.limb([0, -0.2, 0.0], 0.15, [0, -0.23, 0.55], 0.11, { ...j, melt: 0.14 });
  m.egg([0, -0.23, 0.62], [0.29, 0.085, 0.2], { ...j, melt: 0.1, ink: rose });
  yield* m.skin(cell, { shade: 0.4 });
  m.egg([0, -0.155, 0.4], [0.21, 0.035, 0.34], { ink: inside, kind: HARD, bone: 2, melt: 0.02 });
  m.egg([0, -0.115, 0.4], [0.22, 0.04, 0.36], { ink: '#c25f66', kind: HARD, bone: 1, melt: 0.02 });
  yield* m.skin(0.055, { shade: 0.6 });
  m.pair(() => {
    const ivory = { ink: '#f6e6c0', kind: HARD, round: 6 };
    m.tube([[0.2, -0.2, 0.7], [0.215, -0.06, 0.73], [0.19, 0.05, 0.7]], [0.034, 0.03, 0.004], { ...ivory, bone: 2 }); // prettier-ignore
    m.tube([[0.07, -0.19, 0.74], [0.075, -0.1, 0.8], [0.07, -0.05, 0.83]], [0.022, 0.018, 0.004], { ...ivory, bone: 2 }); // prettier-ignore
    m.tube(
      [
        [0.17, -0.06, 0.72],
        [0.175, -0.17, 0.74],
      ],
      [0.03, 0.006],
      { ...ivory, bone: 1 },
    );
    m.egg([0.212, 0.155, 0.13], [0.035, 0.036, 0.042], { ink: '#1a0c08', kind: HARD, bone: 1, melt: 0.006 });
    m.egg([0.12, 0.155, 0.735], [0.024, 0.016, 0.02], { ink: '#2a1214', bone: 1, melt: 0.006 });
  });
  yield* m.skin(0.026);
  return m.done();
}
// the ears go round like small propellers when the water is out of the way
export function pose(turns, { time = 0, seed = 0, shake = 0, open = 0 }) {
  turns.fill(0);
  const k = max(shake, max(0, sin(time * 0.7 + seed * 30)) ** 30);
  turns[0] = 0.02 * sin(time * 0.9 + seed * 7);
  turns[3] = -0.72 * open + 0.03 * sin(time * 0.8 + seed * 5);
  turns[6] = 0.95 * open;
  turns[11] = 0.7 * k * sin(time * 26);
  turns[14] = -0.7 * k * sin(time * 26 + 1);
  return turns;
}
