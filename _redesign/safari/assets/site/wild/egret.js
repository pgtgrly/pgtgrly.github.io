/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The white bird that rides on others. Body along +z, wings on two joints each.
import { clay } from '../sculpt.js';
import { FUR, HARD } from '../stuffs.js';
import { sin, max } from '../paintbox.js';
import { curve } from './walk.js';

const white = '#fbf3e2',
  yellow = '#e8a53a';
export const bones = [
  [-1, 0, 0.42, 0], // body
  [0, 0.05, 0.5, 0.06], // left wing, and its outer half
  [1, 0.36, 0.52, 0.04],
  [0, -0.05, 0.5, 0.06], // right wing
  [3, -0.36, 0.52, 0.04],
  [0, 0, 0.5, 0.14], // neck
  [5, 0, 0.72, 0.17], // head
  [0, 0.03, 0.36, 0], // legs
];
export const eyes = [6, [0.022, 0.77, 0.21], [-0.022, 0.77, 0.21]];
export const { gait, pace, head, long } = { gait: 0.4, pace: 0.5, head: 0.75, long: 1 };

export function* model(cell = 0.026) {
  const m = clay(),
    a = { ink: white, kind: FUR };
  m.egg([0, 0.43, 0], [0.075, 0.08, 0.17], { ...a, melt: 0.04, lean: -0.25 });
  m.limb([0, 0.42, -0.1], 0.05, [0, 0.36, -0.27], 0.02, { ...a, melt: 0.05, wide: 1.5 });
  yield* m.skin(cell, { shade: 0.7 });
  m.tube(curve([[0, 0.47, 0.11], [0, 0.55, 0.2], [0, 0.64, 0.14], [0, 0.72, 0.17]], 9), [0.045, 0.034, 0.028, 0.025, 0.023, 0.022, 0.022, 0.023, 0.025], { ...a, bone: 5, round: 7 }); // prettier-ignore
  m.tube([[0, 0.72, 0.14], [0, 0.755, 0.19], [0, 0.755, 0.23]], [0.018, 0.034, 0.014], { ...a, bone: 6, round: 7 }); // prettier-ignore
  m.tube([[0, 0.752, 0.22], [0, 0.742, 0.31], [0, 0.735, 0.36]], [0.013, 0.008, 0.001], { ink: yellow, kind: HARD, bone: 6, round: 5 }); // prettier-ignore
  m.pair((side) => {
    m.tube([[0.03, 0.38, 0], [0.032, 0.2, 0.01], [0.03, 0.01, 0]], [0.01, 0.007, 0.007], { ink: '#3a3028', bone: 7, round: 5 }); // prettier-ignore
    const wing = (i, j) => {
      const k = i / 8,
        x = 0.05 + 0.72 * k,
        deep = 0.24 * (1 - k ** 3 * 0.75) + 0.02 * sin(i * 3);
      return [x, 0.5 + 0.03 * sin(k * 3) - (j / 3) * 0.02, 0.11 - 0.16 * k * k - (j / 3) * deep];
    };
    const net = (from, to) =>
      Array.from({ length: to - from + 1 }, (_, i) => Array.from({ length: 4 }, (_, j) => wing(i + from, j)));
    m.sheet(net(0, 4), { ...a, bone: side > 0 ? 1 : 3, deep: 0.01, thin: 0.8 });
    m.sheet(net(3, 8), { ...a, bone: side > 0 ? 2 : 4, deep: 0.006, thin: 0.9 });
  });
  return m.done();
}
// `fly` 1 in the air, 0 wings folded
export function pose(turns, { time = 0, fly = 0, see = [0, 0], down = 0, seed = 0 }) {
  turns.fill(0);
  const set = (b, x, y = 0, z = 0) => ((turns[b * 3] = x), (turns[b * 3 + 1] = y), (turns[b * 3 + 2] = z));
  const beat = time * 11 + seed * 9,
    up = 0.75 * sin(beat) * fly,
    out = 0.55 * sin(beat - 0.9) * fly,
    shut = 1 - fly;
  // folded: the wings lie back along the body
  set(1, 0.1 * shut, 1.35 * shut, up - 0.25 * shut);
  set(2, 0, 1.1 * shut * 0.2, out);
  set(3, 0.1 * shut, -1.35 * shut, -up + 0.25 * shut);
  set(4, 0, -1.1 * shut * 0.2, -out);
  set(0, 0.22 * fly - 0.12 * shut);
  set(5, 0.35 * fly + 0.9 * down + 0.08 * sin(time * 2 + seed * 7) * shut, see[0] * 0.5);
  set(6, -0.35 * fly + 0.4 * down - see[1], see[0] * 0.6);
  set(7, 1.35 * max(0, fly));
  return turns;
}
