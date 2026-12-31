/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The impala: thin legs, thin neck, large ears, and gone.
import { clay } from '../sculpt.js';
import { HARD, FUR } from '../stuffs.js';
import { skeleton, walker, curve } from './walk.js';

const rust = '#b8713f',
  pale = '#ecd9b8',
  dark = '#2a1c18';
export const bones = skeleton({
  body: [0, 0.72, 0],
  neck: [0, 0.82, 0.34],
  mid: [0, 1.02, 0.48],
  head: [0, 1.24, 0.58],
  jaw: [0, 1.18, 0.64],
  ear: [0.04, 1.29, 0.55],
  tail: [0, 0.82, -0.44],
  front: [0.09, 0.66, 0.29],
  knee: [0.09, 0.36, 0.3],
  hind: [0.09, 0.68, -0.32],
  hock: [0.09, 0.36, -0.44],
});
export const eyes = [3, [0.052, 1.235, 0.68], [-0.052, 1.235, 0.68]];
export const { gait, pace, head, long } = { gait: 1.2, pace: 1.1, head: 1.2, long: 1.6 };

export function* model(cell = 0.042) {
  const m = clay(),
    a = { ink: rust, kind: FUR };
  m.egg([0, 0.74, 0.0], [0.155, 0.165, 0.42], { ...a, melt: 0.1 });
  m.egg([0, 0.66, 0.02], [0.12, 0.13, 0.33], { ...a, ink: pale, melt: 0.06 });
  m.egg([0, 0.75, 0.28], [0.135, 0.18, 0.17], { ...a, melt: 0.1 });
  m.egg([0, 0.76, -0.3], [0.14, 0.17, 0.19], { ...a, melt: 0.1 });
  m.pair(() => {
    m.limb([0.085, 0.64, 0.29], 0.06, [0.09, 0.38, 0.31], 0.028, { ...a, bone: [8, 10], melt: 0.06 });
    m.limb([0.09, 0.37, 0.31], 0.025, [0.09, 0.05, 0.31], 0.017, { ...a, bone: [9, 11], melt: 0.03 });
    m.limb([0.09, 0.66, -0.32], 0.09, [0.09, 0.4, -0.42], 0.03, { ...a, bone: [12, 14], melt: 0.07 });
    m.limb([0.09, 0.38, -0.44], 0.026, [0.09, 0.05, -0.4], 0.017, { ...a, bone: [13, 15], melt: 0.03 });
    m.egg([0.09, 0.37, -0.435], [0.033, 0.045, 0.036], { ...a, bone: [13, 15], melt: 0.03 });
    m.egg([0.09, 0.03, 0.32], [0.022, 0.03, 0.034], { ink: dark, kind: HARD, bone: [9, 11], melt: 0.02 });
    m.egg([0.09, 0.03, -0.39], [0.022, 0.03, 0.034], { ink: dark, kind: HARD, bone: [13, 15], melt: 0.02 });
  });
  m.limb([0, 0.82, 0.32], 0.1, [0, 1.02, 0.49], 0.062, { ...a, bone: 1, melt: 0.09 });
  m.limb([0, 1.02, 0.49], 0.062, [0, 1.22, 0.58], 0.05, { ...a, bone: 2, melt: 0.04 });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  m.egg([0, 1.24, 0.63], [0.056, 0.062, 0.085], { ...a, bone: 3, melt: 0.04 });
  m.limb([0, 1.22, 0.67], 0.048, [0, 1.12, 0.83], 0.028, { ...a, bone: 3, melt: 0.04 });
  m.egg([0, 1.11, 0.845], [0.022, 0.02, 0.022], { ink: dark, kind: HARD, bone: 3, melt: 0.01 });
  yield* m.skin(cell * 0.65, { shade: 0.6 });
  m.pair((side) => {
    m.egg([0.052, 1.235, 0.69], [0.011, 0.017, 0.02], { ink: '#120806', kind: HARD, bone: 3, melt: 0.01 });
    m.tube([[0.04, 1.28, 0.56], [0.1, 1.35, 0.54], [0.15, 1.41, 0.53], [0.17, 1.43, 0.53]], [0.018, 0.034, 0.024, 0.003], { ink: rust, kind: FUR, bone: side > 0 ? 5 : 6, round: 6, thin: 0.7 }); // prettier-ignore
    m.tube(curve([[0.028, 1.29, 0.62], [0.05, 1.42, 0.55], [0.13, 1.54, 0.42], [0.17, 1.66, 0.38], [0.13, 1.82, 0.42]], 11), [0.017, 0.017, 0.016, 0.015, 0.014, 0.013, 0.012, 0.01, 0.008, 0.005, 0.002], { ink: dark, kind: HARD, bone: 3, round: 6 }); // prettier-ignore
  });
  yield* m.skin(0.01);
  m.tube([[0, 0.84, -0.46], [0, 0.72, -0.5], [0, 0.6, -0.49]], [0.024, 0.03, 0.003], { ink: pale, kind: FUR, bone: 7, round: 5 }); // prettier-ignore
  return m.done();
}
export const pose = walker({ stride: 0.42, bend: [1.2, 0.75, 0.1], nod: 0.04 });
