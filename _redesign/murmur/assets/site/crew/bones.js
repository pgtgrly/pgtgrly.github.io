/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot and the dog as bones: which joint hangs from which, and the solid parts on each. The two on the jetty and the two in the sky
// are the same bones, so whatever the small ones do the birds can copy. One unit is the robot's height; x to the right, y up, z towards you.

// a place and a turn: three rows of a matrix, [xx, xy, xz, x, yx, yy, yz, y, zx, zy, zz, z]
const turn = ([a = 0, b = 0, c = 0]) => {
  const [ca, sa, cb, sb, cc, sc] = [
    Math.cos(a),
    Math.sin(a),
    Math.cos(b),
    Math.sin(b),
    Math.cos(c),
    Math.sin(c),
  ];
  // about z first, then x, then y
  return [
    cb * cc + sb * sa * sc,
    -cb * sc + sb * sa * cc,
    sb * ca,
    0,
    ca * sc,
    ca * cc,
    -sa,
    0,
    -sb * cc + cb * sa * sc,
    sb * sc + cb * sa * cc,
    cb * ca,
    0,
  ];
};
const times = (m, n) => {
  const o = new Array(12);
  for (let r = 0; r < 12; r += 4) {
    for (let c = 0; c < 4; c++) o[r + c] = m[r] * n[c] + m[r + 1] * n[4 + c] + m[r + 2] * n[8 + c];
    o[r + 3] += m[r + 3];
  }
  return o;
};
export const point = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];

const ball = (on, role, at, r, more) => ({
  kind: 'ball',
  on,
  role,
  at,
  r: Array.isArray(r) ? r : [r, r, r],
  ...more,
});
const box = (on, role, at, r, round, more) => ({ kind: 'box', on, role, at, r, round, ...more });
const bar = (on, role, at, to, thick, more) => ({ kind: 'bar', on, role, at, to, thick, ...more });

// name: [what it hangs from, where]
const ROBOT = {
  joints: {
    root: [null, [0, 0.2, 0]],
    body: ['root', [0, 0, 0]],
    head: ['body', [0, 0.27, 0]],
    stalk: ['head', [-0.13, 0.44, 0]],
    stalk2: ['stalk', [0, 0.09, 0]],
    armL: ['body', [-0.17, 0.19, 0]],
    foreL: ['armL', [0, -0.13, 0]],
    armR: ['body', [0.17, 0.19, 0]],
    foreR: ['armR', [0, -0.13, 0]],
    legL: ['root', [-0.075, 0, 0]],
    footL: ['legL', [0, -0.14, 0]],
    legR: ['root', [0.075, 0, 0]],
    footR: ['legR', [0, -0.14, 0]],
  },
  parts: [
    bar('legL', 'dark', [0, 0.02, 0], [0, -0.13, 0], 0.04),
    bar('legR', 'dark', [0, 0.02, 0], [0, -0.13, 0], 0.04),
    box('footL', 'shell', [0, -0.02, 0.03], [0.065, 0.035, 0.095], 0.03),
    box('footR', 'shell', [0, -0.02, 0.03], [0.065, 0.035, 0.095], 0.03),
    box('body', 'shell', [0, 0.12, 0], [0.165, 0.14, 0.13], 0.09, { thin: 0.8 }),
    ball('body', 'belly', [0, 0.115, 0.1], [0.095, 0.095, 0.05]),
    bar('armL', 'shell', [0, 0, 0], [0, -0.13, 0], 0.042),
    bar('foreL', 'shell', [0, 0, 0], [0, -0.12, 0], 0.04),
    ball('foreL', 'light', [0, -0.15, 0], 0.055),
    bar('armR', 'shell', [0, 0, 0], [0, -0.13, 0], 0.042),
    bar('foreR', 'shell', [0, 0, 0], [0, -0.12, 0], 0.04),
    ball('foreR', 'light', [0, -0.15, 0], 0.055),
    ball('head', 'dark', [-0.32, 0.23, 0], [0.06, 0.09, 0.09]),
    ball('head', 'dark', [0.32, 0.23, 0], [0.06, 0.09, 0.09]),
    box('head', 'shell', [0, 0.23, 0], [0.3, 0.22, 0.2], 0.13, { thin: 0.75 }),
    box('head', 'screen', [0, 0.23, 0.17], [0.21, 0.14, 0.05], 0.05, { face: true }),
    bar('stalk', 'steel', [0, 0, 0], [0, 0.09, 0], 0.016),
    bar('stalk2', 'steel', [0, 0, 0], [0, 0.08, 0], 0.016),
    box('stalk2', 'lamp', [0, 0.12, 0], [0.045, 0.045, 0.045], 0.012),
  ],
  eyes: { on: 'head', at: [0, 0.235, 0.222], gap: 0.1, size: [0.032, 0.075] },
};
const leg = (name, x, z, far) => [
  bar(name, far ? 'dark' : 'shell', [0, 0.02, 0], [0, -0.15, 0], 0.05, { far }),
  bar(`${name}2`, far ? 'dark' : 'light', [0, 0, 0], [0, -0.14, 0], 0.038, { far }),
  box(`${name}2`, far ? 'dark' : 'light', [0.025, -0.16, 0], [0.06, 0.03, 0.045], 0.025, { far }),
];
const DOG = {
  joints: {
    root: [null, [0, 0.38, 0]],
    hips: ['root', [0, 0, 0]],
    chest: ['root', [0, 0, 0]],
    neck: ['chest', [0.27, 0.07, 0]],
    head: ['neck', [0.1, 0.17, 0]],
    jaw: ['head', [0.1, -0.05, 0]],
    ear: ['head', [-0.06, 0.13, 0.12]],
    stalk: ['head', [-0.02, 0.19, 0]],
    tail: ['hips', [-0.3, 0.08, 0]],
    tail2: ['tail', [-0.12, 0, 0]],
    tail3: ['tail2', [-0.11, 0, 0]],
    foreN: ['chest', [0.2, -0.07, 0.1]],
    foreN2: ['foreN', [0, -0.16, 0]],
    foreF: ['chest', [0.2, -0.07, -0.1]],
    foreF2: ['foreF', [0, -0.16, 0]],
    hindN: ['hips', [-0.22, -0.07, 0.1]],
    hindN2: ['hindN', [0, -0.16, 0]],
    hindF: ['hips', [-0.22, -0.07, -0.1]],
    hindF2: ['hindF', [0, -0.16, 0]],
  },
  parts: [
    ...leg('foreF', 0, 0, true),
    ...leg('hindF', 0, 0, true),
    bar('tail', 'tail', [0.02, 0, 0], [-0.12, 0, 0], 0.026),
    bar('tail2', 'tail', [0, 0, 0], [-0.11, 0, 0], 0.022),
    bar('tail3', 'tail', [0, 0, 0], [-0.09, 0, 0], 0.02),
    ball('tail3', 'light', [-0.12, 0, 0], 0.045),
    box('hips', 'body', [-0.14, 0.01, 0], [0.2, 0.13, 0.13], 0.1, { thin: 0.9 }),
    box('chest', 'shell', [0.12, 0.02, 0], [0.2, 0.14, 0.14], 0.1, { thin: 0.7 }),
    ...leg('foreN', 0, 0, false),
    ...leg('hindN', 0, 0, false),
    bar('neck', 'body', [-0.02, -0.02, 0], [0.09, 0.14, 0], 0.08),
    ball('neck', 'collar', [0.035, 0.06, 0], [0.1, 0.05, 0.1]),
    box('jaw', 'shell', [0.12, -0.035, 0], [0.115, 0.032, 0.075], 0.03),
    box('head', 'shell', [0.02, 0.06, 0], [0.17, 0.145, 0.15], 0.08, { thin: 0.75 }),
    box('head', 'light', [0.215, 0.012, 0], [0.12, 0.058, 0.08], 0.05),
    ball('head', 'dark', [0.335, 0.045, 0], 0.034),
    box('head', 'screen', [0.05, 0.085, 0.13], [0.1, 0.07, 0.03], 0.03, { face: true }),
    bar('ear', 'ear', [0, 0, 0.02], [-0.05, -0.17, 0.03], 0.062),
    bar('stalk', 'steel', [0, 0, 0], [0, 0.07, 0], 0.012),
    ball('stalk', 'lamp', [0, 0.1, 0], 0.035),
  ],
  eyes: { on: 'head', at: [0.05, 0.088, 0.165], gap: 0.045, size: [0.017, 0.04] },
};
export const BUILD = { robot: ROBOT, dog: DOG };

// where every joint is in a pose. pose: { joint: [x, y, z] turns, at: [x, y, z] how far the whole of it has moved, tip: turns of the whole }
export function stand(build, pose = {}) {
  const out = {};
  for (const [name, [parent, at]] of Object.entries(build.joints)) {
    const m = turn(pose[name] ?? []);
    [m[3], m[7], m[11]] = at;
    if (!parent) {
      const move = pose.at ?? [0, 0, 0];
      for (let k = 0; k < 3; k++) m[3 + 4 * k] += move[k];
      out[name] = pose.tip ? times(turn(pose.tip), m) : m;
    } else out[name] = times(out[parent], m);
  }
  return out;
}

// halfway between two poses
export const between = (a, b, t) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = a[k] ?? [];
    const q = b[k] ?? [];
    out[k] = [0, 1, 2].map((i) => (p[i] ?? 0) * (1 - t) + (q[i] ?? 0) * t);
  }
  return out;
};
