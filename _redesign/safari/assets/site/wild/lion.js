/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lion, and the lioness: the same body, she without the mane and a little lighter on her feet. He can yawn.
import { clay } from '../sculpt.js';
import { HARD, FUR } from '../stuffs.js';
import { random, sin, cos, TAU } from '../paintbox.js';
import { skeleton, walker, curve } from './walk.js';

const tan = '#c99a5c',
  pale = '#ecd3a4',
  dark = '#2c1a14',
  maneInk = ['#7a4422', '#5a2f1a', '#96592a', '#3f2015'];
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
export const eyes = [3, [0.066, 1.142, 1.075], [-0.066, 1.142, 1.075]];
export const { gait, pace, head, long } = { gait: 1.7, pace: 1.0, head: 1.1, long: 2.6 };

function* beast(cell, male) {
  const m = clay(),
    a = { ink: tan, kind: FUR };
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
  const h = { kind: FUR, ink: tan, bone: 3 };
  m.egg([0, 1.13, 0.95], [0.142, 0.135, 0.15], { ...h, melt: 0.05 });
  m.limb([0, 1.18, 1.02], 0.066, [0, 1.095, 1.2], 0.05, { ...h, melt: 0.05 });
  m.egg([0, 1.06, 1.14], [0.092, 0.07, 0.1], { ...h, ink: pale, melt: 0.045 });
  m.pair(() => {
    m.egg([0.088, 1.07, 1.0], [0.062, 0.075, 0.085], { ...h, melt: 0.05 });
    m.egg([0.04, 1.045, 1.205], [0.045, 0.043, 0.045], { ...h, ink: pale, melt: 0.025 });
    m.limb([0.03, 1.2, 1.07], 0.03, [0.092, 1.185, 1.03], 0.028, { ...h, melt: 0.035 });
    m.egg([0.12, 1.255, 0.9], [0.05, 0.056, 0.028], { ...h, bone: [5, 6], melt: 0.03 });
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
    m.egg([0.063, 1.146, 1.07], [0.034, 0.025, 0.026], {
      ink: '#1a0d0a',
      kind: HARD,
      bone: 3,
      melt: 0.003,
      lean: 0.2,
    });
    m.egg([0.064, 1.146, 1.082], [0.023, 0.021, 0.02], { ink: '#e09a28', kind: HARD, bone: 3, melt: 0.002 });
    m.egg([0.066, 1.146, 1.1], [0.01, 0.012, 0.008], { ink: '#0c0504', kind: HARD, bone: 3, melt: 0.002 });
    m.egg([0.017, 1.093, 1.262], [0.026, 0.018, 0.018], { ink: dark, kind: HARD, bone: 3, melt: 0.01 });
  });
  yield* m.skin(0.012);
  m.pair(() => {
    m.tube([[0.036, 1.03, 1.2], [0.036, 1.0, 1.205], [0.034, 0.965, 1.2]], [0.012, 0.01, 0.001], { ink: '#f6ead0', kind: HARD, bone: 3, round: 6 }); // prettier-ignore
    m.tube([[0.028, 0.99, 1.2], [0.028, 1.02, 1.205], [0.027, 1.045, 1.2]], [0.01, 0.008, 0.001], { ink: '#f6ead0', kind: HARD, bone: 4, round: 6 }); // prettier-ignore
  });
  if (male) {
    // tufts in rings: short and light round the face, long and dark behind and below
    const r = random(12);
    for (const [n, R, z, long, back, k] of [
      [15, 0.125, 1.0, 0.13, 0.1, 0],
      [17, 0.15, 0.92, 0.2, 0.16, 1],
      [18, 0.17, 0.82, 0.27, 0.24, 2],
      [18, 0.2, 0.68, 0.3, 0.28, 3],
      [15, 0.21, 0.54, 0.26, 0.26, 3],
    ])
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5 * (k % 2) + (r() - 0.5) * 0.4) / n) * TAU,
          x = sin(t),
          y = cos(t),
          low = y < -0.2 ? 1.35 : 1,
          L = long * low * (0.85 + r() * 0.3),
          bone = k < 2 ? 3 : k < 3 ? 2 : 1,
          cy = 1.1 - 0.035 * k;
        if (k === 0 && y < -0.75) continue;
        m.tube(
          [
            [x * R * 0.8, cy + y * R * 0.85, z],
            [x * (R + L * 0.42), cy + y * (R + L * 0.42), z - back * 0.18],
            [x * (R + L * 0.78), cy + y * (R + L * 0.74) - 0.03, z - back * 0.6],
            [x * (R + L * 0.86), cy + y * (R + L * 0.95) - 0.08, z - back],
          ],
          [0.05, 0.062, 0.042, 0.003],
          { ink: maneInk[(k + (r() < 0.35 ? 1 : 0)) % 4], kind: FUR, bone, round: 6, thin: 0.35 },
        );
      }
  }
  m.tube(curve([[0, 0.96, -0.78], [0, 0.8, -0.98], [0, 0.52, -1.06], [0, 0.3, -1.12], [0, 0.26, -1.24]], 9), [0.036, 0.03, 0.026, 0.023, 0.021, 0.02, 0.019, 0.018, 0.016], { ink: tan, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  m.tube([[0, 0.29, -1.18], [0, 0.26, -1.26], [0, 0.29, -1.36]], [0.018, 0.045, 0.004], { ink: dark, kind: FUR, bone: 7, round: 6 }); // prettier-ignore
  return m.done();
}
export const model = (cell = 0.05) => beast(cell, true);
export const lioness = (cell = 0.05) => beast(cell, false);
const walk = walker({ stride: 0.42, bend: [0.5, 0.3, 0.1], nod: 0.05 });
// the jaw rests a little higher than it was built
export const pose = (turns, how) => {
  walk(turns, { ...how, open: (how.open ?? 0) - 0.13 });
  turns[9] -= 0.34 * (how.lift ?? 0);
  return turns;
};
