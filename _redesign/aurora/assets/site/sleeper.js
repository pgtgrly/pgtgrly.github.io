/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fox asleep: rolled up, his tail over his nose. He breathes, and one eye can open. And the lantern beside him.
import { forms } from './forms.js';

const { sin, cos, PI } = Math;
const R = 0.27;
// a place on the ring that he makes, seen from above: 0 is to the right, a quarter turn is towards you
const at = (turn, r, y) => {
  const a = turn * 2 * PI;
  return [cos(a) * r * 1.18, y, sin(a) * r];
};
const HEAD = [0.09, 0.285, 0.34];
export const EYE = [HEAD[0] - 0.066, HEAD[1] + 0.036, HEAD[2] + 0.1];

export function curled() {
  const all = [];
  const along = (list, fur) => {
    for (let i = 0; i < list.length - 1; i++) {
      const [ta, ra, ya, wa] = list[i],
        [tb, rb, yb, wb] = list[i + 1];
      const a = at(ta, ra, ya),
        b = at(tb, rb, yb);
      all.push({ a, b, r: [wa, wb], bone: 0, fur, comb: [(a[0] - b[0]) * 5, -0.35 * 1, (a[2] - b[2]) * 5] });
    }
  };
  // from the rump round the back to the shoulders and the neck
  along(
    [
      [-0.46, R * 0.8, 0.16, 0.13],
      [-0.36, R, 0.18, 0.165],
      [-0.25, R, 0.2, 0.172],
      [-0.13, R, 0.2, 0.165],
      [-0.02, R * 0.98, 0.19, 0.15],
      [0.08, R * 0.98, 0.18, 0.115],
    ].reverse(),
    0.08,
  );
  // the tail comes round in front and lies over the paws
  const tail = [
    [0.52, R * 1.08, 0.1, 0.05],
    [0.45, R * 1.3, 0.09, 0.07],
    [0.38, R * 1.44, 0.075, 0.08],
    [0.3, R * 1.52, 0.07, 0.082],
    [0.22, R * 1.5, 0.07, 0.074],
    [0.15, R * 1.36, 0.09, 0.05],
    [0.11, R * 1.34, 0.09, 0.012],
  ];
  along(tail, 0.08);
  // the head lies on it, the nose to the left
  const [x, y, z] = HEAD;
  const lump = (a, b, r, fur, comb) =>
    all.push({ a: [x + a[0], y + a[1], z + a[2]], b: [x + b[0], y + b[1], z + b[2]], r, bone: 0, fur, comb });
  lump([0.06, 0.03, -0.02], [-0.03, 0.012, 0.012], [0.1, 0.088], 0.022, [1, 0.3, -0.2]);
  lump([0.05, -0.03, 0.045], [-0.035, -0.036, 0.05], [0.058, 0.042], 0.045, [1, -0.3, 0.4]);
  lump([-0.08, -0.016, 0.03], [-0.205, -0.052, 0.075], [0.052, 0.024], 0.008, [1, 0.2, 0]);
  lump([0.05, 0.085, 0.055], [0.075, 0.235, 0.085], [0.054, 0.008], 0.014, [0.4, 1, 0]);
  lump([0.01, 0.095, -0.05], [0.0, 0.245, -0.075], [0.054, 0.008], 0.014, [0.4, 1, 0]);
  return all;
}

// bone 1 is the eye that opens, bone 2 the one that is shut
export function lids() {
  const f = forms(),
    [x, y, z] = HEAD,
    DARK = [0.012, 0.014, 0.022],
    e = EYE;
  f.ball(e, [0.024, 0.024, 0.016], { hue: DARK, gloss: 1.6, bone: 1, fine: 10 });
  f.ball([e[0] - 0.006, e[1] + 0.009, e[2] + 0.0135], 0.0064, {
    hue: [0.9, 1, 1],
    gloss: -1.2,
    bone: 1,
    fine: 6,
  });
  f.tube(
    [-1, -0.5, 0, 0.5, 1].map((k) => [
      e[0] + 0.032 * k,
      e[1] + 0.006 - 0.014 * (1 - k * k),
      e[2] + 0.013 - 0.008 * k * k,
    ]),
    0.0056,
    { hue: DARK, gloss: 0.2, bone: 2, fine: 6 },
  );
  f.ball([x - 0.224, y - 0.046, z + 0.084], [0.026, 0.022, 0.026], {
    hue: DARK,
    gloss: 1.1,
    bone: 0,
    fine: 9,
  });
  return f.done();
}

export function lantern() {
  const f = forms(),
    IRON = { hue: [0.05, 0.055, 0.065], gloss: 1 };
  f.ball([0, 0.03, 0], [0.105, 0.035, 0.105], { ...IRON, square: 0.7 });
  f.ball([0, 0.36, 0], [0.095, 0.05, 0.095], { ...IRON, square: 0.75 });
  f.rod([0, 0.38, 0], [0, 0.45, 0], 0.035, 0.028, IRON);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4 + 0.125) * 2 * PI;
    f.rod([cos(a) * 0.085, 0.05, sin(a) * 0.085], [cos(a) * 0.085, 0.34, sin(a) * 0.085], 0.009, 0.009, {
      ...IRON,
      fine: 6,
    });
  }
  f.tube(
    Array.from({ length: 11 }, (_, i) => [cos((i / 10) * PI) * 0.09, 0.38 + sin((i / 10) * PI) * 0.17, 0]),
    0.007,
    IRON,
  );
  f.ball([0, 0.17, 0], [0.032, 0.075, 0.032], { hue: [1, 0.72, 0.32], gloss: -2.2 });
  f.ball([0, 0.13, 0], [0.018, 0.035, 0.018], { hue: [1, 0.95, 0.8], gloss: -2.6 });
  return f.done();
}
