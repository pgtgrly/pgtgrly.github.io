/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lion, and the lioness: the same body, she without the mane and a little lighter on her feet. He can yawn.
import { clay } from '../sculpt.js';
import { HARD, FUR, GLOW, ROSES } from '../stuffs.js';
import { random, sin, cos, min, TAU } from '../paintbox.js';
import { skeleton, walker, curve } from './walk.js';

const tan = '#c99a5c',
  pale = '#ecd3a4',
  dark = '#2c1a14',
  maneInk = ['#a5662e', '#6e3d20', '#47261a', '#2f1a14'];
export const bones = skeleton({
  body: [0, 0.85, 0],
  neck: [0, 0.98, 0.52],
  mid: [0, 1.04, 0.72],
  head: [0, 1.1, 0.84],
  jaw: [0, 1.0, 0.94],
  ear: [0.12, 1.26, 0.9],
  tail: [0, 0.94, -0.8],
  front: [0.15, 0.84, 0.5],
  knee: [0.15, 0.44, 0.5],
  hind: [0.14, 0.84, -0.56],
  hock: [0.14, 0.38, -0.72],
});
export const eyes = [3, [0.061, 1.149, 1.09], [-0.061, 1.149, 1.09]];
export const { gait, pace, head, long } = { gait: 1.7, pace: 1.0, head: 1.1, long: 2.6 };

function* beast(cell, male, spots = false) {
  const m = clay(),
    a = { ink: tan, kind: spots ? ROSES : FUR };
  m.egg([0, 0.82, 0.06], [0.215, 0.24, 0.6], { ...a, melt: 0.16, lean: 0.04 });
  m.egg([0, 0.72, 0.1], [0.16, 0.18, 0.46], { ...a, ink: pale, melt: 0.08 });
  m.egg([0, 0.86, 0.46], [0.21, 0.29, 0.26], { ...a, melt: 0.14 });
  m.egg([0, 0.84, -0.54], [0.2, 0.24, 0.28], { ...a, melt: 0.14 });
  m.pair(() => {
    m.egg([0.14, 0.92, 0.46], [0.1, 0.22, 0.17], { ...a, melt: 0.1 });
    m.limb([0.15, 0.8, 0.5], 0.115, [0.15, 0.46, 0.49], 0.076, { ...a, bone: [8, 10], melt: 0.1 });
    m.limb([0.15, 0.45, 0.49], 0.072, [0.15, 0.12, 0.52], 0.058, { ...a, bone: [9, 11], melt: 0.06 });
    m.egg([0.15, 0.055, 0.585], [0.078, 0.055, 0.115], { ...a, ink: pale, bone: [9, 11], melt: 0.05 });
    m.limb([0.13, 0.8, -0.56], 0.16, [0.15, 0.46, -0.52], 0.09, { ...a, bone: [12, 14], melt: 0.1 });
    m.limb([0.15, 0.46, -0.54], 0.07, [0.15, 0.32, -0.76], 0.052, { ...a, bone: [13, 15], melt: 0.06 });
    m.limb([0.15, 0.32, -0.76], 0.05, [0.15, 0.1, -0.69], 0.046, { ...a, bone: [13, 15], melt: 0.05 });
    m.egg([0.15, 0.05, -0.63], [0.07, 0.05, 0.11], { ...a, ink: pale, bone: [13, 15], melt: 0.05 });
  });
  m.limb([0, 0.96, 0.5], 0.2, [0, 1.08, 0.86], 0.14, { ...a, bone: 1, melt: 0.14 });
  yield* m.skin(cell, { floor: 0, shade: 0.7 });
  // head: broad between the ears, a long flat nose, heavy muzzle
  const h = { kind: a.kind, ink: tan, bone: 3 };
  m.egg([0, 1.145, 0.94], [0.146, 0.14, 0.15], { ...h, melt: 0.05 });
  m.limb([0, 1.19, 1.02], 0.07, [0, 1.1, 1.21], 0.056, { ...h, melt: 0.05 });
  m.egg([0, 1.055, 1.14], [0.098, 0.074, 0.104], { ...h, ink: pale, melt: 0.045 });
  m.pair(() => {
    m.egg([0.096, 1.06, 0.99], [0.066, 0.085, 0.085], { ...h, melt: 0.05 });
    m.egg([0.046, 1.043, 1.21], [0.052, 0.046, 0.046], { ...h, ink: pale, melt: 0.02 });
    // the brow, and the hollow under it that the eye lies in
    m.limb([0.034, 1.196, 1.095], 0.028, [0.1, 1.205, 1.02], 0.03, { ...h, melt: 0.035 });
    m.egg([0.125, 1.265, 0.9], [0.052, 0.056, 0.028], { ...h, bone: [5, 6], melt: 0.03 });
  });
  // the mouth is dark inside, and the jaw hangs in it on its own
  m.egg([0, 0.985, 1.1], [0.052, 0.05, 0.09], { bone: 3, melt: 0.02, carve: true, ink: dark });
  yield* m.skin(cell * 0.42, { shade: 0.55 });
  m.egg([0, 1.0, 1.05], [0.075, 0.05, 0.1], { ink: '#3d100e', bone: 3, melt: 0.02 });
  yield* m.skin(0.03, { shade: 0.2 });
  m.limb([0, 0.99, 0.98], 0.055, [0, 0.985, 1.15], 0.045, { ink: pale, kind: FUR, bone: 4, melt: 0.03 });
  m.egg([0, 0.965, 1.19], [0.05, 0.036, 0.04], { ink: pale, kind: FUR, bone: 4, melt: 0.03 });
  yield* m.skin(cell * 0.42, { shade: 0.5 });
  m.egg([0, 1.018, 1.11], [0.034, 0.014, 0.085], { ink: '#c4605a', kind: HARD, bone: 4, melt: 0.01 });
  m.pair(() => {
    // a dark rim, amber, and a round pupil
    m.egg([0.061, 1.15, 1.078], [0.038, 0.027, 0.026], { ink: '#1a0d0a', kind: HARD, bone: 3, melt: 0.003, lean: 0.2 });
    m.egg([0.061, 1.149, 1.091], [0.026, 0.023, 0.02], { ink: '#f0a42a', kind: HARD, bone: 3, melt: 0.002 });
    m.egg([0.061, 1.149, 1.109], [0.0115, 0.0135, 0.008], { ink: '#0c0504', kind: HARD, bone: 3, melt: 0.002 });
    m.egg([0.02, 1.098, 1.268], [0.033, 0.021, 0.018], { ink: '#5a2a26', kind: HARD, bone: 3, melt: 0.01 });
    m.egg([0.022, 1.091, 1.283], [0.0095, 0.007, 0.006], { ink: '#120806', kind: HARD, bone: 3, melt: 0.002 });
  }); // prettier-ignore
  yield* m.skin(0.012);
  // light that stays in an eye, on the same side of both
  for (const x of [0.061, -0.061])
    m.box([x + 0.009, 1.156, 1.114], [0.007, 0.008, 0.004], {
      ink: '#ffffff',
      kind: GLOW,
      bone: 3,
      edge: 0.002,
    });
  yield* m.skin(0.004);
  m.pair(() => {
    // the heavy lid, the dark line that runs down beside the nose, and the mouth
    const line = { ink: '#22120e', kind: FUR, bone: 3, round: 5 };
    m.tube([[0.02, 1.148, 1.118], [0.044, 1.169, 1.117], [0.08, 1.185, 1.094], [0.11, 1.172, 1.04]], [0.005, 0.013, 0.014, 0.004], { ...line, ink: '#5e3a20' }); // prettier-ignore
    m.tube(
      [
        [0.034, 1.14, 1.104],
        [0.034, 1.122, 1.124],
        [0.043, 1.1, 1.17],
      ],
      [0.009, 0.008, 0.001],
      line,
    );
    m.tube([[0.001, 1.084, 1.274], [0.001, 1.045, 1.262], [0.02, 1.022, 1.252], [0.056, 1.014, 1.232], [0.088, 1.024, 1.18]], [0.005, 0.005, 0.005, 0.005, 0.002], line); // prettier-ignore
    // where the whiskers grow
    for (let i = 0; i < 6; i++)
      m.tube([[0.055 + 0.013 * (i % 3), 1.06 - 0.016 * (i >> 1), 1.25 - 0.012 * (i % 3)], [0.062 + 0.013 * (i % 3), 1.06 - 0.016 * (i >> 1), 1.258 - 0.012 * (i % 3)]], [0.0045, 0.001], { ink: dark, kind: HARD, bone: 3, round: 4 }); // prettier-ignore
    m.tube([[0.036, 1.03, 1.2], [0.036, 1.0, 1.205], [0.034, 0.965, 1.2]], [0.012, 0.01, 0.001], { ink: '#f6ead0', kind: HARD, bone: 3, round: 6 }); // prettier-ignore
    m.tube([[0.028, 0.99, 1.2], [0.028, 1.02, 1.205], [0.027, 1.045, 1.2]], [0.01, 0.008, 0.001], { ink: '#f6ead0', kind: HARD, bone: 4, round: 6 }); // prettier-ignore
  });
  if (male) {
    // tufts in rings: short and light round the face, long and dark behind and below. Their ends are loose
    const r = random(12);
    for (const [n, R, z, long, back, k] of [
      [22, 0.122, 1.01, 0.085, 0.05, 0],
      [27, 0.142, 0.95, 0.16, 0.11, 1],
      [29, 0.16, 0.87, 0.23, 0.18, 2],
      [30, 0.18, 0.77, 0.28, 0.24, 3],
      [26, 0.2, 0.65, 0.3, 0.28, 4],
      [20, 0.21, 0.52, 0.26, 0.27, 5],
    ])
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5 * (k % 2) + (r() - 0.5) * 0.7) / n) * TAU,
          x = sin(t),
          y = cos(t),
          low = y < -0.2 ? 1.4 : 1,
          L = long * low * (0.78 + r() * 0.44),
          bone = k < 2 ? 3 : k < 3 ? 2 : 1,
          cy = 1.1 - 0.028 * k,
          bent = (r() - 0.5) * 0.5; // to one side
        if (k === 0 && y < -0.7) continue;
        const [X, Y] = [x + y * bent, y - x * bent],
          c = maneInk[min(3, (k >> 1) + (r() < 0.4 ? 1 : 0))];
        m.tube(
          curve([
            [x * R * 0.8, cy + y * R * 0.85, z],
            [x * (R + L * 0.4), cy + y * (R + L * 0.4), z - back * 0.12],
            [x * R + X * L * 0.76, cy + y * R + Y * L * 0.72 - 0.1 * L, z - back * 0.55],
            [x * R + X * L * 0.9, cy + y * R + Y * L * 0.98 - 0.32 * L, z - back],
          ], 6),
          [0.034, 0.044, 0.043, 0.034, 0.02, 0.002],
          { ink: c, tip: k < 2 ? '#c98a48' : k < 4 ? '#8a5228' : '#4a2a1a', kind: FUR, bone, round: 5, flat: 0.62, thin: [0, 0.08, 0.2, 0.4, 0.65, 0.9] },
        ); // prettier-ignore
      }
  }
  m.tube(curve([[0, 0.96, -0.78], [0, 0.8, -0.98], [0, 0.52, -1.06], [0, 0.3, -1.12], [0, 0.26, -1.24]], 9), [0.036, 0.03, 0.026, 0.023, 0.021, 0.02, 0.019, 0.018, 0.016], { ink: tan, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  m.tube([[0, 0.29, -1.18], [0, 0.26, -1.26], [0, 0.29, -1.36]], [0.018, 0.045, 0.004], { ink: dark, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  return m.done();
}
export const model = (cell = 0.05) => beast(cell, true);
export const lioness = (cell = 0.05) => beast(cell, false);
export const leopard = (cell = 0.05) => beast(cell, false, true);
const walk = walker({ stride: 0.42, bend: [0.5, 0.3, 0.1], nod: 0.05 });
// the jaw rests a little higher than it was built
export const pose = (turns, how) => {
  walk(turns, { ...how, open: (how.open ?? 0) - 0.13 });
  if (how.lies) {
    // on a branch: legs hang down on both sides of it, the tail as well
    for (const [b, x, z] of [
      [8, 0.5, 0.3],
      [9, -0.25, 0],
      [10, 0.15, -0.34],
      [11, 0.1, 0],
      [12, -0.35, 0.3],
      [13, 0.5, 0],
      [14, 0.2, -0.3],
      [15, 0.2, 0],
    ])
      // prettier-ignore
      turns.set([x + 0.05 * sin(how.time * 0.8 + b), 0, z], b * 3);
    turns.set([-0.35, 0, 0.5 * sin(how.time * 1.3) * (0.4 + 0.6 * Math.abs(sin(how.time * 0.31)))], 21);
  }
  turns[9] -= 0.34 * (how.lift ?? 0);
  return turns;
};
