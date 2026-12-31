/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The elephant: 3.2 m at the shoulder, looking along +z. He walks as they do, both legs of a side one after the other, and
// never all four in the air.
import { clay } from '../sculpt.js';
import { HIDE, HARD } from '../stuffs.js';
import { sin, cos, max, TAU } from '../paintbox.js';

const skin = '#6d5f5e',
  dark = '#4d4143',
  pink = '#8d6a60',
  ivory = '#f1dfb8';
// bone: the one before it, and its joint
export const bones = [
  [-1, 0, 2.1, 0], // 0 body
  [0, 0, 2.55, 1.25], // 1 neck and head
  [1, 0, 2.42, 2.5], // 2 trunk, in four parts
  [2, 0, 1.86, 2.78], // 3
  [3, 0, 1.34, 2.84], // 4
  [4, 0, 0.84, 2.84], // 5
  [1, 0.42, 2.85, 1.72], // 6 ears
  [1, -0.42, 2.85, 1.72], // 7
  [0, 0.48, 1.95, 1.0], // 8 left front leg, and its lower half
  [8, 0.5, 1.02, 1.02], // 9
  [0, -0.48, 1.95, 1.0], // 10 right front leg
  [10, -0.5, 1.02, 1.02], // 11
  [0, 0.44, 1.85, -1.3], // 12 left hind leg
  [12, 0.48, 1.05, -1.1], // 13
  [0, -0.44, 1.85, -1.3], // 14 right hind leg
  [14, -0.48, 1.05, -1.1], // 15
];
export const eyes = [1, [0.415, 2.72, 2.32], [-0.415, 2.72, 2.32]];

export function* model(cell = 0.1) {
  const m = clay(),
    a = { ink: skin, kind: HIDE };
  // barrel, shoulders, hips: the back dips between the two
  m.egg([0, 2.0, -0.1], [0.8, 0.84, 1.45], { ...a, melt: 0.3 });
  m.egg([0, 1.6, 0.05], [0.7, 0.56, 1.25], { ...a, melt: 0.3 });
  m.egg([0, 2.28, 0.95], [0.62, 0.86, 0.66], { ...a, melt: 0.32, lean: -0.12 });
  m.egg([0, 2.34, -1.12], [0.64, 0.74, 0.72], { ...a, melt: 0.32, lean: 0.35 });
  m.limb([0, 2.72, 0.7], 0.2, [0, 2.74, -1.0], 0.2, { ...a, melt: 0.3 });
  m.pair(() => {
    m.egg([0.36, 2.05, 1.05], [0.32, 0.72, 0.46], { ...a, melt: 0.25 });
    m.limb([0.46, 1.85, 1.0], 0.34, [0.5, 1.05, 1.02], 0.235, { ...a, bone: [8, 10], melt: 0.26 });
    m.limb([0.5, 1.05, 1.02], 0.225, [0.5, 0.3, 1.0], 0.2, { ...a, bone: [9, 11], melt: 0.14 });
    m.limb([0.5, 0.2, 1.02], 0.24, [0.5, 0.05, 1.04], 0.265, { ...a, bone: [9, 11], melt: 0.12, ink: dark });
    m.limb([0.36, 1.95, -1.3], 0.52, [0.48, 1.15, -1.08], 0.29, { ...a, bone: [12, 14], melt: 0.24 });
    m.limb([0.48, 1.12, -1.1], 0.26, [0.48, 0.58, -1.36], 0.19, { ...a, bone: [13, 15], melt: 0.16 });
    m.limb([0.48, 0.58, -1.36], 0.19, [0.48, 0.22, -1.32], 0.2, { ...a, bone: [13, 15], melt: 0.12 });
    m.limb([0.48, 0.18, -1.3], 0.225, [0.48, 0.05, -1.27], 0.25, {
      ...a,
      bone: [13, 15],
      melt: 0.1,
      ink: dark,
    });
  });
  // neck, skull with its two domes, cheeks
  m.limb([0, 2.42, 1.2], 0.58, [0, 2.62, 1.85], 0.47, { ...a, bone: 1, melt: 0.3 });
  m.egg([0, 2.76, 2.04], [0.46, 0.6, 0.52], { ...a, bone: 1, melt: 0.22, lean: 0.25 });
  m.pair(() => {
    m.egg([0.16, 3.14, 1.95], [0.22, 0.2, 0.28], { ...a, bone: 1, melt: 0.16 });
    m.egg([0.28, 2.6, 2.1], [0.19, 0.34, 0.34], { ...a, bone: 1, melt: 0.16 });
    m.limb([0.19, 2.42, 2.3], 0.15, [0.25, 2.12, 2.56], 0.1, { ...a, bone: 1, melt: 0.12 });
    m.egg([0.36, 2.79, 2.3], [0.1, 0.07, 0.12], { ...a, bone: 1, melt: 0.08 });
  });
  m.limb([0, 2.3, 2.05], 0.2, [0, 2.02, 2.46], 0.075, { ...a, bone: 1, melt: 0.14, ink: pink });
  // trunk
  m.limb([0, 2.68, 2.34], 0.29, [0, 2.3, 2.62], 0.215, { ...a, bone: 1, melt: 0.2 });
  m.limb([0, 2.32, 2.6], 0.215, [0, 1.86, 2.78], 0.17, { ...a, bone: 2, melt: 0.1 });
  m.limb([0, 1.86, 2.78], 0.17, [0, 1.34, 2.84], 0.135, { ...a, bone: 3, melt: 0.08 });
  m.limb([0, 1.34, 2.84], 0.135, [0, 0.84, 2.84], 0.108, { ...a, bone: 4, melt: 0.07 });
  m.limb([0, 0.84, 2.84], 0.108, [0, 0.42, 2.94], 0.084, { ...a, bone: 5, melt: 0.06 });
  m.limb([0, 0.42, 2.94], 0.084, [0, 0.3, 3.05], 0.088, { ...a, bone: 5, melt: 0.05, ink: pink });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  // ears like the map they live on, thin enough for the sun to come through
  m.pair((side) => {
    const N = 9,
      M = 7,
      edge = [
        [0.0, 0.4], [0.2, 0.62], [0.55, 0.76], [0.95, 0.72], [1.24, 0.45], [1.32, 0.05], [1.18, -0.4], [0.88, -0.85], [0.52, -1.24], [0.22, -1.36], [0.04, -0.95],
      ]; // prettier-ignore
    const rim = (t) => {
      const k = t * (edge.length - 1),
        i = Math.min(edge.length - 2, Math.floor(k)),
        f = k - i,
        p = edge[max(0, i - 1)],
        q = edge[i],
        r = edge[i + 1],
        s = edge[Math.min(edge.length - 1, i + 2)];
      return [0, 1].map(
        (d) =>
          0.5 *
          (2 * q[d] +
            (r[d] - p[d]) * f +
            (2 * p[d] - 5 * q[d] + 4 * r[d] - s[d]) * f * f +
            (3 * q[d] - p[d] - 3 * r[d] + s[d]) * f ** 3),
      );
    };
    const net = Array.from({ length: N * 2 + 1 }, (_, i) =>
      Array.from({ length: M + 1 }, (_, j) => {
        const [u, v] = rim(i / (N * 2)),
          k = j / M,
          hinge = [0.02, 0.38 - (i / (N * 2)) * 1.0],
          U = hinge[0] + (u - hinge[0]) * k,
          V = hinge[1] + (v - hinge[1]) * k;
        const wave = 0.035 * sin(U * 6 + V * 3) * k + 0.05 * sin(V * 9) * k * k;
        return [0.42 + U * 0.66 + wave - 0.2 * U * U, 2.74 + V, 1.82 - U * 0.92 + 0.05 * sin(V * 3)];
      }),
    );
    m.sheet(net, {
      ink: skin,
      edge: pink,
      fade: (i, j) => j ** 3,
      kind: HIDE,
      bone: side > 0 ? 6 : 7,
      deep: 0.022,
      thin: 0.85,
    });
    m.tube(
      Array.from({ length: 12 }, (_, i) => {
        const k = i / 11;
        return [0.2 + 0.36 * k - 0.32 * k * k, 2.34 - 1.35 * k + 0.86 * k * k, 2.4 + 0.62 * k + 0.62 * k * k];
      }),
      Array.from({ length: 12 }, (_, i) => 0.078 * (1 - (i / 11) ** 2.4) + 0.004),
      { ink: ivory, bone: 1, round: 8, kind: HARD },
    );
    m.egg([0.43, 2.72, 2.32], [0.035, 0.05, 0.055], { ink: '#1a0d08', kind: HARD, bone: 1, melt: 0.01 });
  });
  yield* m.skin(0.03);
  m.tube(
    [[0, 2.35, -1.8], [0, 2.1, -1.98], [0, 1.7, -2.06], [0, 1.3, -2.1], [0, 1.1, -2.1]],
    [0.07, 0.05, 0.035, 0.03, 0.028],
    { ink: skin, kind: HIDE, bone: 0 },
  ); // prettier-ignore
  m.tube([[0, 1.14, -2.1], [0, 0.95, -2.12], [0, 0.72, -2.14]], [0.03, 0.065, 0.008], { ink: '#241a1c' }); // prettier-ignore
  return m.done();
}

// `t` is the walk in steps, `go` how much he walks, 0 to 1. `see` is where his head turns: aside and up. `ears` 0 to 1 spread
export function pose(turns, { t = 0, go = 1, see = [0, 0], ears = 0, trunk = 0, reach = 0, time = 0 }) {
  turns.fill(0);
  const set = (b, x, y = 0, z = 0) => {
    turns[b * 3] = x;
    turns[b * 3 + 1] = y;
    turns[b * 3 + 2] = z;
  };
  // hind left, front left, hind right, front right: a quarter of a step apart
  const leg = (upper, lower, phase, hind) => {
    const a = t * TAU + phase * TAU,
      swing = sin(a) * 0.3 * go,
      lift = max(0, cos(a)) * go;
    set(upper, -swing - (hind ? 0.04 : 0));
    set(lower, hind ? lift * 0.55 + max(0, -sin(a)) * 0.12 * go : lift * 0.6);
  };
  leg(12, 13, 0, true);
  leg(8, 9, 0.75, false);
  leg(14, 15, 0.5, true);
  leg(10, 11, 0.25, false);
  set(0, 0.012 * sin(t * TAU * 2) * go, 0, 0.022 * sin(t * TAU) * go);
  const nod = 0.05 * sin(t * TAU * 2 + 0.6) * go + 0.02 * sin(time * 0.7);
  set(1, nod - see[1], see[0], -0.02 * sin(t * TAU) * go);
  const sway = 0.12 * sin(t * TAU + 1) * (0.3 + 0.7 * go) + 0.05 * sin(time * 0.9);
  // `reach` lifts the trunk, `trunk` curls its tip
  set(2, -reach * 1.25 + 0.04 * sin(time * 0.8), sway * 0.5);
  set(3, -reach * 0.6 - trunk * 0.2, sway * 0.5);
  set(4, reach * 0.25 - trunk * 0.5, sway * 0.6);
  set(5, reach * 0.5 - trunk * 1.1 + 0.12 * sin(time * 1.3), sway * 0.6);
  const flap = 0.13 + 0.12 * sin(time * 1.15) + 0.1 * sin(t * TAU * 2) * go;
  set(6, 0, -flap * 0.5 + ears * 0.95 * -1, 0);
  set(7, 0, flap * 0.5 + ears * 0.95, 0);
  return turns;
}
export const { gait, pace } = { gait: 4, pace: 1.9 }; // metres for a whole step, and for a second
