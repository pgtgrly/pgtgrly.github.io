/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, a robot: ivory enamel over dark teal joints, a small screen for a face, one ear that hangs, an orange collar, and a
// tail of bent wire. He has the bones of the fox, and not his grace.
import { forms } from './forms.js';
import { FEET, skeleton, standing, TAILS } from './gait.js';
import { add, cross, less, unit } from './rig.js';

export const DOG = {
  tall: 0.56,
  back: 0.44,
  neck: 0.13,
  head: 0.2,
  ears: 0.17,
  ear: [0.02, 0.1, 0.1],
  tail: 0.082,
  rump: [-0.13, 0.06],
  hang: [
    [0.01, -0.05, 0.115],
    [-0.0, -0.08, 0.115],
  ],
  legs: [
    [0.17, 0.18, 0.13, 0.06],
    [0.16, 0.16, 0.12, 0.06],
  ],
  sole: 0.045,
  hip: [-0.21, 0.51],
  shoulder: [0.22, 0.48],
  brush: { soft: 0.8, hang: 0.0, curve: -0.02 },
};
export const IVORY = [0.86, 0.82, 0.72],
  TEAL = [0.03, 0.17, 0.2],
  ORANGE = [0.95, 0.36, 0.07],
  GLASS = [0.012, 0.022, 0.04],
  LOOK = [0.62, 1, 0.93];
const DARK = [0.035, 0.05, 0.065],
  WIRE = [0.42, 0.45, 0.5];

export function dogAtRest() {
  const pose = standing(DOG, 0);
  pose[11] = pose[12] = 0;
  for (let i = 0; i < 4; i++) pose[FEET + i * 5 + 2] = (i % 2 ? -1 : 1) * 0.115;
  return skeleton(
    DOG,
    pose,
    Array.from({ length: TAILS }, () => [0, 0]),
  );
}

export function* dog(share) {
  const b = dogAtRest(),
    f = forms(share);
  // a frame on a bone: along it, up from it, and to his right
  const frame = (i) => {
    const [a, c, side] = b[i],
      x = unit(less(c, a)),
      y = unit(cross(side, x)),
      z = cross(x, y),
      l = Math.hypot(...less(c, a));
    const at = (t, up, out) => [0, 1, 2].map((k) => a[k] + x[k] * t * l + y[k] * up + z[k] * out);
    return { at, turn: [x, y, z] };
  };
  const box = (i, t, up, out, r, how) => {
    const { at, turn } = frame(i);
    f.ball(at(t, up, out), r, { bone: i, turn, square: 0.55, ...how });
  };
  const ivory = { hue: IVORY, gloss: 0.55 },
    teal = { hue: TEAL, gloss: 0.7 };
  // the trunk: two shells and a belt that lets him bend
  box(0, 0.15, -0.01, 0, [0.155, 0.128, 0.128], ivory);
  box(1, 0.7, -0.02, 0, [0.115, 0.104, 0.105], { ...teal, square: 0.7 });
  box(2, 1.05, -0.025, 0, [0.175, 0.142, 0.138], ivory);
  box(2, 1.0, 0.108, 0, [0.075, 0.02, 0.05], { ...teal, square: 0.5 }); // a lid on his back
  box(0, -0.75, 0.05, 0, [0.03, 0.034, 0.034], { hue: ORANGE, gloss: 0.6, square: 0.8 });
  yield;
  // the neck and the collar with its tag
  {
    const { at } = frame(4);
    f.rod(at(-0.2, 0, 0), at(0.9, 0, 0), 0.062, 0.056, { bone: 4, ...teal, fine: 14 });
    f.rod(at(0.22, 0, 0), at(0.5, 0, 0), 0.082, 0.082, { bone: 4, hue: ORANGE, gloss: 0.5, fine: 18 });
    f.ball(at(0.3, -0.1, 0), [0.024, 0.024, 0.012], { bone: 4, hue: [0.9, 0.7, 0.3], gloss: 1.2, fine: 8 });
  }
  // the head: a box, a dark screen round the front of it, and a small snout below
  box(5, 0.42, 0.03, 0, [0.13, 0.112, 0.125], { ...ivory, square: 0.5, fine: 18 });
  box(5, 0.72, 0.042, 0, [0.085, 0.082, 0.114], { hue: GLASS, gloss: 1.5, square: 0.5, fine: 18 });
  box(5, 1.02, -0.05, 0, [0.075, 0.042, 0.062], { ...ivory, square: 0.7 });
  box(5, 1.36, -0.032, 0, [0.017, 0.015, 0.022], { hue: DARK, gloss: 1.3, square: 0.9, fine: 8 });
  for (const s of [1, -1]) {
    // eyes go round the corner of the screen, so that they are seen from the side as well
    box(5, 1.1, 0.058, 0.052 * s, [0.0125, 0.034, 0.018], { hue: LOOK, gloss: -1.5, square: 0.8, fine: 10 });
    box(5, 0.88, 0.058, 0.111 * s, [0.018, 0.034, 0.0065], { hue: LOOK, gloss: -1.5, square: 0.8, fine: 10 });
    box(5, 0.38, 0.03, 0.124 * s, [0.036, 0.036, 0.014], { ...teal, square: 1, fine: 12 });
  }
  yield;
  // one ear stands, the other hangs
  {
    const up = frame(6);
    f.rod(up.at(0, 0, 0), up.at(0.95, 0, 0), 0.036, 0.013, { bone: 6, ...ivory, fine: 12 });
    const { at, turn } = frame(5);
    f.ball(at(0.3, 0.135, -0.105), [0.034, 0.024, 0.022], { bone: 5, turn, ...teal, fine: 10 });
    f.ball(at(0.24, 0.045, -0.15), [0.036, 0.098, 0.016], { bone: 5, turn, ...teal, square: 0.8, fine: 14 });
  }
  // the tail: wire that somebody has bent by hand, with a frayed end that glows
  const kinks = [0, 0.035, -0.03, 0.038, -0.034, 0.03, -0.036, 0.02, 0];
  for (let k = 0; k < TAILS; k++) {
    const { at } = frame(8 + k);
    f.rod(at(0, kinks[k], kinks[k] * 0.5), at(1, kinks[k + 1], kinks[k + 1] * 0.5), 0.0125, 0.0125, {
      bone: 8 + k,
      hue: WIRE,
      gloss: 1.2,
      fine: 7,
    });
  }
  {
    const { at } = frame(15);
    for (const [u, o] of [
      [0.05, 0.02],
      [-0.03, 0.045],
      [0.01, -0.05],
      [-0.06, -0.015],
    ])
      f.rod(at(0.95, 0, 0), at(1.75, u, o), 0.0055, 0.003, {
        bone: 15,
        hue: [0.75, 0.42, 0.2],
        gloss: 1,
        fine: 5,
      });
    f.ball(at(1.05, 0, 0), 0.026, { bone: 15, hue: ORANGE, gloss: -1.6, fine: 9 });
  }
  yield;
  // legs: shells over dark rods, and big soft feet
  for (let i = 0; i < 4; i++) {
    if (i === 2) yield;
    const k = 16 + i * 4,
      hind = i < 2;
    const [a, c, d, e] = [frame(k), frame(k + 1), frame(k + 2), frame(k + 3)];
    f.ball(a.at(0, 0, 0), [0.066, 0.066, 0.038], { bone: k, turn: a.turn, ...teal, fine: 12 });
    f.rod(a.at(0.08, 0, 0), a.at(0.92, 0, 0), hind ? 0.058 : 0.05, 0.036, { bone: k, ...ivory, fine: 12 });
    f.ball(a.at(1, 0, 0), 0.036, { bone: k, ...teal, fine: 10 });
    f.rod(c.at(0.15, 0, 0), c.at(0.9, 0, 0), 0.036, 0.029, { bone: k + 1, ...ivory, fine: 12 });
    f.ball(c.at(1, 0, 0), 0.03, { bone: k + 1, ...teal, fine: 9 });
    f.rod(d.at(0.05, 0, 0), d.at(0.85, 0, 0), 0.026, 0.03, { bone: k + 2, hue: DARK, gloss: 0.7, fine: 10 });
    f.ball(e.at(0.3, 0.004, 0), [0.062, 0.043, 0.05], {
      bone: k + 3,
      turn: e.turn,
      ...ivory,
      square: 0.75,
      fine: 12,
    });
    f.ball(e.at(0.3, -0.02, 0), [0.058, 0.026, 0.047], {
      bone: k + 3,
      turn: e.turn,
      hue: ORANGE,
      gloss: 0.3,
      square: 0.75,
      fine: 10,
    });
  }
  return f.done();
}
export const above = (p, y) => add(p, [0, 1, 0], y);
