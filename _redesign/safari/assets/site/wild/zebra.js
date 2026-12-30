/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The zebra. Round, neat, and never quite alone.
import { clay } from '../sculpt.js';
import { STRIPES, HARD, FUR } from '../stuffs.js';
import { skeleton, walker, curve } from './walk.js';

const white = '#efe4d2',
  black = '#241a1c';
export const bones = skeleton({
  body: [0, 1.0, 0],
  neck: [0, 1.15, 0.52],
  mid: [0, 1.38, 0.74],
  head: [0, 1.6, 0.92],
  jaw: [0, 1.5, 1.0],
  ear: [0.06, 1.7, 0.9],
  tail: [0, 1.18, -0.74],
  front: [0.16, 0.95, 0.44],
  knee: [0.16, 0.48, 0.45],
  hind: [0.16, 0.98, -0.52],
  hock: [0.16, 0.5, -0.66],
});
export const eyes = [3, [0.082, 1.6, 1.06], [-0.082, 1.6, 1.06]];
export const { gait, pace, head, long } = { gait: 1.7, pace: 1.35, head: 1.55, long: 2.3 };

export function* model(cell = 0.055) {
  const m = clay(),
    a = { ink: white, kind: STRIPES };
  m.egg([0, 0.97, 0.02], [0.3, 0.32, 0.62], { ...a, melt: 0.16 });
  m.egg([0, 1.02, 0.42], [0.25, 0.32, 0.28], { ...a, melt: 0.14 });
  m.egg([0, 1.05, -0.48], [0.28, 0.31, 0.32], { ...a, melt: 0.14 });
  m.pair(() => {
    m.limb([0.16, 0.88, 0.44], 0.115, [0.16, 0.5, 0.46], 0.056, { ...a, bone: [8, 10], melt: 0.1 });
    m.limb([0.16, 0.48, 0.46], 0.052, [0.16, 0.14, 0.46], 0.034, { ...a, bone: [9, 11], melt: 0.05 });
    m.limb([0.16, 0.92, -0.52], 0.17, [0.16, 0.54, -0.64], 0.062, { ...a, bone: [12, 14], melt: 0.1 });
    m.limb([0.16, 0.52, -0.67], 0.05, [0.16, 0.14, -0.62], 0.034, { ...a, bone: [13, 15], melt: 0.05 });
    m.limb([0.16, 0.11, 0.47], 0.04, [0.16, 0.03, 0.5], 0.056, {
      ink: black,
      kind: HARD,
      bone: [9, 11],
      melt: 0.02,
    });
    m.limb([0.16, 0.11, -0.61], 0.04, [0.16, 0.03, -0.58], 0.056, {
      ink: black,
      kind: HARD,
      bone: [13, 15],
      melt: 0.02,
    });
  });
  m.limb([0, 1.1, 0.5], 0.2, [0, 1.38, 0.76], 0.135, { ...a, bone: 1, melt: 0.14 });
  m.limb([0, 1.38, 0.76], 0.135, [0, 1.58, 0.92], 0.105, { ...a, bone: 2, melt: 0.07 });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  m.egg([0, 1.6, 1.0], [0.095, 0.115, 0.15], { ...a, bone: 3, melt: 0.06 });
  m.limb([0, 1.57, 1.06], 0.085, [0, 1.36, 1.34], 0.056, { ...a, bone: 3, melt: 0.06 });
  m.egg([0, 1.33, 1.37], [0.06, 0.055, 0.065], { ink: black, kind: FUR, bone: 3, melt: 0.03 });
  yield* m.skin(cell * 0.6, { shade: 0.6 });
  m.pair((side) => {
    m.egg([0.083, 1.6, 1.07], [0.016, 0.022, 0.026], { ink: '#120806', kind: HARD, bone: 3, melt: 0.01 });
    const e = { kind: FUR, bone: side > 0 ? 5 : 6, round: 6, thin: 0.45 };
    m.tube([[0.05, 1.66, 0.92], [0.082, 1.735, 0.905], [0.108, 1.79, 0.9]], [0.022, 0.042, 0.034], { ...e, ink: white }); // prettier-ignore
    m.tube([[0.106, 1.785, 0.9], [0.118, 1.815, 0.9], [0.124, 1.84, 0.9]], [0.035, 0.024, 0.004], { ...e, ink: black }); // prettier-ignore
    m.tube([[0.062, 1.69, 0.928], [0.084, 1.735, 0.924], [0.106, 1.782, 0.916]], [0.006, 0.02, 0.008], { ...e, ink: '#5a3d34' }); // prettier-ignore
  });
  yield* m.skin(0.014);
  const spine = curve([[0, 1.3, 0.42], [0, 1.5, 0.62], [0, 1.68, 0.8], [0, 1.76, 0.96]], 12); // prettier-ignore
  for (let i = 0; i < 11; i++) {
    const [p, q] = [spine[i], spine[i + 1]];
    m.tube([[0, p[1] - 0.05, p[2] + 0.03], [0, (p[1] + q[1]) / 2 + 0.05, (p[2] + q[2]) / 2 - 0.02], [0, q[1] + 0.09, q[2] - 0.03]], [0.034, 0.03, 0.004], { ink: i % 2 ? white : black, kind: FUR, bone: i < 5 ? 1 : 2, round: 5, thin: 0.5 }); // prettier-ignore
  }
  m.tube(curve([[0, 1.2, -0.74], [0, 1.0, -0.86], [0, 0.75, -0.86]], 5), [0.03, 0.024, 0.02, 0.018, 0.016], { ink: white, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  m.tube([[0, 0.8, -0.86], [0, 0.65, -0.87], [0, 0.42, -0.85]], [0.016, 0.042, 0.004], { ink: black, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  return m.done();
}
export const pose = walker({ stride: 0.38, bend: [1.15, 0.7, 0.05], nod: 0.06 });
