/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The giraffe, five metres of her. To drink she has to put her front legs far apart, and then she still has to bow.
import { clay } from '../sculpt.js';
import { PATCHES, HARD, FUR } from '../stuffs.js';
import { skeleton, walker, curve } from './walk.js';

const cream = '#ecc88f',
  pale = '#f3dcb0',
  dark = '#3a2018',
  brown = '#6e3a1e';
export const bones = skeleton({
  body: [0, 2.6, 0],
  neck: [0, 2.85, 0.72],
  mid: [0, 3.65, 1.12],
  head: [0, 4.62, 1.5],
  jaw: [0, 4.5, 1.62],
  ear: [0.14, 4.68, 1.44],
  tail: [0, 2.62, -1.08],
  front: [0.26, 2.3, 0.62],
  knee: [0.27, 1.22, 0.64],
  hind: [0.25, 2.25, -0.78],
  hock: [0.25, 1.2, -0.95],
});
export const eyes = [3, [0.135, 4.66, 1.66], [-0.135, 4.66, 1.66]];
export const { gait, pace, head, long } = { gait: 3.6, pace: 1.7, head: 4.6, long: 5.2 };

export function* model(cell = 0.09) {
  const m = clay(),
    a = { ink: cream, kind: PATCHES };
  // high in front, falling off to the tail
  m.egg([0, 2.52, 0.32], [0.42, 0.58, 0.72], { ...a, melt: 0.3, lean: 0.12 });
  m.egg([0, 2.38, -0.42], [0.42, 0.5, 0.78], { ...a, melt: 0.3, lean: -0.2 });
  m.egg([0, 2.86, 0.5], [0.24, 0.36, 0.4], { ...a, melt: 0.3 });
  m.pair(() => {
    m.egg([0.24, 2.45, 0.62], [0.2, 0.52, 0.34], { ...a, melt: 0.2 });
    m.egg([0.24, 2.3, -0.8], [0.2, 0.48, 0.36], { ...a, melt: 0.2, lean: -0.2 });
    m.limb([0.26, 2.15, 0.62], 0.17, [0.27, 1.24, 0.66], 0.095, { ...a, bone: [8, 10], melt: 0.16 });
    m.egg([0.27, 1.2, 0.67], [0.095, 0.14, 0.1], { ...a, bone: [9, 11], melt: 0.08 });
    m.limb([0.27, 1.2, 0.64], 0.082, [0.27, 0.3, 0.64], 0.06, { ink: pale, kind: PATCHES, bone: [9, 11], melt: 0.08 });
    m.limb([0.25, 2.1, -0.82], 0.2, [0.25, 1.28, -0.98], 0.092, { ...a, bone: [12, 14], melt: 0.16 });
    m.limb([0.25, 1.24, -1.0], 0.088, [0.25, 0.3, -0.92], 0.06, { ink: pale, kind: PATCHES, bone: [13, 15], melt: 0.08 });
    for (const [z, b] of [[0.64, [9, 11]], [-0.92, [13, 15]]]) {
      m.egg([z > 0 ? 0.27 : 0.25, 0.28, z], [0.075, 0.08, 0.08], { ink: pale, kind: PATCHES, bone: b, melt: 0.06 });
      m.limb([z > 0 ? 0.27 : 0.25, 0.16, z + 0.02], 0.075, [z > 0 ? 0.27 : 0.25, 0.05, z + 0.06], 0.1, { ink: dark, kind: HARD, bone: b, melt: 0.04 });
    }
  }); // prettier-ignore
  m.limb([0, 2.75, 0.62], 0.36, [0, 3.2, 0.96], 0.25, { ...a, bone: 1, melt: 0.26 });
  m.limb([0, 3.2, 0.96], 0.25, [0, 3.7, 1.16], 0.19, { ...a, bone: 1, melt: 0.14 });
  m.limb([0, 3.65, 1.14], 0.19, [0, 4.55, 1.47], 0.14, { ...a, bone: 2, melt: 0.1 });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  // the head hangs forward from the top of the neck
  m.limb([0, 4.5, 1.44], 0.13, [0, 4.66, 1.56], 0.125, { ...a, ink: brown, bone: 3, melt: 0.1 });
  m.egg([0, 4.66, 1.6], [0.125, 0.12, 0.17], { ink: brown, kind: FUR, bone: 3, melt: 0.08 });
  m.limb([0, 4.6, 1.7], 0.095, [0, 4.36, 2.06], 0.062, { ink: cream, kind: FUR, bone: 3, melt: 0.09 });
  m.egg([0, 4.33, 2.09], [0.072, 0.062, 0.08], { ink: pale, kind: FUR, bone: 3, melt: 0.05 });
  m.limb([0, 4.44, 1.68], 0.06, [0, 4.28, 2.0], 0.04, { ink: pale, kind: FUR, bone: 3, melt: 0.05 });
  m.pair(() => {
    m.egg([0.1, 4.68, 1.66], [0.05, 0.05, 0.075], { ink: brown, kind: FUR, bone: 3, melt: 0.05 });
    m.limb([0.055, 4.74, 1.5], 0.035, [0.075, 4.93, 1.42], 0.028, {
      ink: brown,
      kind: FUR,
      bone: 3,
      melt: 0.05,
    });
    m.egg([0.076, 4.95, 1.41], [0.04, 0.036, 0.04], { ink: dark, kind: FUR, bone: 3, melt: 0.02 });
  });
  yield* m.skin(cell * 0.42, { shade: 0.6 });
  m.pair((side) => {
    m.egg([0.142, 4.665, 1.68], [0.022, 0.032, 0.036], { ink: '#120806', kind: HARD, bone: 3, melt: 0.01 });
    m.egg([0.035, 4.35, 2.155], [0.014, 0.01, 0.018], { ink: '#5b3020', bone: 3, melt: 0.004 });
    const net = Array.from({ length: 7 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => {
        const k = i / 6,
          w = Math.sin(Math.PI * k ** 0.75) * 0.075;
        return [
          0.12 + 0.29 * k,
          4.7 + 0.05 * k + (j / 3 - 0.5) * 2 * w,
          1.46 - 0.05 * k - 0.035 * Math.sin((j / 3) * Math.PI),
        ];
      }),
    );
    m.sheet(net, { ink: cream, kind: FUR, bone: side > 0 ? 5 : 6, deep: 0.012, thin: 0.75, edge: pale });
  });
  yield* m.skin(0.02);
  // the mane, short and upright
  const spine = curve([[0, 2.96, 0.44], [0, 3.46, 0.86], [0, 3.92, 1.08], [0, 4.42, 1.27], [0, 4.72, 1.4]], 36); // prettier-ignore
  spine.forEach((p, i) => {
    if (i === 35) return;
    const q = spine[i + 1],
      b = i < 13 ? 1 : 2,
      back = [0, 0.05, -0.1];
    m.tube([p, [0, (p[1] + q[1]) / 2 + back[1], (p[2] + q[2]) / 2 + back[2]], [0, q[1] + 0.09, q[2] - 0.1]], [0.05, 0.04, 0.012], { ink: '#8a4a24', kind: FUR, bone: b, round: 5, thin: 0.12 }); // prettier-ignore
  });
  m.tube(curve([[0, 2.66, -1.06], [0, 2.4, -1.2], [0, 1.95, -1.22], [0, 1.65, -1.2]], 7), [0.055, 0.042, 0.034, 0.028, 0.024, 0.022, 0.02], { ink: cream, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  m.tube([[0, 1.72, -1.2], [0, 1.5, -1.21], [0, 1.2, -1.2], [0, 1.02, -1.18]], [0.02, 0.055, 0.045, 0.004], { ink: dark, kind: FUR, bone: 7, round: 7 }); // prettier-ignore
  return m.done();
}
export const pose = walker({ stride: 0.3, bend: [1.6, 0.72, -0.3], splay: 0.6, nod: 0.05, tilt: 0.2 });
export const sink = (a) => -0.5 * (a.more.down ?? 0);
