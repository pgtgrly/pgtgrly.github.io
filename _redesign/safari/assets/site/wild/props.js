/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things that the games on the far bank are played with. All of them a metre large, round their own middle.
import { clay } from '../sculpt.js';
import { BARK, EARTH, FUR, GLOW, HARD } from '../stuffs.js';
import { random, sin, cos, PI, TAU } from '../paintbox.js';
import { curve } from './walk.js';

// a tree that fell over long ago, five metres of it, along x. Its top is at y = 0
export function* log() {
  const m = clay(),
    b = { ink: '#6b4a3c', kind: BARK };
  m.limb([-2.6, -0.2, 0], 0.2, [0.2, -0.22, 0.03], 0.225, { ...b, melt: 0.1 });
  m.limb([0.2, -0.22, 0.03], 0.225, [2.6, -0.2, 0], 0.19, { ...b, melt: 0.1 });
  m.limb([1.7, -0.25, 0.1], 0.1, [2.15, -0.62, 0.36], 0.05, { ...b, melt: 0.1 });
  m.limb([-1.9, -0.25, 0.1], 0.1, [-2.2, -0.66, 0.3], 0.05, { ...b, melt: 0.1 });
  yield* m.skin(0.09, {
    shade: 0.6,
    rough: (x, y, z) => 0.02 * sin(x * 7 + 3 * sin(y * 9)) * sin(z * 11 + y * 6),
  });
  return m.done();
}
// what the beetle rolls, and the beetle
export function* dung() {
  const m = clay();
  m.egg([0, 0, 0], [0.5, 0.5, 0.5], { ink: '#6a4526', kind: EARTH, melt: 0.05 });
  yield* m.skin(0.13, {
    shade: 0.4,
    rough: (x, y, z) => 0.035 * sin(x * 9) * sin(y * 11 + 1) * sin(z * 10 + 2),
  });
  return m.done();
}
export function* beetle() {
  const m = clay(),
    a = { ink: '#1d2430', kind: HARD };
  m.egg([0, 0, -0.05], [0.24, 0.17, 0.32], { ...a, melt: 0.05 });
  m.egg([0, -0.02, 0.3], [0.18, 0.12, 0.13], { ...a, ink: '#2e3a4a', melt: 0.04 });
  yield* m.skin(0.07, { shade: 0.4 });
  m.pair(() => {
    for (const z of [-0.25, 0, 0.22]) m.tube([[0.18, -0.03, z], [0.36, 0.03, z * 1.4], [0.45, -0.16, z * 1.7]], [0.03, 0.024, 0.01], { ...a, round: 5 }); // prettier-ignore
  });
  return m.done();
}
// a fence of thorns, bent into a ring in the plane x, y
export function* ring() {
  const m = clay(),
    r = random(5),
    b = { ink: '#7b563f', kind: BARK };
  for (let k = 0; k < 3; k++) {
    const n = 40;
    m.tube(
      Array.from({ length: n + 1 }, (_, i) => {
        const a = (i / n) * TAU + k * 2.1,
          R = 0.5 + 0.02 * k + 0.014 * sin(a * 9 + k * 2);
        return [cos(a) * R, sin(a) * R, 0.02 * sin(a * 7 + k * 2.1)];
      }),
      Array.from({ length: n + 1 }, () => 0.011),
      { ...b, round: 5 },
    );
    yield;
  }
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * TAU + r() * 0.05,
      R = 0.51 + r() * 0.03,
      out = r() < 0.75 ? 1 : -0.6,
      t = a + (r() - 0.5) * 1.4,
      l = 0.05 + r() * 0.035;
    m.tube([[cos(a) * R, sin(a) * R, 0], [cos(a) * R + cos(t) * l * out, sin(a) * R + sin(t) * l * out, (r() - 0.5) * 0.05]], [0.006, 0.001], { ink: '#d9c09a', kind: HARD, round: 4 }); // prettier-ignore
  }
  return m.done();
}
// a pair of buffalo horns: a bow on the ring at angle 0, seen from its middle. `half` is how far it reaches to each side
export function* horns(_, half = 0.36) {
  const m = clay();
  for (const s of [-1, 1])
    m.tube(
      curve(
        [
          [0.475, 0, 0.03],
          [0.468, s * half * 0.26, 0.035],
          [0.455, s * half * 0.42, 0.04],
          [0.42, s * half * 0.52, 0.05],
          [0.375, s * half * 0.5, 0.05],
        ],
        11,
      ),
      [0.036, 0.034, 0.031, 0.028, 0.025, 0.022, 0.019, 0.015, 0.011, 0.007, 0.002],
      { ink: '#e8d3a4', kind: HARD, round: 8 },
    );
  m.egg([0.482, 0, 0.03], [0.03, 0.05, 0.045], { ink: '#4b3a34', kind: HARD, melt: 0.01 });
  yield* m.skin(0.016);
  return m.done();
}
// a termite tower, a metre high, round its middle
export function* tower() {
  const m = clay(),
    a = { ink: '#c0673c', kind: EARTH };
  m.limb([0, -0.45, 0], 0.3, [0.02, 0.1, 0], 0.17, { ...a, melt: 0.15 });
  m.limb([0.02, 0.1, 0], 0.16, [-0.03, 0.46, 0], 0.05, { ...a, melt: 0.1 });
  m.limb([0.17, -0.3, 0.05], 0.14, [0.25, 0.12, 0.05], 0.05, { ...a, melt: 0.12 });
  m.limb([-0.17, -0.34, 0], 0.13, [-0.26, 0.0, -0.05], 0.05, { ...a, melt: 0.12 });
  yield* m.skin(0.1, { shade: 0.6 });
  return m.done();
}
// what the basket hangs on: two strands laid round each other
export function* rope() {
  const m = clay();
  for (const s of [0, PI]) {
    const line = Array.from({ length: 34 }, (_, i) => [0.013 * cos(i * 1.1 + s), i * 0.1, 0.013 * sin(i * 1.1 + s)]); // prettier-ignore
    m.tube(line, [0.021], { ink: '#8a6a48', kind: FUR, round: 5 });
  }
  yield;
  return m.done();
}
// the searchlight: a kettle with a window, on a fork
export function* searchlight() {
  const m = clay(),
    tin = { ink: '#54606a', kind: HARD, round: 16 };
  m.tube([[0, 0, -0.21], [0, 0, -0.2], [0, 0, -0.1], [0, 0, 0.12], [0, 0, 0.13], [0, 0, 0.17], [0, 0, 0.175]], [0.03, 0.1, 0.16, 0.17, 0.195, 0.195, 0.165], tin); // prettier-ignore
  m.tube([[0, 0, 0.165], [0, 0, 0.172], [0, 0, 0.18]], [0.16, 0.15, 0.001], { ink: '#ffe9b8', kind: GLOW, round: 16 }); // prettier-ignore
  m.pair(() => m.tube([[0.2, 0.02, 0], [0.22, -0.1, 0], [0.12, -0.25, 0], [0, -0.28, 0]], [0.018], { ink: '#2b2320', kind: HARD, round: 6 })); // prettier-ignore
  m.tube(
    [
      [0, -0.27, 0],
      [0, -0.55, 0],
    ],
    [0.03],
    { ink: '#2b2320', kind: HARD, round: 7 },
  );
  yield;
  return m.done();
}
// a branch as thick as a thigh, from a trunk on the right over the track to the left, two and a half metres up
export function* bough() {
  const m = clay(),
    b = { ink: '#7a5644', kind: BARK };
  m.limb([3.1, -0.3, 0.1], 0.5, [2.9, 1.5, 0], 0.36, { ...b, melt: 0.2 });
  m.limb([2.9, 1.5, 0], 0.36, [2.5, 2.4, 0], 0.3, { ...b, melt: 0.2 });
  m.limb([2.5, 2.4, 0], 0.27, [0.9, 2.5, 0.05], 0.17, { ...b, melt: 0.2 });
  m.limb([0.9, 2.5, 0.05], 0.17, [-0.9, 2.42, 0], 0.145, { ...b, melt: 0.12 });
  m.limb([-0.9, 2.42, 0], 0.145, [-2.6, 2.95, -0.1], 0.08, { ...b, melt: 0.12 });
  m.limb([2.6, 2.3, 0], 0.27, [3.4, 4.2, -0.2], 0.17, { ...b, melt: 0.2 });
  yield* m.skin(0.085, { floor: -0.2, shade: 0.5 });
  for (const [a, c, d] of [
    [
      [-1.3, 2.55, 0],
      [-1.5, 3.2, -0.2],
      [-1.2, 3.9, -0.3],
    ],
    [
      [1.6, 2.6, 0],
      [1.4, 3.3, 0.1],
      [1.9, 4.0, 0.2],
    ],
    [
      [-2.5, 2.9, -0.1],
      [-3.2, 3.2, 0],
      [-3.6, 3.8, 0],
    ],
    [
      [0.2, 2.5, 0],
      [0.0, 3.0, 0.3],
      [0.3, 3.7, 0.5],
    ],
  ])
    m.tube(curve([a, c, d], 6), [0.07, 0.055, 0.045, 0.035, 0.025, 0.012], { ...b, round: 6 });
  return m.done();
}
// its leaves: x y z, how large, which way
export const sprays = [
  [-1.2, 3.9, -0.3], [1.9, 4.1, 0.2], [-3.6, 3.8, 0], [0.3, 3.8, 0.5], [3.4, 4.3, -0.2], [2.6, 4.4, 0.3], [-2.4, 3.9, 0.2], [1.0, 4.3, -0.2], [-0.4, 4.2, 0], [-1.9, 4.3, -0.3], [4.2, 4.2, 0],
].map(([x, y, z], i) => [x, y, z, 1.9 + 0.7 * sin(i * 3), sin(i * 5) * 0.5]); // prettier-ignore
