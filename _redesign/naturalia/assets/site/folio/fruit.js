/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A fruit that is very nearly a bomb: a black rind in eight parts, two of them taken away to show the flesh, seeds in rows, and a stalk
// that never quite goes out. When it is ripe the rind springs open and the seeds are gone.
import { blend } from './dyes.js';
import { curve, Form } from './form.js';
import { smooth, TAU } from './sums.js';

const RIND = '#4b423f';
const [OPEN, PARTS] = [1.02, 6]; // half of the piece that is taken out, and how many parts are left
const R = 0.5;
const SEEDS = 7; // on each of the two cut faces
const facing = (a) => [Math.sin(a), 0, Math.cos(a)];

export function fruit() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const swell = f.joint('swell', [0, 0.03, 0], 'root');
  const mid = [0, R, 0];
  const on = (a, b, r) => [
    mid[0] + Math.sin(a) * Math.sin(b) * r,
    mid[1] - Math.cos(b) * r,
    mid[2] + Math.cos(a) * Math.sin(b) * r,
  ];
  const wide = (TAU - OPEN * 2) / PARTS;

  // the rind, part by part. Each part swings on its own foot: turned to face the way it falls, let down, and turned back
  for (let i = 0; i < PARTS; i++) {
    const from = OPEN + i * wide;
    const way = from + wide / 2;
    const foot = on(way, 0.42, R);
    const a = f.joint(`a${i}`, foot, swell);
    const b = f.joint(`b${i}`, foot, a);
    const joint = f.joint(`c${i}`, foot, b);
    f.joints[joint].way = way;
    const lobe = (u, v) =>
      1 - 0.036 * Math.pow(Math.abs(u * 2 - 1), 3) * Math.sin(v * Math.PI) - 0.02 * smooth(0.88, 1, v);
    f.skin({
      us: 14,
      vs: 60,
      joint,
      at: (u, v) => on(from + u * wide, v * Math.PI, R * lobe(u, v)),
      flip: false,
      dye: (u, v) => blend(RIND, 'plum', 0.12 + 0.1 * Math.sin(v * 7 + i)),
      tone: 0.66,
      gloss: 1,
      skinAt: (u, v) => [(i + u) * 9, v * 44],
      run: [1, 0.12, 0.1, 1],
    });
    f.skin({
      us: 10,
      vs: 40,
      joint,
      flip: true,
      at: (u, v) => on(from + u * wide, v * Math.PI, R * 0.9),
      dye: (u, v) => blend('cream', 'gamboge', 0.3 * Math.sin(v * 3)),
      tone: 1.1,
      skinAt: (u, v) => [(i + u) * 9, v * 44],
      run: [1, 0.12, 0.1, 1],
    });
    // the thickness of it, along both sides
    for (const side of [0, 1])
      f.skin({
        us: 3,
        vs: 60,
        joint,
        flip: side === 1,
        at: (u, v) => on(from + side * wide, v * Math.PI, R * (0.9 + 0.1 * u * lobe(side, v))),
        dye: (u) => blend('cream', RIND, smooth(0.5, 0.75, u)),
        tone: 1.3,
        skinAt: (u, v) => [u * 6, v * 50],
        run: [0, 1, 1, 0],
      });
  }

  // the flesh, whole at the back and cut in front
  const r = R * 0.885;
  f.skin({
    us: 60,
    vs: 40,
    joint: swell,
    at: (u, v) => on(OPEN + u * (TAU - OPEN * 2), v * Math.PI, r),
    dye: (u) => blend('orange', 'gamboge', 0.5 + 0.5 * Math.cos(u * PARTS * TAU)),
    skinAt: (u, v) => [u * 64, v * 44],
    run: [1, 0.2, 0.1, 1],
    kind: 9,
  });
  const rows = [];
  for (const s of [1, -1]) {
    const a = OPEN * s;
    const places = Array.from({ length: SEEDS }, (_, i) => {
      const b = Math.PI * (0.17 + (0.66 * i) / (SEEDS - 1));
      const far = r * (0.6 + 0.06 * Math.sin(b * 2));
      return [Math.sin(b) * far, -Math.cos(b) * far, b];
    });
    f.skin({
      us: 40,
      vs: 96,
      joint: swell,
      flip: s < 0,
      at: (u, v) => on(a, v * Math.PI, r * u),
      dye: (u, v) => {
        const pale = Math.max(smooth(0.9, 0.99, u), smooth(0.17, 0.08, u * Math.sin(v * Math.PI)));
        return blend(
          blend('orange', 'gamboge', 0.35 + 0.35 * Math.sin(v * 21) * smooth(0.3, 0.7, u)),
          'cream',
          pale * 0.9,
        );
      },
      // a hollow round every seed
      deep: (u, v) => {
        const [x, y] = [Math.sin(v * Math.PI) * r * u, -Math.cos(v * Math.PI) * r * u];
        return 0.72 * Math.max(...places.map(([p, q]) => smooth(0.072, 0.036, Math.hypot(x - p, y - q))));
      },
      skinAt: (u, v) => [u * 44, v * 74],
      run: [0.06, 1, 1, 0.1],
      kind: 9,
      tone: 1.2,
    });
    places.forEach(([x, y, b]) => {
      const at = [Math.sin(a) * x, R + y, Math.cos(a) * x];
      const joint = f.joint(`s${rows.length}`, at, swell);
      rows.push(at);
      // it points at the middle
      const out = facing(a);
      const d = [out[0] * Math.sin(b), -Math.cos(b), out[2] * Math.sin(b)];
      const p = (k, w) => [at[0] + d[0] * k, at[1] + d[1] * k, at[2] + d[2] * k, w];
      f.tube({
        path: [
          p(-0.052, 0.0005),
          p(-0.046, 0.009),
          p(-0.018, 0.021),
          p(0.014, 0.026),
          p(0.034, 0.02),
          p(0.042, 0.0005),
        ],
        joint,
        rings: 26,
        sides: 22,
        dye: (u, v) => blend('bone', 'sepia', 0.7 * smooth(0.3, 0, v)),
        tone: 1.25,
        gloss: 1,
      });
    });
  }

  // a collar on top, and small leaves round it
  f.tube({
    path: [
      [0, 0.955, 0, 0.1],
      [0, 0.99, 0, 0.115],
      [0, 1.045, 0, 0.108],
      [0, 1.062, 0, 0.09],
      [0, 1.064, 0, 0.0005],
    ],
    joint: swell,
    rings: 40,
    sides: 40,
    section: (a) => 1 + 0.03 * Math.cos(a * 12),
    dye: (u, v) => blend(RIND, 'sepia', v > 0.7 ? 0.7 : 0.15),
    tone: 0.8,
    gloss: 1,
  });
  for (let i = 0; i < 7; i++) {
    const a = 0.3 + (i / 7) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    f.skin({
      us: 10,
      vs: 16,
      joint: swell,
      at: (u, v) => {
        const k = u * 2 - 1;
        const half = 0.052 * Math.pow(Math.sin(Math.PI * Math.min(0.99, 0.18 + v * 0.8)), 0.8) * k;
        const out = 0.1 + 0.2 * Math.sin(v * 1.7);
        return [
          c * out - s * half,
          1.0 + 0.055 * Math.sin(v * 2.6) - 0.12 * v * v + 0.02 * k * k,
          s * out + c * half,
        ];
      },
      skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * 26],
      kind: 8,
      dye: (u, v) => blend('leaf', 'gamboge', smooth(0.5, 1, v) * 0.7),
      run: [1, 0.12, 0.1, 1],
      tone: 1.2,
    });
  }
  // the stalk: twisted like a rope, and alight at the end, where it has a flower with six arms
  const line = curve([
    [0, 1.05, 0, 0.026],
    [-0.01, 1.13, 0.01, 0.021],
    [-0.09, 1.205, 0.02, 0.0185],
    [-0.2, 1.19, 0.03, 0.0175],
    [-0.262, 1.125, 0.03, 0.016],
  ]);
  f.chain('stalk', line, 5, swell);
  const span = [f.names.stalk0, 5];
  f.tube({
    path: line,
    span,
    rings: 170,
    sides: 20,
    section: (a, t) => 1 + 0.2 * Math.cos(a * 2 - t * 46),
    dye: (u, v) => blend(blend('sepia', 'cream', 0.45), 'soot', smooth(0.74, 0.95, v)),
    run: [1, 0.35, 0.3, 1],
    tone: 1.05,
  });
  const tip = [-0.275, 1.106, 0.035];
  const star = f.joint('star', tip, f.names.stalk4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26;
    const p = (k, w) => [tip[0] + Math.cos(a) * k, tip[1] + Math.sin(a) * k, tip[2] + 0.012, w];
    f.tube({
      path: [p(0.004, 0.012), p(0.03, 0.017), p(0.062, 0.022), p(0.079, 0.018), p(0.086, 0.0005)],
      joint: star,
      rings: 18,
      sides: 14,
      flat: 0.6,
      dye: (u, v) => blend('gamboge', '#f0601c', smooth(0.1, 0.8, v)),
      tone: 1.6,
    });
  }
  return {
    form: f,
    seeds: rows,
    // more: { open: 0 to 1 how far it has sprung, swell: before it does, seeds: how many of them are back }
    pose: (t, m, act, { open = 0, swell: big = 0, seeds = 1 } = {}) => {
      const shake = big * Math.sin(big * 60) * 0.03 + act * 0.05 * Math.sin(act * 18);
      m('swell', 0, 0, shake, [
        1 + 0.09 * big + 0.05 * open,
        1 + 0.06 * big - 0.13 * open,
        1 + 0.09 * big + 0.05 * open,
      ]);
      for (let i = 0; i < PARTS; i++) {
        const { way } = f.joints[f.names[`c${i}`]];
        m(`a${i}`, 0, way, 0);
        m(`b${i}`, open * (0.95 + 0.16 * Math.sin(i * 2.4)), 0, 0);
        m(`c${i}`, 0, -way, 0);
      }
      for (let i = 0; i < rows.length; i++)
        m(`s${i}`, 0, 0, 0, Math.max(0.001, smooth(i / rows.length, i / rows.length + 0.3, seeds * 1.3)));
      for (let i = 1; i < 5; i++) m(`stalk${i}`, 0, 0, 0.035 * Math.sin(t * 1.1 - i * 0.6) - 0.22 * open);
      m('star', 0, 0, t * 0.5, 1 + 0.1 * Math.sin(t * 7) + 0.5 * big);
    },
  };
}

// one seed out of it, as large as a letter: vMore says where on its face one is
export function seed() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  const wide = (v) =>
    0.41 *
    Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, v))), 0.55) *
    (1.06 - 0.2 * smooth(0.55, 1, v));
  for (const back of [0, 1])
    f.skin({
      us: 36,
      vs: 40,
      flip: back === 1,
      at: (u, v) => {
        const k = Math.sin((u - 0.5) * Math.PI);
        const w = wide(v);
        return [
          w * k + 0.03 * Math.sin(v * 3) - 0.015,
          v - 0.5,
          (back ? -1 : 1) * w * 0.52 * Math.sqrt(Math.max(0, 1 - k * k)),
        ];
      },
      dye: (u, v) =>
        blend(
          blend('bone', '#f2d6a6', 0.4 + 0.3 * Math.sin(u * 9 + v * 4)),
          'sepia',
          0.75 * smooth(0.13, 0.02, v),
        ),
      gloss: 1,
      tone: 1.3,
      kind: back ? 0 : 13,
      skinAt: (u, v) => [u * 40, v * 44],
      run: [0.12, 1, 1, -0.1],
      grows: (u, v) => 0.5 + (wide(v) * Math.sin((u - 0.5) * Math.PI)) / 0.94,
      along: (u, v) => 0.5 + (v - 0.5) / 0.94,
    });
  return { form: f, pose: (t, m, act) => m('root', 0, 0, 0.3 * act * Math.sin(act * 9)) };
}
