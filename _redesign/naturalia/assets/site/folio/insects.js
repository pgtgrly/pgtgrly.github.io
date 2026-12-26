/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A life in four parts: eggs, a caterpillar, a chrysalis, and what comes out of it with a town on its wings.
import { blend, dye } from './dyes.js';
import { curve, Form } from './form.js';
import { leaf } from './plants.js';
import { clamp, dice, mix, smooth, TAU } from './sums.js';

/* ---- eggs on a leaf ---- */
export function eggs() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const hang = f.joint('leaf', [0, 0, 0], 'root');
  leaf(f, {
    from: [0, 0, 0],
    way: -1.25,
    long: 1,
    wide: 0.27,
    bend: -0.45,
    shape: 'egg',
    stalk: 0.09,
    teeth: 26,
    joint: hang,
    us: 28,
    vs: 90,
    tilt: 0.1,
    dip: 0.2,
    fold: 0.16,
  });
  const r = dice(12);
  let i = 0;
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 5 - Math.abs(row - 2); k++) {
      const [x, y] = [0.19 + (k - (4 - Math.abs(row - 2)) / 2) * 0.061 + 0.012 * row, -0.4 - row * 0.052];
      const n = f.joint(`egg${i++}`, [x, y, 0.06], hang);
      const w = 0.026 * (0.92 + 0.16 * r());
      f.tube({
        path: [
          [x, y - 0.018, 0.05, w * 0.5],
          [x, y - 0.012, 0.06, w * 0.95],
          [x, y + 0.012, 0.09, w * 1.06],
          [x, y + 0.03, 0.115, w * 0.8],
          [x, y + 0.036, 0.122, w * 0.3],
          [x, y + 0.036, 0.123, 0.0005],
        ],
        joint: n,
        rings: 22,
        sides: 40,
        section: (a) => 1 + 0.05 * Math.cos(a * 13),
        dye: (u, v) => blend('bone', 'gamboge', 0.35 + 0.4 * v),
        run: [1, 0, 0, 1],
        gloss: 1,
        tone: 1.2,
      });
    }
  return {
    form: f,
    pose: (t, m, act) => {
      m('leaf', 0, 0.12 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 0.9) + 0.1 * act);
      for (let k = 0; k < i; k++) m(`egg${k}`, 0, 0, act * 0.35 * Math.sin(act * 20 + k * 2.1));
    },
  };
}

/* ---- the caterpillar, walking along x, its head at one end ---- */
const RINGS = 13;
export function caterpillar({ seed = 5 } = {}) {
  const f = new Form();
  const r = dice(seed);
  f.joint('root', [0, 0, 0]);
  const line = curve([
    [-0.52, 0.055, 0, 0.012],
    [-0.5, 0.075, 0, 0.05],
    [-0.42, 0.095, 0, 0.078],
    [-0.2, 0.1, 0, 0.086],
    [0.1, 0.105, 0, 0.09],
    [0.34, 0.1, 0, 0.082],
    [0.44, 0.1, 0, 0.062],
    [0.465, 0.1, 0, 0.02],
  ]);
  f.chain('a', line, RINGS, 'root');
  const span = [f.names.a0, RINGS];
  const ring = (v) => (v * RINGS) % 1;
  f.tube({
    path: line,
    span,
    rings: 208,
    sides: 40,
    section: (a, t) => 0.82 + 0.2 * Math.pow(Math.sin(Math.PI * ring(t)), 0.6),
    deep: (u, v) => 0.6 * smooth(0.86, 1, ring(v)) + 0.4 * smooth(0.12, 0, ring(v)),
    // bands: a dark one in the middle of every ring, with a spot of orange on it
    dye: (u, v) => {
      const k = ring(v);
      const side = Math.cos((u - 0.5) * TAU);
      const band = smooth(0.3, 0.38, k) * smooth(0.68, 0.6, k);
      const spot = smooth(0.34, 0.2, Math.hypot((k - 0.49) * 2, (Math.abs(((u * 8) % 1) - 0.5) - 0) * 1.2));
      return blend(
        blend(blend('leaf', 'gamboge', 0.3 + 0.35 * side), 'soot', band * 0.92),
        'orange',
        band * spot,
      );
    },
    run: [0.35, 1, 1, 0],
    tone: 1.14,
    gloss: 0.4,
  });
  // the head
  const front = f.names[`a${RINGS - 1}`];
  f.ball({
    at: [0.495, 0.1, 0],
    r: 0.066,
    squash: [0.85, 1.05, 1.05],
    joint: front,
    dye: (u, v) => blend('gamboge', 'soot', smooth(0.35, 0.3, Math.abs(((u * 6) % 1) - 0.5))),
    gloss: 1,
    tone: 1.1,
  });
  for (let k = 0; k < 5; k++)
    f.ball({
      at: [0.528 + 0.006 * Math.cos(k), 0.073 + k * 0.009, 0.05],
      r: 0.0055,
      joint: front,
      dye: '#2b211b',
      tone: 0.4,
      gloss: 1,
    });
  // horns that are only out when somebody touches it
  const horn = f.joint('horn', [0.45, 0.16, 0], front);
  for (const s of [-1, 1])
    f.tube({
      path: [
        [0.45, 0.14, s * 0.012, 0.014],
        [0.49, 0.21, s * 0.045, 0.013],
        [0.51, 0.29, s * 0.075, 0.009],
        [0.515, 0.315, s * 0.08, 0.001],
      ],
      joint: horn,
      rings: 26,
      sides: 12,
      dye: dye.orange,
      kind: 4,
      tone: 1.2,
    });
  // six thin legs in front, stout ones behind that hold on
  [0.8, 0.86, 0.92].forEach((t, i) => {
    const p = line(t);
    for (const z of [0.045, -0.045])
      f.tube({
        path: [
          [p[0], 0.05, z, 0.016],
          [p[0] + 0.012, 0.02, z * 1.2, 0.011],
          [p[0] + 0.028, -0.004, z * 1.2, 0.002],
        ],
        joint: span[0] + t * (RINGS - 1),
        rings: 12,
        sides: 10,
        dye: i ? dye.soot : dye.sepia,
      });
  });
  [0.06, 0.27, 0.35, 0.43, 0.51].forEach((t) => {
    const p = line(t);
    for (const z of [0.05, -0.05])
      f.tube({
        path: [
          [p[0], 0.06, z, 0.03],
          [p[0], 0.026, z * 1.15, 0.026],
          [p[0], 0.004, z * 1.2, 0.03],
          [p[0], -0.006, z * 1.2, 0.022],
        ],
        joint: span[0] + t * (RINGS - 1),
        rings: 14,
        sides: 14,
        dye: (u, v) => blend('leaf', 'soot', smooth(0.6, 0.9, v)),
        kind: 4,
      });
  });
  // tufts of hair, a few on every ring
  for (let i = 0; i < RINGS; i++)
    for (const a of [0.15, 0.75, -0.55]) {
      const t = (i + 0.5) / RINGS;
      const p = line(t);
      const y = p[1] + Math.cos(a) * p[3];
      const z = Math.sin(a) * p[3] + 0.0;
      f.ball({
        at: [p[0], y, z],
        r: 0.011,
        joint: span[0] + t * (RINGS - 1),
        dye: dye.orange,
        sides: 10,
        rings: 7,
      });
      for (let h = 0; h < 5; h++) {
        const b = (r() - 0.5) * 1.3;
        const long = 0.05 + 0.05 * r();
        f.tube({
          path: [
            [p[0], y, z, 0.0018],
            [
              p[0] + Math.sin(b) * long * 0.5,
              y + Math.cos(b) * Math.cos(a) * long * 0.6,
              z + Math.sin(a) * long * 0.5,
              0.0014,
            ],
            [p[0] + Math.sin(b) * long, y + Math.cos(b) * Math.cos(a) * long, z + Math.sin(a) * long, 0.0004],
          ],
          joint: span[0] + t * (RINGS - 1),
          rings: 4,
          sides: 5,
          dye: dye.soot,
          tone: 0.5,
        });
      }
    }
  return {
    form: f,
    // it walks by a wave that goes from back to front. act: it rears up and puts its horns out
    pose: (t, m, act) => {
      for (let j = 0; j < RINGS; j++) {
        const w = Math.pow(Math.max(0, Math.sin(t * 2 - j * 0.62)), 3);
        m(`a${j}`, 0, 0, (j > 6 ? act * 0.15 : 0) + 0.05 * Math.sin(t * 2 - j * 0.62), 1 + 0.03 * w);
      }
      m('horn', 0, 0, 0, Math.max(0.001, smooth(0.25, 0.9, act)));
    },
  };
}

/* ---- the chrysalis: two halves that come apart ---- */
export function chrysalis({ colours = ['leaf', 'gamboge'] } = {}) {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const line = curve([
    [0, 0, 0, 0.012],
    [0, -0.05, 0, 0.03],
    [0, -0.16, 0, 0.078],
    [0.012, -0.36, 0, 0.125],
    [0.016, -0.56, 0.01, 0.145],
    [0.01, -0.74, 0.01, 0.13],
    [0, -0.88, 0, 0.092],
    [0, -0.97, 0, 0.05],
    [0, -1, 0, 0.012],
  ]);
  const long = 1;
  for (const s of [-1, 1]) {
    const j = f.joint(s < 0 ? 'left' : 'right', [0, -0.14, 0], 'root');
    f.skin({
      us: 28,
      vs: 110,
      joint: j,
      at: (u, v) => {
        const p = line(v);
        const a = s < 0 ? mix(-Math.PI, 0, u) : mix(0, Math.PI, u);
        const rings =
          v < 0.5 ? 1 - 0.09 * smooth(0.62, 1, (v * 16) % 1) : 1 + 0.03 * Math.cos(a * 6 + v * 20);
        const bump =
          1 + 0.2 * Math.exp(-Math.pow((v - 0.62) * 26, 2)) * Math.pow(Math.abs(Math.sin(a * 2)), 8);
        const w = p[3] * rings * bump;
        return [p[0] + Math.sin(a) * w, p[1], p[2] + Math.cos(a) * w * 0.86];
      },
      flip: true,
      skinAt: (u, v) => [(u + (s > 0 ? 1 : 0)) * 32, v * long * 74],
      run: (u, v) => (v < 0.5 ? [0.2, 1, 1, 0] : [1, 0.35, 0.2, 1]),
      deep: (u, v) => 0.4 * (v < 0.5 ? smooth(0.8, 1, (v * 16) % 1) : 0),
      dye: (u, v) => {
        const gold = Math.exp(-Math.pow((v - 0.62) * 34, 2)) + 0.8 * Math.exp(-Math.pow((v - 0.3) * 60, 2));
        const vein = v > 0.52 ? smooth(0.86, 1, Math.abs(Math.sin(u * 13 + v * 6))) : 0;
        return blend(
          blend(blend(colours[0], colours[1], 0.25 + 0.3 * Math.sin(v * 9 + u * 3)), 'sepia', vein * 0.7),
          'gamboge',
          clamp(gold),
        );
      },
      gloss: 1,
      tone: 1.14,
    });
  }
  // the button of silk it hangs by
  f.tube({
    path: [
      [0, 0.03, 0, 0.03],
      [0, 0.012, 0, 0.024],
      [0, -0.02, 0, 0.012],
    ],
    rings: 10,
    sides: 16,
    dye: dye.bone,
    kind: 4,
  });
  return {
    form: f,
    // more.open: how far it has come apart
    pose: (t, m, act, more) => {
      const k = more?.open ?? 1;
      const shake = act * Math.sin(act * 30) * 0.05;
      m('root', 0, 0, 0.03 * Math.sin(t * 0.9) + shake);
      m('left', 0, -0.35 * k, -0.17 * k);
      m('right', 0, 0.35 * k, 0.17 * k);
    },
  };
}

/* ---- and out it comes ---- */
const SHAPE = [
  { tip: [0.64, 0.4], waist: 0.02, tail: 0.13, hem: 5, wide: 0.5 },
  { tip: [0.6, 0.46], waist: 0.05, tail: 0, hem: 7, wide: 0.54 },
  { tip: [0.68, 0.34], waist: -0.01, tail: 0.05, hem: 3, wide: 0.47 },
  { tip: [0.62, 0.42], waist: 0.03, tail: 0.2, hem: 4, wide: 0.45 },
];
export const TINTS = [
  { sky: ['gamboge', 'orange', 'madder'], town: '#3b1f33', fur: ['gamboge', 'sepia'] },
  { sky: ['sky', 'verdigris', 'indigo'], town: '#1f2a4a', fur: ['sky', 'indigo'] },
  { sky: ['cream', 'rose', 'plum'], town: '#382448', fur: ['rose', 'plum'] },
  { sky: ['cream', 'gamboge', 'verdigris'], town: '#173b38', fur: ['cream', 'verdigris'] },
];
export function butterfly({ kind = 0, tint = 0 }) {
  const f = new Form();
  const shape = SHAPE[kind % SHAPE.length];
  const { sky, fur } = TINTS[tint % TINTS.length];
  f.joint('root', [0, 0, 0]);
  const [tx, ty] = shape.tip;
  const front = {
    lead: curve([
      [0.02, 0.105, 0],
      [0.2, 0.27, 0],
      [0.42, ty * 0.99, 0],
      [tx, ty, 0],
    ]),
    trail: curve([
      [0.018, 0.03, 0],
      [0.18, -0.005, 0],
      [0.38, -0.03, 0],
      [tx * 0.83, shape.waist, 0],
    ]),
    bulge: 0.05,
  };
  const back = {
    lead: curve([
      [0.018, 0.035, 0],
      [0.2, 0.035, 0],
      [0.4, 0.0, 0],
      [shape.wide, -0.09, 0],
    ]),
    trail: curve([
      [0.012, -0.03, 0],
      [0.03, -0.17, 0],
      [0.065, -0.32, 0],
      [0.12, -0.44, 0],
    ]),
    bulge: 0.12,
  };
  const on = (w, u, v) => {
    const [a, b] = [w.lead(v), w.trail(v)];
    const out = Math.sin(Math.PI * u) * smooth(0.55, 1, v);
    const wave = smooth(0.9, 1, v) * 0.012 * Math.sin(u * TAU * shape.hem);
    const n = [b[1] - a[1], a[0] - b[0]]; // square to the hem, outwards
    const l = Math.hypot(...n) || 1;
    const far =
      w.bulge * out +
      wave +
      (w === back ? shape.tail * Math.exp(-Math.pow((u - 0.7) / 0.07, 2)) * smooth(0.8, 1, v) : 0);
    return [mix(a[0], b[0], u) - (n[0] / l) * far, mix(a[1], b[1], u) - (n[1] / l) * far];
  };
  for (const s of [-1, 1])
    for (const [name, w, z] of [
      ['back', back, 0.0],
      ['front', front, 0.016],
    ]) {
      const j = f.joint(`${name}${s}`, [s * 0.02, 0.05, 0.02], 'root');
      f.skin({
        us: 40,
        vs: 56,
        flip: s > 0,
        joint: j,
        at: (u, v) => {
          const [x, y] = on(w, u, v);
          return [
            s * x,
            y,
            z +
              0.03 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.1)) +
              0.004 * Math.sin(u * 46),
          ];
        },
        dye: (u, v) => {
          const [x, y] = on(w, u, v);
          const h = clamp((y + 0.46) / 0.92);
          const k = blend(blend(sky[2], sky[1], smooth(0.05, 0.42, h)), sky[0], smooth(0.4, 0.8, h));
          const hem = smooth(0.93, 0.975, v);
          return blend(
            blend(k, 'bone', 0.25 * smooth(0.12, 0.0, x)),
            'soot',
            Math.max(hem * 0.9, 0.8 * smooth(0.04, 0.015, u) * (w === front ? 1 : 0)),
          );
        },
        // its place in the picture: from the body outwards, from below upwards
        grows: (u, v) => clamp(on(w, u, v)[0] / 0.72),
        along: (u, v) => clamp((on(w, u, v)[1] + 0.56) / 1.08),
        kind: 11,
        skinAt: (u, v) => [u * 46, v * 74],
        run: [1, 0.1, 0.08, 1],
        tone: 1.28,
      });
    }
  // the body, in its fur
  f.tube({
    path: [
      [0, 0.185, 0.03, 0.004],
      [0, 0.172, 0.03, 0.026],
      [0, 0.145, 0.034, 0.032],
      [0, 0.12, 0.03, 0.024],
      [0, 0.075, 0.034, 0.045],
      [0, 0.015, 0.032, 0.046],
      [0, -0.04, 0.026, 0.028],
      [0, -0.1, 0.022, 0.036],
      [0, -0.2, 0.016, 0.031],
      [0, -0.3, 0.008, 0.014],
      [0, -0.32, 0.006, 0.001],
    ],
    rings: 100,
    sides: 26,
    section: (a, t) => (t > 0.55 ? 1 - 0.1 * smooth(0.6, 1, (t * 16) % 1) : 1),
    deep: (u, v) => (v > 0.55 ? 0.45 * smooth(0.8, 1, (v * 16) % 1) : 0),
    dye: (u, v) =>
      blend(fur[0], fur[1], v < 0.5 ? 0.25 + 0.4 * v : 0.3 + 0.5 * smooth(0.4, 0.6, (v * 16) % 1)),
    kind: 1,
    tone: 1.12,
  });
  for (const s of [-1, 1]) {
    f.ball({ at: [s * 0.024, 0.155, 0.048], r: 0.014, dye: '#33261f', gloss: 1, tone: 0.4 });
    const l = curve([
      [s * 0.01, 0.175, 0.035, 0.0035],
      [s * 0.05, 0.27, 0.045, 0.003],
      [s * 0.115, 0.36, 0.05, 0.0028],
      [s * 0.135, 0.39, 0.05, 0.009],
      [s * 0.142, 0.402, 0.05, 0.001],
    ]);
    f.chain(`e${s}_`, l, 3, 'root');
    f.tube({
      path: l,
      span: [f.names[`e${s}_0`], 3],
      rings: 40,
      sides: 8,
      dye: (u, v) => blend('soot', 'orange', smooth(0.86, 0.95, v)),
      kind: 4,
    });
  }
  return {
    form: f,
    // more.open: 0 when it has just come out and its wings are wet and small. act: it beats them
    pose: (t, m, act, more) => {
      const k = more?.open ?? 1;
      const beat = 0.16 + 0.14 * Math.sin(t * 1.1) + act * 0.75 * Math.pow(Math.sin(act * 9), 2);
      const big = mix(0.16, 1, Math.pow(k, 0.8));
      m('root', 0, 0, 0.02 * Math.sin(t * 0.6));
      for (const s of [-1, 1]) {
        m(`front${s}`, 0, -s * (beat + (1 - k) * 0.9), s * (1 - k) * -0.7, [big, mix(0.3, 1, k), big]);
        m(`back${s}`, 0, -s * (beat * 1.15 + (1 - k) * 0.9), s * (1 - k) * -0.3, [big, mix(0.35, 1, k), big]);
        for (let j = 1; j < 3; j++) m(`e${s}_${j}`, 0, 0, s * 0.07 * Math.sin(t * 1.7 - j));
      }
    },
  };
}
