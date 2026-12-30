/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, as they are everywhere: the large screen and the small one, the bent aerial, the ear that hangs.
// 1.2 and 1.1 high, looking along +z.
import { clay } from '../sculpt.js';
import { HARD, GLOW, PLAIN } from '../stuffs.js';
import { sin, max } from '../paintbox.js';

const orange = '#ef8a3a',
  pale = '#ffc268',
  rust = '#a04a22',
  glass = '#16202a',
  mint = '#aaffc0',
  ivory = '#e2ddc0',
  cream = '#f2e8c8',
  teal = '#2f6a70';

export const botch = {
  bones: [
    [-1, 0, 0.16, 0],
    [0, 0, 0.5, 0], // head
    [0, 0.21, 0.42, 0], // left arm
    [0, -0.21, 0.42, 0], // right arm
    [0, 0.105, 0.2, 0], // legs
    [0, -0.105, 0.2, 0],
    [1, -0.12, 0.98, 0], // aerial
  ],
  eyes: [1, [0.12, 0.74, 0.28], [-0.12, 0.74, 0.28]],
  head: 0.75,
  long: 1.3,
  gait: 0.6,
  pace: 0.8,
  *model() {
    const m = clay(),
      a = { ink: orange, kind: HARD };
    m.box([0, 0.31, 0], [0.41, 0.32, 0.32], { ...a, edge: 0.085 });
    m.egg([0, 0.31, 0.155], [0.12, 0.11, 0.02], { ink: pale, kind: HARD, melt: 0.004 });
    m.box([0, 0.74, 0.01], [0.72, 0.54, 0.5], { ...a, bone: 1, edge: 0.12 });
    m.box([0, 0.74, 0.255], [0.6, 0.42, 0.03], { ink: pale, kind: HARD, bone: 1, edge: 0.014 });
    m.box([0, 0.74, 0.266], [0.55, 0.37, 0.03], { ink: glass, kind: HARD, bone: 1, edge: 0.014 });
    // seen from behind: a lid that has been open often, and where his warm air comes out
    m.box([0.04, 0.74, -0.245], [0.46, 0.34, 0.03], { ink: rust, kind: HARD, bone: 1, edge: 0.014 });
    for (let i = 0; i < 4; i++) m.box([0.04, 0.64 + i * 0.065, -0.262], [0.3, 0.026, 0.02], { ink: glass, kind: HARD, bone: 1, edge: 0.006 }); // prettier-ignore
    m.box([-0.24, 0.55, -0.25], [0.1, 0.05, 0.03], { ink: mint, kind: GLOW, bone: 1, edge: 0.01 });
    m.pair(() => {
      m.box([0.118, 0.74, 0.286], [0.062, 0.17, 0.02], { ink: mint, kind: GLOW, bone: 1, edge: 0.01 });
      m.egg([0.37, 0.73, 0], [0.055, 0.105, 0.105], { ink: rust, kind: HARD, bone: 1, melt: 0.01 });
      m.limb([0.23, 0.42, 0], 0.05, [0.27, 0.2, 0.02], 0.046, {
        ink: rust,
        kind: HARD,
        bone: [2, 3],
        melt: 0.02,
      });
      m.egg([0.275, 0.17, 0.03], [0.072, 0.072, 0.072], { ink: pale, kind: HARD, bone: [2, 3], melt: 0.02 });
      m.limb([0.105, 0.2, 0], 0.05, [0.105, 0.08, 0], 0.05, {
        ink: rust,
        kind: HARD,
        bone: [4, 5],
        melt: 0.02,
      });
      m.box([0.115, 0.045, 0.04], [0.18, 0.1, 0.26], { ...a, bone: [4, 5], edge: 0.04 });
    });
    yield* m.skin(0.03, { shade: 0.3 });
    m.tube([[-0.12, 0.98, 0], [-0.13, 1.05, 0], [-0.17, 1.13, 0]], [0.016, 0.015, 0.014], { ink: rust, kind: HARD, bone: 6, round: 6 }); // prettier-ignore
    m.box([-0.175, 1.155, 0], [0.09, 0.09, 0.09], { ink: mint, kind: GLOW, bone: 6, edge: 0.02 });
    return m.done();
  },
  // arms: how far up each is, 0 hangs, 2.6 is up. `sit`: legs forward
  pose(turns, { see = [0, 0], left = 0, right = 0, fore = 0, sit = 0, time = 0, wobble = 0 }) {
    turns.fill(0);
    const set = (b, x, y = 0, z = 0) => ((turns[b * 3] = x), (turns[b * 3 + 1] = y), (turns[b * 3 + 2] = z));
    set(0, 0.03 * sin(time * 1.7));
    set(1, -see[1] + 0.02 * sin(time * 2.3), see[0], 0.03 * sin(time * 1.1));
    set(2, -fore, 0, left);
    set(3, -fore, 0, -right);
    set(4, -sit * 1.4);
    set(5, -sit * 1.4);
    set(6, 0.1 * sin(time * 5), 0, 0.14 * sin(time * 4.1) + wobble);
    return turns;
  },
};

export const fetch = {
  bones: [
    [-1, 0, 0.1, 0],
    [0, 0, 0.55, 0.08], // head
    [1, 0.215, 0.86, 0.03], // left ear hangs
    [1, -0.215, 0.86, 0.03], // right one stands when he hears something
    [0, 0, 0.14, -0.26], // tail
    [1, 0, 0.95, 0.08], // aerial
  ],
  eyes: [1, [0.063, 0.81, 0.29], [-0.063, 0.81, 0.29]],
  head: 0.8,
  long: 1.2,
  gait: 0.6,
  pace: 0.8,
  *model() {
    const m = clay(),
      a = { ink: ivory, kind: HARD };
    m.egg([0, 0.24, -0.1], [0.17, 0.2, 0.2], { ink: teal, kind: HARD, melt: 0.1 });
    m.limb([0, 0.28, -0.02], 0.115, [0, 0.52, 0.08], 0.1, { ink: teal, kind: HARD, melt: 0.1 });
    yield* m.skin(0.035, { shade: 0.4 });
    m.pair((side) => {
      m.limb([0.09, 0.44, 0.12], 0.05, [0.1, 0.06, 0.2], 0.045, { ...a, melt: 0.02 });
      m.box([0.1, 0.035, 0.24], [0.11, 0.07, 0.17], { ink: cream, kind: HARD, edge: 0.03 });
      m.limb([0.15, 0.06, -0.16], 0.055, [0.16, 0.055, 0.06], 0.05, { ...a, melt: 0.02 });
      m.box([0.063, 0.81, 0.293], [0.036, 0.075, 0.014], {
        ink: '#7ffff0',
        kind: GLOW,
        bone: 1,
        edge: 0.006,
      });
      const b = side > 0 ? 2 : 3;
      m.box([0.218, 0.75, 0.03], [0.055, 0.26, 0.14], { ink: orange, kind: HARD, bone: b, edge: 0.025 });
    });
    yield* m.skin(0.03, { shade: 0.3 });
    m.tube([[0, 0.545, 0.09], [0, 0.55, 0.09], [0, 0.6, 0.09], [0, 0.605, 0.09]], [0.11, 0.143, 0.143, 0.11], { ink: orange, kind: HARD, round: 14 }); // prettier-ignore
    m.box([0, 0.8, 0.1], [0.4, 0.33, 0.36], { ...a, bone: 1, edge: 0.07 });
    m.box([0, 0.812, 0.274], [0.31, 0.2, 0.024], { ink: glass, kind: HARD, bone: 1, edge: 0.01 });
    m.box([0, 0.8, -0.085], [0.24, 0.17, 0.02], { ink: teal, kind: HARD, bone: 1, edge: 0.01 });
    m.pair(() =>
      m.box([0.06, 0.8, -0.1], [0.05, 0.05, 0.02], { ink: '#7ffff0', kind: GLOW, bone: 1, edge: 0.01 }),
    );
    m.box([0, 0.69, 0.32], [0.17, 0.1, 0.18], { ink: cream, kind: HARD, bone: 1, edge: 0.035 });
    m.egg([0, 0.725, 0.415], [0.04, 0.03, 0.03], { ink: '#20343a', kind: HARD, bone: 1, melt: 0.004 });
    m.tube(
      [
        [0, 0.95, 0.08],
        [0.01, 1.03, 0.08],
      ],
      [0.013, 0.012],
      { ink: teal, kind: HARD, bone: 5, round: 5 },
    );
    m.box([0.01, 1.055, 0.08], [0.07, 0.07, 0.07], { ink: '#7ffff0', kind: GLOW, bone: 5, edge: 0.016 });
    yield* m.skin(0.02);
    m.tube([[0, 0.16, -0.26], [0, 0.3, -0.42], [0, 0.4, -0.38], [0, 0.5, -0.42]], [0.024, 0.02, 0.018, 0.016], { ink: teal, kind: PLAIN, bone: 4, round: 6 }); // prettier-ignore
    m.box([0, 0.53, -0.42], [0.07, 0.07, 0.07], { ink: '#7ffff0', kind: GLOW, bone: 4, edge: 0.016 });
    return m.done();
  },
  // `wind`: his ears fly. `wag`: how glad he is
  pose(turns, { see = [0, 0], wind = 0, wag = 0, time = 0, ear = 0 }) {
    turns.fill(0);
    const set = (b, x, y = 0, z = 0) => ((turns[b * 3] = x), (turns[b * 3 + 1] = y), (turns[b * 3 + 2] = z));
    const flap = wind * (0.9 + 0.25 * sin(time * 17));
    set(0, 0.02 * sin(time * 2));
    set(1, -see[1] - 0.12 * wind, see[0], 0.05 * sin(time * 0.9));
    set(2, flap, 0, 0.12 + 0.1 * wind * sin(time * 13));
    set(3, wind * (0.8 + 0.25 * sin(time * 19)), 0, -0.12 - ear * 2.4);
    set(4, 0.15 * max(0, wag), 0, wag * 0.7 * sin(time * 15));
    set(5, 0.12 * sin(time * 6));
    return turns;
  },
};

// Fizz, who lives in one of the games and has never been anywhere this warm
export const fizz = {
  bones: [
    [-1, 0, 0.3, 0],
    [0, 0.14, 0.46, 0], // flippers
    [0, -0.14, 0.46, 0],
  ],
  head: 0.6,
  long: 1,
  gait: 0.4,
  pace: 0.4,
  *model() {
    const m = clay(),
      a = { ink: '#2a2f48', kind: HARD };
    m.egg([0, 0.34, 0], [0.2, 0.31, 0.18], { ...a, melt: 0.05 });
    m.egg([0, 0.62, 0.01], [0.155, 0.15, 0.145], { ...a, melt: 0.06 });
    yield* m.skin(0.04, { shade: 0.4 });
    m.egg([0, 0.31, 0.055], [0.155, 0.25, 0.145], { ink: '#fff2dc', kind: HARD, melt: 0.04 });
    m.pair(() => {
      m.egg([0.055, 0.62, 0.1], [0.075, 0.085, 0.06], { ink: '#fff2dc', kind: HARD, melt: 0.03 });
      m.egg([0.09, 0.03, 0.08], [0.075, 0.03, 0.11], { ink: '#ff9d3c', kind: HARD, melt: 0.01 });
    });
    yield* m.skin(0.04, { shade: 0.3 });
    m.pair(() => {
      m.egg([0.062, 0.645, 0.15], [0.022, 0.028, 0.014], { ink: '#10131f', kind: HARD, melt: 0.002 });
      m.limb([0.18, 0.47, 0], 0.045, [0.25, 0.24, 0.02], 0.03, { ...a, bone: [1, 2], melt: 0.01 });
    });
    m.limb([0, 0.59, 0.14], 0.032, [0, 0.575, 0.23], 0.01, { ink: '#ff9d3c', kind: HARD, melt: 0.01 });
    yield* m.skin(0.022);
    return m.done();
  },
  pose(turns, { time = 0, flap = 0 }) {
    turns.fill(0);
    turns[5] = 0.3 + flap * (1.4 + 0.5 * sin(time * 22));
    turns[8] = -0.3 - flap * (1.4 + 0.5 * sin(time * 22));
    turns[2] = 0.06 * sin(time * 2.2);
    return turns;
  },
};
