/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fox: what he measures, the lumps under his coat, and the coat. An arctic fox in winter is mostly coat.
import { cross, less, unit } from './rig.js';
import { FEET, skeleton, standing, TAILS } from './gait.js';
import { forms } from './forms.js';

export const FOX = {
  tall: 0.57, // the middle of his back over the snow
  back: 0.54,
  neck: 0.15,
  head: 0.255,
  ears: 0.135,
  ear: [0.035, 0.075, 0.05], // from the end of the neck: forward, up, to the side
  tail: 0.112, // one piece of it
  rump: [-0.05, 0.03],
  hang: [
    [0.03, -0.05, 0.075],
    [-0.02, -0.1, 0.075],
  ],
  legs: [
    [0.185, 0.195, 0.16, 0.05],
    [0.165, 0.175, 0.115, 0.05],
  ],
  sole: 0.024,
  hip: [-0.24, 0.52],
  shoulder: [0.24, 0.47],
};
// how the tail lay when the coat was made
export const REST = Array.from({ length: TAILS }, () => [0, 0]);
const APART = 0.13; // and how far apart his feet stood, so that no hair of one leg grows on the other

export function atRest(who = FOX) {
  const pose = standing(who, 0);
  pose[11] = pose[12] = 0;
  for (let i = 0; i < 4; i++) pose[FEET + i * 5 + 2] = (i % 2 ? -1 : 1) * APART;
  return skeleton(who, pose, REST);
}

// a lump that sits on a bone: from part `t0` of it to part `t1`, `up` and `out` from its line
function on(bones, bone, t0, t1, r, more = {}) {
  const [a, b, side] = bones[bone],
    x = less(b, a),
    y = unit(cross(side, x)),
    up = more.up ?? [0, 0],
    out = more.out ?? [0, 0];
  const at = (t, i) => [0, 1, 2].map((k) => a[k] + x[k] * t + y[k] * up[i] + side[k] * out[i]);
  const back = more.lie ?? [-1, -0.55, 0];
  return { bone, a: at(t0, 0), b: at(t1, 1), r, comb: back, ...more };
}

export function lumps(who = FOX) {
  const b = atRest(who);
  const all = [
    // hips, belly, ribs, chest, with the ruff at the throat
    on(b, 0, 0.1, 0.8, [0.125, 0.12], { fur: 0.06, up: [-0.012, -0.015], flat: 0.88 }),
    on(b, 1, 0, 1, [0.118, 0.125], { fur: 0.068, up: [-0.022, -0.03], flat: 0.86 }),
    on(b, 2, 0, 1, [0.128, 0.142], { fur: 0.068, up: [-0.032, -0.036], flat: 0.84 }),
    on(b, 3, 0, 0.9, [0.144, 0.13], { fur: 0.072, up: [-0.038, -0.024], flat: 0.84, lie: [-1, -0.9, 0] }),
    on(b, 4, 0, 0.9, [0.116, 0.092], { fur: 0.075, up: [-0.022, 0], flat: 0.92, lie: [-1, -0.85, 0] }),
    // the head: a round skull, cheeks, a short nose
    on(b, 5, 0.1, 0.34, [0.088, 0.076], { fur: 0.03, up: [0.02, 0.012] }),
    on(b, 5, 0.06, 0.34, [0.062, 0.042], {
      fur: 0.055,
      up: [-0.03, -0.018],
      out: [0.058, 0.038],
      lie: [-1, -0.45, 0.5],
    }),
    on(b, 5, 0.06, 0.34, [0.062, 0.042], {
      fur: 0.055,
      up: [-0.03, -0.018],
      out: [-0.058, -0.038],
      lie: [-1, -0.45, -0.5],
    }),
    on(b, 5, 0.42, 0.95, [0.047, 0.018], { fur: 0.01, up: [-0.008, -0.016] }),
  ];
  for (const [bone, side] of [
    [6, 1],
    [7, -1],
  ]) {
    all.push(on(b, bone, 0, 0.92, [0.038, 0.008], { fur: 0.018, lie: [-0.5, 1, 0.3 * side] }));
  }
  const round = [0.036, 0.046, 0.06, 0.074, 0.082, 0.08, 0.066, 0.042, 0.008];
  for (let k = 0; k < TAILS; k++)
    all.push(
      on(b, 8 + k, 0, 1, [round[k], round[k + 1]], {
        fur: [0.05, 0.065, 0.085, 0.095, 0.1, 0.1, 0.1, 0.09][k],
        lie: [-1.3, -0.12, 0],
      }),
    );
  for (let i = 0; i < 4; i++) {
    const k = 16 + i * 4,
      hind = i < 2,
      side = i % 2 ? -1 : 1,
      down = { side, lie: [-0.35, -1, 0] };
    all.push(
      on(b, k, 0, 1, hind ? [0.086, 0.044] : [0.068, 0.038], { fur: 0.036, flat: 0.72, ...down }),
      on(b, k + 1, 0, 1, hind ? [0.042, 0.022] : [0.034, 0.024], { fur: 0.022, ...down }),
      on(b, k + 2, 0, 1, [0.022, 0.022], { fur: 0.016, ...down }),
      on(b, k + 3, 0, 1, [0.028, 0.02], { fur: 0.012, ...down }),
    );
  }
  return all;
}

// what is hard on him: the eyes, the nose, the dark inside of the ears
export function face(who = FOX) {
  const f = forms(),
    b = atRest(who),
    [a, , side] = b[5],
    x = unit(less(b[5][1], a)),
    y = cross(side, x);
  const at = (along, up, out) =>
    [0, 1, 2].map((k) => a[k] + x[k] * along * who.head + y[k] * up + side[k] * out);
  const DARK = [0.012, 0.014, 0.022];
  for (const s of [1, -1]) {
    f.ball(at(0.475, 0.027, 0.05 * s), [0.0165, 0.0155, 0.011], { hue: DARK, gloss: 1.6, bone: 5, fine: 10 });
    f.ball(at(0.505, 0.034, 0.0595 * s), 0.0036, { hue: [0.9, 1, 1], gloss: -1.1, bone: 5, fine: 5 });
  }
  f.ball(at(1.0, -0.012, 0), [0.017, 0.0135, 0.0165], { hue: DARK, gloss: 1.1, bone: 5, fine: 9 });
  return f.done();
}
