/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// As much of a hippo as anybody sees by day: ears, eyes, two nostrils, and a back that could be a stone. y = 0 is the water.
import { clay } from '../sculpt.js';
import { HIDE, HARD } from '../stuffs.js';
import { sin, max } from '../paintbox.js';

export const bones = [
  [-1, 0, 0, 0],
  [0, 0.21, 0.2, -0.1],
  [0, -0.21, 0.2, -0.1],
];
export const eyes = [0, [0.19, 0.2, 0.12], [-0.19, 0.2, 0.12]];
export const { gait, pace, head, long } = { gait: 1, pace: 0, head: 0.2, long: 2 };

export function* model(cell = 0.055) {
  const m = clay(),
    a = { ink: '#8a5c62', kind: HIDE };
  m.egg([0, -0.06, -0.08], [0.3, 0.22, 0.32], { ...a, melt: 0.1 });
  m.limb([0, -0.02, 0.1], 0.17, [0, -0.1, 0.6], 0.2, { ...a, melt: 0.14 });
  m.egg([0, -0.1, 0.66], [0.3, 0.17, 0.2], { ...a, melt: 0.1, ink: '#a06c6c' });
  m.egg([0, -0.16, -1.35], [0.55, 0.26, 0.75], { ...a, melt: 0.1 });
  m.pair(() => {
    m.egg([0.17, 0.13, 0.08], [0.075, 0.09, 0.1], { ...a, melt: 0.05 });
    m.egg([0.12, 0.07, 0.7], [0.065, 0.06, 0.08], { ...a, melt: 0.05, ink: '#a06c6c' });
    m.egg([0.22, 0.2, -0.12], [0.05, 0.075, 0.03], { ...a, bone: [1, 2], melt: 0.03, ink: '#a06c6c' });
  });
  yield* m.skin(cell, { floor: -0.3, shade: 0.5 });
  m.pair(() => {
    m.egg([0.212, 0.155, 0.13], [0.035, 0.036, 0.042], { ink: '#1a0c08', kind: HARD, melt: 0.006 });
    m.egg([0.12, 0.125, 0.735], [0.024, 0.016, 0.02], { ink: '#2a1214', melt: 0.006 });
  });
  yield* m.skin(0.018);
  return m.done();
}
// the ears go round like small propellers when the water is out of the way
export function pose(turns, { time = 0, seed = 0, shake = 0 }) {
  turns.fill(0);
  const k = max(shake, max(0, sin(time * 0.7 + seed * 30)) ** 30);
  turns[5] = 0.7 * k * sin(time * 26);
  turns[8] = -0.7 * k * sin(time * 26 + 1);
  turns[0] = 0.03 * sin(time * 0.9 + seed * 7);
  return turns;
}
