/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, if they had been born here: a robot and his dog with hides of their own.
// The screens, the feelers and the wire of a tail are put on by the page; what is here is flesh.
import { smooth } from '../kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay, chain } from '../sdf.js';

const { abs, min, max } = Math;
// a block with round edges: h is half its size, r the rounding
const block = (x, y, z, hx, hy, hz, r) => {
  const a = abs(x) - hx + r,
    b = abs(y) - hy + r,
    c = abs(z) - hz + r;
  return len(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
};
const still = (o) => {
  o.scale = 1;
  o.hair = 0;
  o.comb[0] = 1;
  o.comb[1] = o.comb[2] = 0;
};
const set = (c, k) => {
  c[0] = k[0];
  c[1] = k[1];
  c[2] = k[2];
};

/* ---------- Botch: a big head that is mostly a screen, a round tummy, short legs. He looks along +z ---------- */
export const BOTCH = {
  screen: { at: [0, 0.6, 0.55], half: [0.68, 0.43] },
  root: [0.3, 1.24, 0], // where the feeler grows
  arm: [0.47, -0.27, 0],
  neck: [0, -0.12, 0],
  foot: -1.42,
};
const ARM = [
  [0.47, -0.27, 0, 0.16],
  [0.8, -0.58, 0.05, 0.135],
  [0.9, -0.92, 0.2, 0.12],
];
const armOf = (X, y, z) =>
    smin(chain(X, y, z, ARM), egg(X - 0.91, y + 1.02, z - 0.24, 0.17, 0.18, 0.18), 0.06), // down to the mitten
  tummyOf = (x, y, z) => egg(x, y + 0.66, z, 0.53, 0.56, 0.45);
export const botch = {
  lo: [-1.45, -1.55, -0.85],
  hi: [1.45, 1.45, 0.95],
  cell: 0.04,
  wave: 0.3,
  ao: 0.3,
  hairs: 0,
  grows: 2.8,
  f(x, y, z) {
    const X = abs(x),
      S = BOTCH.screen;
    let d = block(x, y - 0.6, z, 0.97, 0.69, 0.62, 0.44);
    d = smin(d, egg(X, y - 0.66, z, 0.98, 0.62, 0.64), 0.12);
    d = smin(d, egg(X - 1.04, y - 0.6, z, 0.17, 0.27, 0.27), 0.06); // ears
    d = smax(d, -egg(X - 1.24, y - 0.6, z, 0.1, 0.14, 0.14), 0.05);
    d = smax(d, -block(x, y - S.at[1], z - 0.72, S.half[0], S.half[1], 0.2, 0.2), 0.07); // a dent for the screen
    d = smin(d, bone(x, y, z, 0, 0, 0, 0, -0.3, 0, 0.24, 0.26), 0.12);
    d = smin(d, tummyOf(x, y, z), 0.14);
    d = smin(d, armOf(X, y, z), 0.05);
    d = smin(d, bone(X, y, z, 0.24, -1.0, 0, 0.3, -1.2, 0.02, 0.2, 0.19), 0.07);
    return smin(d, max(egg(X - 0.31, y + 1.3, z - 0.1, 0.27, 0.2, 0.36), -y + BOTCH.foot), 0.06);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x),
      c = o.c,
      S = BOTCH.screen;
    set(c, lin('#ffe9c4'));
    const tummy = smooth(0.4, 0.3, len(x, (y + 0.68) * 0.95, 0)) * smooth(0.1, 0.3, z),
      hole = smooth(0.08, 0.0, block(x, y - S.at[1], 0, S.half[0], S.half[1], 1, 0.2)) * smooth(0.3, 0.45, z),
      ear = smooth(1.02, 1.09, X) * smooth(0.0, 0.1, y - 0.2),
      sole = smooth(-1.3, -1.36, y);
    lay(c, lin('#fff6e0'), tummy);
    lay(c, lin('#111215'), hole);
    lay(c, lin('#ffb84a'), ear);
    lay(c, lin('#3b3e47'), sole);
    o.mask = (1 - tummy) * (1 - hole) * (1 - ear) * (1 - sole);
    o.rough = 0.42;
    still(o);
    o.w[0] = smooth(-0.24, -0.08, y) * smooth(0.95, 0.75, X * smooth(0.1, -0.1, y));
    // what is nearer to the arm than to the rest of him goes with it
    const rest = min(tummyOf(x, y, z), bone(X, y, z, 0.24, -1.0, 0, 0.3, -1.2, 0.02, 0.2, 0.19)),
      arm = smooth(-0.02, 0.09, rest - armOf(X, y, z)) * smooth(0.0, -0.08, y);
    o.w[1] = x > 0 ? arm : 0;
    o.w[2] = x < 0 ? arm : 0;
    o.w[3] = 1;
  },
  grain: () => 0,
};

/* ---------- Fetch, sitting, his nose along +x ---------- */
export const FETCH = {
  neck: [0.2, 0.2, 0],
  head: [0.42, 0.78, 0],
  screen: { at: [0.8, 0.9, 0], half: [0.3, 0.24] }, // across, up
  nose: [1.33, 0.66, 0],
  root: [0.4, 1.2, 0],
  tail: [-0.82, -0.86, 0],
  ear: [0.26, 1.02, 0.42],
  foot: -1.42,
};
const HAUNCH = [
    [-0.4, -0.78, 0, 0.5],
    [-0.12, -0.36, 0, 0.42],
    [0.12, 0.0, 0, 0.32],
  ],
  FORELEG = [
    [0.18, -0.3, 0.2, 0.17],
    [0.3, -0.8, 0.22, 0.12],
    [0.32, -1.26, 0.22, 0.11],
  ];
export const dog = {
  lo: [-1.05, -1.5, -0.85],
  hi: [1.5, 1.65, 0.85],
  cell: 0.036,
  wave: 0.34,
  ao: 0.3,
  hairs: 0,
  grows: 2.8,
  // the plus on his hip is part of the pattern: the reaction is held there and has to live around it
  hold(x, y, z) {
    if (abs(z) < 0.3) return 0;
    const a = abs(x + 0.36),
      b = abs(y + 0.86),
      plus = min(max(a - 0.065, b - 0.19), max(a - 0.19, b - 0.065));
    return plus < 0 ? 0.44 : plus < 0.09 ? -0.75 : 0;
  },
  f(x, y, z) {
    const Z = abs(z);
    let d = chain(x, y, z, HAUNCH);
    d = smin(d, egg(x + 0.32, y + 0.94, Z - 0.34, 0.44, 0.4, 0.2), 0.08); // thighs
    d = smin(d, egg(x - 0.08, y + 1.31, Z - 0.42, 0.34, 0.12, 0.14), 0.05);
    d = smin(d, chain(x, y, Z, FORELEG), 0.08);
    d = smin(d, egg(x - 0.42, y + 1.33, Z - 0.22, 0.22, 0.12, 0.15), 0.05);
    d = smin(d, bone(x, y, z, 0.12, 0.0, 0, 0.34, 0.5, 0, 0.27, 0.27), 0.1);
    let h = block(x - 0.42, y - 0.82, z, 0.44, 0.42, 0.44, 0.27);
    h = smin(h, bone(x, y, z, 0.66, 0.62, 0, 1.14, 0.55, 0, 0.27, 0.17), 0.12); // snout
    h = smin(h, bone(x, y, z, 0.6, 0.42, 0, 1.06, 0.4, 0, 0.18, 0.1), 0.06); // jaw
    h = smax(h, -block(x - 0.93, y - 0.92, z, 0.14, 0.25, 0.31, 0.1), 0.05);
    h = smin(h, egg(x - 0.2, y - 1.28, z + 0.27, 0.13, 0.3, 0.17), 0.08); // one ear up
    h = smax(h, -egg(x - 0.32, y - 1.32, z + 0.27, 0.07, 0.2, 0.1), 0.04);
    h = smin(h, egg(x - 0.2, y - 0.76, z - 0.5, 0.2, 0.42, 0.1), 0.05); // and one that never stood
    return max(smin(d, h, 0.06), -y + FETCH.foot);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const c = o.c,
      TEAL = lin('#0e5f5a');
    set(c, lin('#fbf3dd'));
    const flop = smooth(0.08, 0.0, egg(x - 0.2, y - 0.76, z - 0.52, 0.2, 0.42, 0.1)) * smooth(0.42, 0.47, z),
      up = smooth(1.2, 1.32, y),
      hole =
        smooth(0.05, 0.0, block(0, y - 0.92, z, 1, 0.25, 0.31, 0.1)) *
        smooth(0.72, 0.78, x) *
        smooth(0.62, 0.7, y),
      snout = smooth(0.84, 1.0, x) * smooth(0.72, 0.66, y),
      belly =
        smooth(0.1, 0.3, x + (y + 0.6) * 0.4) *
        smooth(-0.05, -0.2, y) *
        smooth(-1.1, -0.95, y) *
        smooth(0.2, 0.1, abs(z));
    lay(c, TEAL, max(flop, up, belly));
    lay(c, lin('#111215'), hole);
    o.mask = (1 - max(flop, up)) * (1 - hole) * (1 - snout) * (1 - belly) * smooth(-1.34, -1.24, y);
    o.rough = 0.44;
    still(o);
    o.w[0] = smooth(0.12, 0.42, y + (x - 0.3) * 0.25);
    o.w[1] = flop;
    o.w[2] = smooth(-0.3, -0.9, y) * smooth(0.12, 0.02, x) * 0;
    o.w[3] = 1;
  },
  grain: () => 0,
};
