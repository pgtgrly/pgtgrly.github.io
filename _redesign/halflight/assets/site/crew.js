/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as the square has them: enamelled tin, hatched on the drawn side and painted on the other.
// Each maker returns { bones, pose }. bones[0] is the body; pose(F, t, k) gives where every part is, k being how pleased they are.
import { M } from './gl.js';
import { MAT } from './make.js';
const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  ORANGE = '#f08a35',
  YELLOW = '#f4cf72',
  TEAL = '#3aa39b',
  CREAM = '#f8f4e8',
  STEEL = '#8d9aa3',
  NIGHT = '#17305a';
const SKIN = { mat: MAT.skin, ink: { gap: 0.035, span: 0.7, layers: 2 }, paint: { size: 0.1 } },
  SMALL = { mat: MAT.skin, ink: { gap: 0.03, span: 0.8, layers: 1 }, paint: { size: 0.05 } };
// a ring lying flat, at a height
const ring = (y, x, z = x, dx = 0, dz = 0) => ({ p: [dx, y, dz], x, z, f: Z, s: X });
// a tin with soft edges: half its width, height and depth, about a middle
const tin = (mk, [x, y, z], w, h, d, col, o = {}) =>
  mk.loft(
    [
      [-1, 0.84],
      [-0.8, 1],
      [0.8, 1],
      [1, 0.84],
    ].map(([u, k]) => ring(y + u * h, w * k, d * k, x, z)),
    { col, n: 20, sq: 1.1, ...SKIN, ...o },
  );
// a flat piece on the front of something
const plate = (mk, [x, y, z], w, h, col, o = {}) =>
  mk.loft(
    [
      [-0.012, 0.98],
      [0.006, 1],
      [0.014, 0.9],
    ].map(([u, k]) => ({ p: [x, y, z + u], x: w * k, z: h * k, f: Y, s: X })),
    { col, n: 18, sq: 1.1, mat: MAT.skin, ink: null, paint: { size: 0.05 }, ...o },
  );
const bead = (mk, [x, y, z], r, col, o = {}) =>
  mk.loft(
    [
      [-1, 0.12],
      [-0.7, 0.72],
      [0, 1],
      [0.7, 0.72],
      [1, 0.12],
    ].map(([u, k]) => ring(y + u * r, r * k, r * k, x, z)),
    { col, n: 12, ...SMALL, ...o },
  );
const eyes = (mk, y, z, gap, w, h) => {
  for (const s of [-1, 1]) plate(mk, [s * gap, y, z], w, h, '#ffffff', { sq: 0, paint: { size: 0.03 } });
};

export function fetch(mk, bone) {
  const bones = [bone()];
  for (const [x, z] of [
    [-0.1, 0.12],
    [0.1, 0.12],
    [-0.1, -0.2],
    [0.1, -0.2],
  ])
    mk.loft(
      [ring(0, 0.055, 0.065, x, z + 0.015), ring(0.05, 0.05, 0.055, x, z), ring(0.2, 0.045, 0.045, x, z)],
      {
        col: z > 0 ? CREAM : TEAL,
        n: 10,
        ...SMALL,
      },
    );
  tin(mk, [0, 0.25, -0.05], 0.155, 0.11, 0.23, TEAL);
  tin(mk, [0, 0.27, 0.17], 0.1, 0.085, 0.03, CREAM, SMALL);
  bones.push(bone()); // the head, about the neck
  mk.loft([ring(-0.025, 0.115, 0.105), ring(0.02, 0.115, 0.105)], { col: '#d9542b', n: 16, ...SMALL });
  bead(mk, [0, -0.03, 0.12], 0.032, YELLOW);
  tin(mk, [0, 0.16, 0.03], 0.21, 0.145, 0.16, CREAM);
  plate(mk, [0, 0.19, 0.185], 0.165, 0.088, '#1b2230', { mat: MAT.black, paint: null });
  eyes(mk, 0.2, 0.202, 0.066, 0.026, 0.05);
  tin(mk, [0, 0.085, 0.2], 0.092, 0.052, 0.055, CREAM, SMALL);
  bead(mk, [0, 0.128, 0.245], 0.03, NIGHT, { ink: null });
  mk.pipe(
    [
      [0, 0.3, 0],
      [0.01, 0.37, 0],
    ],
    0.01,
    { col: STEEL, mat: MAT.metal, n: 6, ink: null, paint: null },
  );
  bead(mk, [0.012, 0.395, 0], 0.03, ORANGE);
  for (const s of [-1, 1]) {
    bones.push(bone()); // an ear, about where it hangs from
    mk.loft(
      [
        ring(-0.21, 0.02, 0.045, s * 0.015),
        ring(-0.16, 0.036, 0.085, s * 0.012),
        ring(-0.06, 0.034, 0.075),
        ring(0.01, 0.018, 0.045),
      ],
      { col: TEAL, n: 10, ...SMALL },
    );
  }
  bones.push(bone()); // the tail
  mk.pipe(
    [
      [0, 0, 0],
      [0, 0.06, -0.07],
      [0, 0.15, -0.09],
      [0, 0.23, -0.06],
    ],
    [0.03, 0.026, 0.022, 0.012],
    { col: CREAM, n: 8, ...SMALL },
  );
  return {
    bones,
    pose(F, t, k) {
      const head = M.all(
        F,
        M.at(0, 0.36, 0.14),
        M.ry(0.2 * Math.sin(t * 0.7)),
        M.rz(0.09 * Math.sin(t * 0.9)),
      );
      return [
        F,
        head,
        ...[-1, 1].map((s) =>
          M.all(head, M.at(s * 0.215, 0.27, 0.02), M.rz(s * (0.14 + k * 0.5 * Math.abs(Math.sin(t * 8))))),
        ),
        M.all(F, M.at(0, 0.31, -0.25), M.rz(Math.sin(t * (6 + k * 9)) * 0.5)),
      ];
    },
  };
}

export function botch(mk, bone) {
  const bones = [bone()];
  for (const s of [-1, 1]) {
    mk.loft(
      [
        ring(0, 0.092, 0.125, s * 0.12, 0.03),
        ring(0.06, 0.09, 0.115, s * 0.12, 0.02),
        ring(0.105, 0.05, 0.06, s * 0.12, 0),
      ],
      { col: ORANGE, n: 14, sq: 0.5, ...SMALL },
    );
    mk.loft([ring(0.09, 0.034, 0.034, s * 0.115), ring(0.24, 0.034, 0.034, s * 0.11)], {
      col: STEEL,
      n: 8,
      ...SMALL,
      mat: MAT.metal,
    });
  }
  tin(mk, [0, 0.37, 0], 0.195, 0.16, 0.145, ORANGE);
  plate(mk, [0, 0.38, 0.146], 0.088, 0.088, YELLOW, { sq: 0 });
  mk.loft([ring(0.52, 0.07, 0.07), ring(0.58, 0.07, 0.07)], { col: STEEL, n: 12, ...SMALL, mat: MAT.metal });
  bones.push(bone()); // the head
  tin(mk, [0, 0.2, 0], 0.31, 0.195, 0.2, ORANGE);
  plate(mk, [0, 0.2, 0.2], 0.25, 0.14, '#1b2230', { mat: MAT.black, paint: null });
  eyes(mk, 0.21, 0.217, 0.098, 0.036, 0.074);
  mk.pipe(
    [
      [-0.045, 0.115, 0.217],
      [0, 0.105, 0.217],
      [0.045, 0.115, 0.217],
    ],
    0.009,
    { col: '#ffffff', mat: MAT.skin, n: 5, ink: null, paint: null },
  );
  for (const s of [-1, 1])
    mk.loft(
      [
        [0, 0.8],
        [0.03, 1],
        [0.055, 0.8],
      ].map(([u, k]) => ({ p: [s * (0.3 + u), 0.2, 0], x: 0.1 * k, z: 0.1 * k, f: Y, s: Z })),
      { col: STEEL, n: 14, ...SMALL, mat: MAT.metal },
    );
  mk.pipe(
    [
      [0.03, 0.38, 0],
      [0.04, 0.47, 0],
      [0.12, 0.52, 0],
    ],
    0.012,
    { col: STEEL, mat: MAT.metal, n: 6, ink: null, paint: null },
  );
  bead(mk, [0.145, 0.53, 0], 0.04, YELLOW);
  for (let i = 0; i < 2; i++) {
    bones.push(bone()); // an arm, about its shoulder
    mk.pipe(
      [
        [0, 0, 0],
        [0, -0.12, 0.02],
        [0, -0.24, 0.07],
      ],
      [0.042, 0.036, 0.034],
      { col: ORANGE, n: 9, ...SMALL },
    );
    bead(mk, [0, -0.27, 0.085], 0.056, YELLOW);
  }
  return {
    bones,
    pose(F, t, k) {
      return [
        F,
        M.all(
          F,
          M.at(0, 0.57, 0),
          M.ry(0.16 * Math.sin(t * 0.5 + 1)),
          M.rz(-0.06 + 0.05 * Math.sin(t * 0.8)),
        ),
        // one hand waves, the other keeps hold of the cart
        M.all(
          F,
          M.at(-0.215, 0.47, 0),
          M.rz(-(k ? 2.3 + Math.sin(t * 14) * 0.35 : 0.25 + 0.1 * Math.sin(t * 1.6))),
        ),
        M.all(F, M.at(0.215, 0.47, 0), M.rz(0.95), M.rx(-0.35)),
      ];
    },
  };
}
