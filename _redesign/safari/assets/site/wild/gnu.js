/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wildebeest: put together from what the others left over, and there are a million of them.
import { clay } from '../sculpt.js';
import { HARD, FUR } from '../stuffs.js';
import { skeleton, walker, curve } from './walk.js';

const slate = '#5d4f52',
  dark = '#231a1e',
  horn = '#3b2f2b';
export const bones = skeleton({
  body: [0, 1.0, 0],
  neck: [0, 1.15, 0.52],
  mid: [0, 1.22, 0.74],
  head: [0, 1.24, 0.9],
  jaw: [0, 1.1, 1.0],
  ear: [0.1, 1.28, 0.9],
  tail: [0, 1.1, -0.78],
  front: [0.15, 0.95, 0.44],
  knee: [0.15, 0.5, 0.45],
  hind: [0.14, 0.92, -0.56],
  hock: [0.14, 0.46, -0.7],
});
export const eyes = [3, [0.098, 1.22, 1.03], [-0.098, 1.22, 1.03]];
export const { gait, pace, head, long } = { gait: 1.8, pace: 1.4, head: 1.2, long: 2.3 };

export function* model(cell = 0.06) {
  const m = clay(),
    a = { ink: slate, kind: FUR };
  m.egg([0, 0.98, 0.0], [0.26, 0.3, 0.64], { ...a, melt: 0.16, lean: 0.12 });
  m.egg([0, 1.1, 0.42], [0.24, 0.36, 0.3], { ...a, melt: 0.14 });
  m.egg([0, 0.96, -0.5], [0.23, 0.25, 0.3], { ...a, melt: 0.14 });
  m.pair(() => {
    m.limb([0.15, 0.88, 0.44], 0.105, [0.15, 0.5, 0.46], 0.05, { ...a, bone: [8, 10], melt: 0.1 });
    m.limb([0.15, 0.48, 0.46], 0.046, [0.15, 0.12, 0.46], 0.03, {
      ...a,
      ink: '#7a6450',
      bone: [9, 11],
      melt: 0.05,
    });
    m.limb([0.14, 0.88, -0.55], 0.14, [0.14, 0.5, -0.68], 0.054, { ...a, bone: [12, 14], melt: 0.1 });
    m.limb([0.14, 0.48, -0.7], 0.044, [0.14, 0.12, -0.65], 0.03, {
      ...a,
      ink: '#7a6450',
      bone: [13, 15],
      melt: 0.05,
    });
    m.limb([0.15, 0.1, 0.47], 0.035, [0.15, 0.03, 0.5], 0.05, {
      ink: dark,
      kind: HARD,
      bone: [9, 11],
      melt: 0.02,
    });
    m.limb([0.14, 0.1, -0.64], 0.035, [0.14, 0.03, -0.61], 0.05, {
      ink: dark,
      kind: HARD,
      bone: [13, 15],
      melt: 0.02,
    });
  });
  m.limb([0, 1.18, 0.5], 0.2, [0, 1.22, 0.8], 0.13, { ...a, bone: 1, melt: 0.14 });
  m.egg([0, 1.2, 0.95], [0.105, 0.13, 0.15], { ...a, bone: 3, melt: 0.08 });
  m.limb([0, 1.14, 1.0], 0.1, [0, 0.84, 1.18], 0.07, { ...a, ink: dark, bone: 3, melt: 0.07 });
  m.egg([0, 0.81, 1.2], [0.08, 0.055, 0.075], { ...a, ink: dark, bone: 3, melt: 0.04 });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  m.pair((side) => {
    m.egg([0.1, 1.22, 1.04], [0.016, 0.02, 0.024], { ink: '#120806', kind: HARD, bone: 3, melt: 0.01 });
    m.tube(curve([[0.02, 1.34, 0.94], [0.16, 1.33, 0.95], [0.3, 1.3, 0.98], [0.36, 1.42, 0.98], [0.29, 1.54, 0.96]], 11), [0.055, 0.05, 0.045, 0.042, 0.038, 0.034, 0.03, 0.024, 0.018, 0.012, 0.003], { ink: horn, kind: HARD, bone: 3, round: 7 }); // prettier-ignore
    m.tube([[0.08, 1.27, 0.9], [0.2, 1.24, 0.86], [0.27, 1.21, 0.85]], [0.022, 0.034, 0.004], { ink: slate, kind: FUR, bone: side > 0 ? 5 : 6, round: 5 }); // prettier-ignore
  });
  yield* m.skin(0.014);
  for (let i = 0; i < 9; i++) {
    const z = 0.34 + i * 0.06,
      y = 1.42 - i * 0.012;
    m.tube([[0, y - 0.08, z], [0.02, y + 0.03, z - 0.05], [0.05 * (i % 2 ? 1 : -1), y - 0.02, z - 0.14]], [0.03, 0.028, 0.003], { ink: dark, kind: FUR, bone: i < 3 ? 0 : 1, round: 5 }); // prettier-ignore
    m.tube([[0, 1.0 - i * 0.004, z + 0.1], [0, 0.86, z + 0.13], [0, 0.72 + 0.03 * (i % 3), z + 0.12]], [0.03, 0.026, 0.003], { ink: '#8a765f', kind: FUR, bone: i < 3 ? 0 : 1, round: 5 }); // prettier-ignore
  }
  m.tube(curve([[0, 1.1, -0.78], [0, 0.95, -0.9], [0, 0.6, -0.92], [0, 0.3, -0.9]], 7), [0.024, 0.02, 0.03, 0.04, 0.036, 0.024, 0.003], { ink: dark, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  return m.done();
}
export const pose = walker({ stride: 0.4, bend: [0.75, 0.3, 0.15], nod: 0.09 });
