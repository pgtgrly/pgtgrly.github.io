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
const HEAD = [0.15, 0.2, 0.27];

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
    [0.38, R * 1.42, 0.09, 0.085],
    [0.3, R * 1.46, 0.09, 0.088],
    [0.22, R * 1.42, 0.09, 0.078],
    [0.15, R * 1.36, 0.09, 0.05],
    [0.11, R * 1.34, 0.09, 0.012],
  ];
  along(tail, 0.1);
  // the head lies on it, the nose to the left
  const [x, y, z] = HEAD;
  const lump = (a, b, r, fur, comb) =>
    all.push({ a: [x + a[0], y + a[1], z + a[2]], b: [x + b[0], y + b[1], z + b[2]], r, bone: 0, fur, comb });
  lump([0.05, 0.02, -0.01], [-0.03, 0.012, 0.015], [0.09, 0.082], 0.032, [1, 0.3, -0.2]);
  lump([0.03, -0.02, 0.055], [-0.04, -0.022, 0.05], [0.05, 0.036], 0.05, [1, -0.3, 0.4]);
  lump([-0.09, -0.012, 0.03], [-0.17, -0.04, 0.05], [0.042, 0.018], 0.01, [1, 0.2, 0]);
  lump([0.05, 0.08, 0.05], [0.075, 0.165, 0.075], [0.036, 0.008], 0.018, [0.4, 1, 0]);
  lump([0.04, 0.09, -0.05], [0.055, 0.175, -0.075], [0.036, 0.008], 0.018, [0.4, 1, 0]);
  return all;
}

// bone 1 is the eye that opens, bone 2 the one that is shut
export function lids() {
  const f = forms(),
    [x, y, z] = HEAD,
    DARK = [0.012, 0.014, 0.022];
  const e = [x - 0.062, y + 0.022, z + 0.098];
  f.ball(e, [0.0165, 0.0165, 0.012], { hue: DARK, gloss: 1.6, bone: 1, fine: 10 });
  f.ball([e[0] - 0.003, e[1] + 0.006, e[2] + 0.0105], 0.0042, {
    hue: [0.9, 1, 1],
    gloss: -1.2,
    bone: 1,
    fine: 6,
  });
  f.tube(
    [-1, -0.5, 0, 0.5, 1].map((k) => [
      e[0] + 0.021 * k,
      e[1] - 0.008 * (1 - k * k),
      e[2] + 0.011 - 0.005 * k * k,
    ]),
    0.0036,
    { hue: DARK, gloss: 0.2, bone: 2, fine: 6 },
  );
  f.ball([x - 0.186, y - 0.04, z + 0.054], [0.017, 0.0145, 0.018], {
    hue: DARK,
    gloss: 1.1,
    bone: 0,
    fine: 9,
  });
  return f.done();
}
export const EYE = [HEAD[0] - 0.062, HEAD[1] + 0.022, HEAD[2] + 0.098];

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
