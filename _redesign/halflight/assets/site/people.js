/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People, built like dolls: solid parts on joints, so that a pencil line drawn on a sleeve stays on that sleeve.
import { M, TAU, PI } from './gl.js';
import { MAT } from './make.js';
const ring = (y, x, z = x, dx = 0, dz = 0) => ({ p: [dx, y, dz], x, z, f: [0, 0, 1], s: [1, 0, 0] });
export function person(mk, draw, o = {}) {
  const {
      coat = '#4a5a6a',
      skirt = null,
      legs = '#3a3530',
      skin = '#c89a78',
      hair = '#3a2a20',
      hat = null,
      shoes = '#2a2320',
      long = 0.42,
      beard = false,
      bag = null,
      bun = false,
      scarf = null,
      tall = 1.72,
      wide = 1,
      sleeve = coat,
      bare = false,
      apron = null,
    } = o,
    k = tall / 1.72,
    B = {},
    bone = (n) => {
      B[n] = mk.bones = (mk.bones || 0) + 1;
      mk.bone = B[n];
      mk.with[B[n]] = B.hip; // one person, however many parts
    };
  const cl = { mat: MAT.cloth, n: 12, sq: 0.1, paint: { size: 0.13 } },
    limb = (P, c, m = MAT.cloth, e = {}) =>
      mk.loft(P, {
        col: c,
        mat: m,
        n: 9,
        ink: { gap: 0.035, span: 1.25, layers: 2, along: 3 },
        paint: { size: 0.1 },
        ...e,
      }),
    W = wide;
  bone('hip');
  if (skirt)
    mk.loft(
      [
        ring(-long - 0.22, 0.25 * W, 0.22),
        ring(-long * 0.8, 0.235 * W, 0.2),
        ring(-0.25, 0.2 * W, 0.16),
        ring(-0.06, 0.175 * W, 0.135),
        ring(0.12, 0.14 * W, 0.11),
      ],
      { col: skirt, ...cl, cap: true, ink: { gap: 0.05, along: 16, layers: 2, span: 0.9 }, dark: 0.08 },
    );
  else
    mk.loft([ring(-0.12, 0.15 * W, 0.115), ring(0, 0.168 * W, 0.125), ring(0.13, 0.15 * W, 0.115)], {
      col: legs,
      ...cl,
    });
  if (!skirt && long > 0.1)
    mk.loft(
      [
        ring(-long, 0.205 * W, 0.165, 0, 0.005),
        ring(-long * 0.55, 0.195 * W, 0.152),
        ring(-0.08, 0.178 * W, 0.135),
        ring(0.13, 0.152 * W, 0.12),
      ],
      { col: coat, ...cl, cap: true, ink: { gap: 0.05, along: 14, layers: 2, span: 0.9 }, dark: 0.05 },
    );
  bone('chest');
  mk.loft(
    [
      ring(-0.02, 0.148 * W, 0.118),
      ring(0.1, 0.158 * W, 0.125),
      ring(0.24, 0.182 * W, 0.135),
      ring(0.335, 0.186 * W, 0.118),
      ring(0.385, 0.15 * W, 0.095),
      ring(0.425, 0.07, 0.068, 0, -0.006),
    ],
    { col: coat, ...cl, ink: { gap: 0.05, along: 12, layers: 2, span: 0.95 } },
  );
  if (coat && !bare) {
    for (const s of [-1, 1])
      mk.line([s * 0.055, 0.4, 0.075], [s * 0.035, 0.3, 0.128], [0, 0.2, 0.136], [0, 0.2, 1], {
        wide: 1.6,
        kind: 1,
      });
    mk.line([0, 0.2, 0.137], [0.004, 0.1, 0.128], [0, -0.02, 0.121], [0, 0, 1], { wide: 1.4, kind: 1 });
    for (let i = 0; i < 3; i++)
      mk.line(
        [0.028, 0.16 - i * 0.07, 0.137],
        [0.036, 0.165 - i * 0.07, 0.137],
        [0.03, 0.172 - i * 0.07, 0.137],
        [0, 0, 1],
        { wide: 1.9, kind: 1 },
      );
  }
  if (scarf)
    mk.loft([ring(0.375, 0.098, 0.092), ring(0.415, 0.102, 0.096), ring(0.45, 0.078, 0.078)], {
      col: scarf,
      ...cl,
      n: 10,
      ink: { gap: 0.03, along: 6 },
    }).loft(
      [
        ring(0.08, 0.034, 0.012, 0.05, 0.148),
        ring(0.25, 0.038, 0.014, 0.05, 0.148),
        ring(0.4, 0.03, 0.02, 0.04, 0.09),
      ],
      { col: scarf, ...cl, n: 7, ink: { gap: 0.03, along: 4 } },
    );
  if (apron)
    mk.loft(
      [
        ring(-0.5, 0.155, 0.05, 0, 0.11),
        ring(-0.2, 0.15, 0.06, 0, 0.098),
        ring(0.05, 0.13, 0.05, 0, 0.1),
        ring(0.26, 0.1, 0.03, 0, 0.118),
      ],
      { col: apron, ...cl, ink: { gap: 0.05, along: 9 } },
    );
  bone('head');
  limb([ring(-0.1, 0.054, 0.056, 0, -0.012), ring(0.02, 0.05, 0.054, 0, -0.004)], skin, MAT.skin, {
    cap: false,
  });
  mk.loft(
    [
      ring(-0.015, 0.022, 0.028, 0, 0.045),
      ring(0.004, 0.045, 0.056, 0, 0.024),
      ring(0.045, 0.063, 0.078, 0, 0.01),
      ring(0.1, 0.073, 0.092, 0, 0.002),
      ring(0.155, 0.075, 0.094, 0, -0.004),
      ring(0.205, 0.062, 0.078, 0, -0.008),
      ring(0.235, 0.033, 0.043, 0, -0.01),
      ring(0.243, 0.008, 0.01, 0, -0.01),
    ],
    { col: skin, mat: MAT.skin, n: 14, ink: { gap: 0.026, span: 0.7, layers: 2 }, paint: { size: 0.06 } },
  );
  mk.loft(
    [
      ring(0.068, 0.011, 0.012, 0, 0.086),
      ring(0.085, 0.013, 0.022, 0, 0.089),
      ring(0.125, 0.007, 0.008, 0, 0.089),
    ],
    { col: skin, mat: MAT.skin, n: 6, ink: null, paint: { size: 0.03 } },
  ); // nose
  for (const s of [-1, 1]) {
    mk.loft(
      [
        ring(0.075, 0.006, 0.012, s * 0.075, -0.006),
        ring(0.1, 0.01, 0.02, s * 0.077, -0.006),
        ring(0.13, 0.007, 0.015, s * 0.077, -0.008),
      ],
      { col: skin, mat: MAT.skin, n: 6, ink: null, paint: null },
    );
    mk.line(
      [s * 0.044, 0.122, 0.074],
      [s * 0.028, 0.129, 0.082],
      [s * 0.013, 0.122, 0.087],
      [s * 0.3, 0, 1],
      { wide: 1.8, kind: 1 },
    );
    mk.line(
      [s * 0.038, 0.108, 0.076],
      [s * 0.028, 0.106, 0.082],
      [s * 0.018, 0.108, 0.085],
      [s * 0.3, 0, 1],
      { wide: 2.2, kind: 1 },
    );
  }
  mk.line([-0.018, 0.045, 0.082], [0, 0.041, 0.086], [0.018, 0.045, 0.082], [0, 0, 1], {
    wide: 1.5,
    kind: 1,
  });
  mk.loft(
    [
      ring(bun ? 0.06 : 0.05, 0.069, 0.06, 0, -0.044),
      ring(0.1, 0.082, 0.078, 0, -0.03),
      ring(0.16, 0.085, 0.092, 0, -0.02),
      ring(0.212, 0.073, 0.084, 0, -0.016),
      ring(0.25, 0.042, 0.052, 0, -0.014),
      ring(0.262, 0.01, 0.012, 0, -0.014),
    ],
    {
      col: hair,
      mat: MAT.hair,
      n: 13,
      ink: { gap: 0.02, span: 0.8, along: 26, layers: 2 },
      paint: { size: 0.05 },
      dark: 0.1,
    },
  );
  if (bun)
    mk.loft(
      [
        ring(0.13, 0.02, 0.02, 0, -0.125),
        ring(0.16, 0.045, 0.04, 0, -0.128),
        ring(0.2, 0.045, 0.04, 0, -0.124),
        ring(0.23, 0.02, 0.02, 0, -0.115),
      ],
      { col: hair, mat: MAT.hair, n: 9, ink: { gap: 0.016, along: 9 } },
    );
  if (beard)
    mk.loft(
      [
        ring(-0.05, 0.02, 0.022, 0, 0.062),
        ring(-0.01, 0.046, 0.045, 0, 0.045),
        ring(0.035, 0.062, 0.058, 0, 0.034),
        ring(0.055, 0.06, 0.045, 0, 0.036),
      ],
      { col: beard, mat: MAT.hair, n: 10, ink: { gap: 0.018, along: 14 } },
    );
  if (hat) {
    const b = hat.brim || 0.15;
    mk.loft([ring(0.178, b, b * 1.08), ring(0.186, b * 1.02, b * 1.1), ring(0.193, b, b * 1.08)], {
      col: hat.col,
      mat: hat.straw ? MAT.wood : MAT.cloth,
      n: 18,
      ink: { gap: 0.01, span: 0.6 },
      paint: { size: 0.07 },
    })
      .loft(
        [
          ring(0.185, 0.086, 0.102),
          ring(0.23, 0.084, 0.1),
          ring(0.285, 0.074, 0.092),
          ring(0.305, 0.055, 0.075),
          ring(0.3, 0.01, 0.012),
        ],
        {
          col: hat.col,
          mat: hat.straw ? MAT.wood : MAT.cloth,
          n: 14,
          ink: { gap: 0.024, span: 0.8, along: 6 },
          paint: { size: 0.06 },
        },
      )
      .loft([ring(0.192, 0.0885, 0.105), ring(0.222, 0.0875, 0.104)], {
        col: hat.band || '#2a2220',
        mat: MAT.cloth,
        n: 14,
        cap: false,
        ink: { gap: 0.012 },
        paint: null,
      });
    mk.only = 1;
    mk.pipe(
      [
        [0.085, 0.21, 0.03],
        [0.12, 0.29, 0.02],
        [0.135, 0.4, 0.035],
      ],
      0.004,
      { col: '#dddddd', n: 5, ink: null, paint: null },
    );
    for (let i = 0; i < 6; i++) {
      mk.turned(
        0,
        0,
        0,
        [
          [-0.03, 0.004],
          [0, 0.022, 0.009],
          [0.03, 0.004],
        ].map((q) => q),
        { col: '#eeeeee', mat: 9, n: 7, ink: null, paint: null },
      );
    }
    mk.only = 0;
  } // only in the drawing does anybody wear a flower
  for (const s of ['L', 'R']) {
    bone('arm' + s);
    limb(
      [
        ring(-0.285, 0.04),
        ring(-0.2, 0.046),
        ring(-0.08, 0.054),
        ring(0, 0.058),
        ring(0.03, 0.045),
        ring(0.045, 0.012),
      ],
      sleeve,
    );
    bone('fore' + s);
    limb([ring(-0.235, 0.034), ring(-0.12, 0.04), ring(0, 0.043), ring(0.02, 0.03)], sleeve);
    limb(
      [
        ring(-0.345, 0.012, 0.022),
        ring(-0.3, 0.018, 0.036),
        ring(-0.26, 0.019, 0.034),
        ring(-0.225, 0.021, 0.026),
      ],
      skin,
      MAT.skin,
      { ink: { gap: 0.03, layers: 1 }, paint: { size: 0.06 } },
    );
    if (bag && s === 'R')
      mk.box(-0.05, -0.74, -0.17, 0.1, 0.3, 0.34, { col: bag, mat: MAT.cloth, wide: 1.6 }).pipe(
        [
          [0, -0.44, -0.1],
          [0, -0.34, -0.04],
          [0, -0.34, 0.04],
          [0, -0.44, 0.1],
        ],
        0.009,
        { col: bag, ink: null, paint: null },
      );
  }
  for (const s of ['L', 'R']) {
    bone('leg' + s);
    limb([ring(-0.44, 0.062), ring(-0.25, 0.074), ring(-0.06, 0.088, 0.098), ring(0.04, 0.075, 0.085)], legs);
    bone('shin' + s);
    limb(
      [
        ring(-0.415, 0.047, 0.055),
        ring(-0.3, 0.055, 0.06),
        ring(-0.12, 0.064, 0.068, 0, -0.008),
        ring(0.02, 0.06, 0.062),
      ],
      legs,
    );
    bone('foot' + s);
    mk.loft(
      [
        { p: [0, -0.035, -0.075], x: 0.03, z: 0.032, f: [0, 1, 0], s: [1, 0, 0] },
        { p: [0, -0.02, -0.05], x: 0.042, z: 0.05, f: [0, 1, 0], s: [1, 0, 0] },
        { p: [0, -0.03, 0.02], x: 0.044, z: 0.046, f: [0, 1, 0], s: [1, 0, 0] },
        { p: [0, -0.045, 0.11], x: 0.044, z: 0.028, f: [0, 1, 0], s: [1, 0, 0] },
        { p: [0, -0.052, 0.17], x: 0.028, z: 0.018, f: [0, 1, 0], s: [1, 0, 0] },
      ],
      { col: shoes, mat: MAT.black, n: 9, ink: { gap: 0.03, layers: 2 }, paint: { size: 0.07 } },
    );
  }
  mk.bone = 0;
  const S = M.size(k),
    J = (m, x, y, z) => M.mul(m, M.at(x, y, z)),
    R = (m, a, b, c) => {
      let q = m;
      if (c) q = M.mul(q, M.rz(c));
      if (b) q = M.mul(q, M.ry(b));
      if (a) q = M.mul(q, M.rx(a));
      return q;
    };
  // q: how each joint is bent. Everything defaults to standing at ease
  const set = (x, y, z, turn, q = {}) => {
    const {
      hip = 0.93,
      lean = 0,
      sway = 0,
      twist = 0,
      head = [0, 0, 0],
      armL = [0.05, 0.1],
      armR = [0.05, 0.1],
      elbL = 0.22,
      elbR = 0.22,
      legL = [0, 0.03],
      legR = [0, 0.03],
      kneeL = 0,
      kneeR = 0,
      footL = 0,
      footR = 0,
      foreL = 0,
      foreR = 0,
    } = q;
    const root = M.all(M.at(x, y, z), M.ry(turn), S),
      h = R(J(root, 0, hip, 0), lean * 0.3, 0, sway),
      c = R(J(h, 0, 0.11, 0), lean * 0.7, twist, -sway * 1.6),
      hd = R(J(c, 0, 0.47, 0.0), head[0], head[1], head[2]);
    draw.bone(B.hip, h);
    draw.bone(B.chest, c);
    draw.bone(B.head, hd);
    for (const [s, k2, a, e, l, n, f, fr] of [
      ['L', 1, armL, elbL, legL, kneeL, footL, foreL],
      ['R', -1, armR, elbR, legR, kneeR, footR, foreR],
    ]) {
      const A = R(J(c, k2 * 0.185 * W, 0.36, -0.005), -a[0], 0, k2 * a[1]),
        F = R(J(A, 0, -0.285, 0), -e, 0, -k2 * fr),
        Lg = R(J(R(J(root, 0, hip, 0), 0, 0, sway * 0.4), k2 * 0.085 * W, -0.03, 0), -l[0], 0, k2 * l[1]),
        Sh = R(J(Lg, 0, -0.43, 0), n, 0, 0),
        Ft = R(J(Sh, 0, -0.42, 0), l[0] - n + f, 0, 0);
      draw.bone(B['arm' + s], A);
      draw.bone(B['fore' + s], F);
      draw.bone(B['leg' + s], Lg);
      draw.bone(B['shin' + s], Sh);
      draw.bone(B['foot' + s], Ft);
    }
    return { head: hd, chest: c, k };
  };
  const hide = () => {
    const z = M.all(M.at(0, -50, 0), M.size(0.001));
    Object.values(B).forEach((i) => draw.bone(i, z));
  };
  return { set, hide, B, k };
}
// one step after another. p goes up by one for every two steps
export function walk(p, v = 1, more = {}) {
  const a = p * TAU,
    s = Math.sin(a),
    c = Math.cos(a),
    leg = (t) => 0.42 * v * Math.sin(t),
    knee = (t) =>
      0.08 + v * (0.95 * Math.max(0, Math.cos(t)) ** 1.6 + 0.12 * Math.max(0, -Math.cos(t - 0.4)));
  return {
    hip: 0.93 - 0.022 * v * Math.abs(s) - 0.008,
    lean: 0.045 * v,
    sway: 0.03 * v * c,
    twist: -0.1 * v * s,
    legL: [leg(a), 0.02],
    legR: [leg(a + PI), 0.02],
    kneeL: knee(a),
    kneeR: knee(a + PI),
    footL: 0.16 * v * Math.max(0, -Math.sin(a + 0.4)),
    footR: 0.16 * v * Math.max(0, Math.sin(a + 0.4)),
    armL: [-0.36 * v * s, 0.09],
    armR: [0.36 * v * s, 0.09],
    elbL: 0.28 + 0.16 * Math.max(0, -s),
    elbR: 0.28 + 0.16 * Math.max(0, s),
    head: [-0.03, 0.06 * s, 0],
    ...more,
  };
}
export const sit = (more = {}) => ({
  hip: 0.5,
  lean: 0.04,
  legL: [1.45, 0.08],
  legR: [1.45, 0.08],
  kneeL: 1.4,
  kneeR: 1.4,
  armL: [0.62, 0.1],
  armR: [0.62, 0.1],
  elbL: 0.9,
  elbR: 0.9,
  ...more,
});
