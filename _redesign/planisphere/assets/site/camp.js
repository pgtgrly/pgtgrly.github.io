/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, out for the night with a brass telescope: what they are made of. crew.js moves them.
// Every part is made round its own joint and carries the number of its bone. They face -y; x is to the right of the picture when they look at you.
import { Mesh, MAT, M, TAU, add, clamp } from './make.js';

export const BONES =
  'still camp legs body head aerial eyeL eyeR smile armL foreL armR foreR scope tripod trunk legFL legFR legBL legBR skull ear tail spark grin star0 star1 star2'.split(
    ' ',
  );
const ORANGE = '#ee6a26',
  EMBER = '#b8461a',
  IVORY = '#efe5d0',
  TEAL = '#2c8c89',
  DARK = '#23262d',
  GLASS = '#0a0f16',
  LIGHT = '#fff2d2',
  BRASS = '#c9973f',
  SCARF = '#2f6c78';

const flatRing = (z, x, y = x, dx = 0, dy = 0) => ({ p: [dx, dy, z], x, z: y, s: [1, 0, 0], f: [0, 1, 0] });
const uprightRing = (y, x, z = x, dz = 0, dx = 0) => ({
  p: [dx, y, dz],
  x,
  z,
  s: [1, 0, 0],
  f: [0, 0, 1],
});
// a box with soft edges round c, half as large as h. edge: 2 is an egg, 4 and more is a box
function pillow(m, c, h, { edge = 4, n = 28, rows = 12, sq = 0.9 } = {}) {
  const R = [];
  for (let j = 0; j <= rows; j++) {
    const a = (j / rows - 0.5) * Math.PI,
      t = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / edge),
      k = Math.max(0.002, Math.abs(Math.cos(a)) ** (2 / edge));
    R.push(flatRing(c[2] + t * h[2], h[0] * k, h[1] * k, c[0], c[1]));
  }
  m.loft(R, { n, sq, cap: false });
}
const ball = (m, c, r, o) => pillow(m, c, [r, r, r], { edge: 2, n: 16, rows: 8, sq: 0, ...o });
const arc = (m, c, r, w) =>
  m.pipe(
    Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (0.08 + (0.84 * i) / 8);
      return [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r * 1.1];
    }),
    w,
    { n: 6 },
  );

// where things are joined, for crew.js: from the feet up
export const JOINTS = {
  body: [0, 0, 0.13],
  head: [0, 0, 0.3], // seen from the body, as the shoulders are
  shoulder: [0.15, 0, 0.245],
  elbow: [0, 0, -0.125],
  aerial: [0.05, 0.02, 0.36],
  eye: [0.066, -0.19, 0.185],
  chest: [0.06, -0.115, -0.03], // Fetch: from the middle of the back
  hip: [0.066, 0.11, -0.03],
  neck: [0, -0.165, 0.05],
  rump: [0, 0.165, 0.035],
  ear: [0.088, 0.0, 0.145],
  sight: [0, -0.137, 0.088],
};

function botch(m, bone) {
  bone('legs');
  m.mat = MAT.plain;
  m.col(DARK);
  for (const s of [-1, 1]) {
    pillow(m, [s * 0.078, -0.022, 0.03], [0.054, 0.078, 0.03], { edge: 2.6, n: 16, rows: 7, sq: 0.4 });
    m.turned(
      s * 0.072,
      0,
      0.03,
      [
        [0, 0.032],
        [0.14, 0.032],
      ],
      { n: 10, cap: false },
    );
  }
  bone('body');
  m.mat = MAT.wet;
  m.col(ORANGE);
  pillow(m, [0, 0, 0.135], [0.158, 0.128, 0.155], { edge: 3, sq: 0.55 });
  m.col(IVORY);
  pillow(m, [0, -0.104, 0.125], [0.082, 0.032, 0.075], { edge: 4, n: 20, rows: 8 });
  m.mat = MAT.glow;
  m.glow = 0.5;
  m.col('#ffb35e');
  ball(m, [0.036, -0.136, 0.15], 0.0125, { n: 10, rows: 6 });
  m.glow = 0;
  // a scarf, because it gets cold up here
  m.mat = MAT.cloth;
  m.col(SCARF);
  m.loft(
    [
      flatRing(0.245, 0.115, 0.1),
      flatRing(0.262, 0.142, 0.124),
      flatRing(0.292, 0.146, 0.128),
      flatRing(0.318, 0.11, 0.1),
    ],
    { n: 22 },
  );
  m.pipe(
    [
      [-0.08, -0.105, 0.275],
      [-0.095, -0.142, 0.23],
      [-0.1, -0.152, 0.15],
      [-0.108, -0.15, 0.085],
    ],
    [0.026, 0.03, 0.032, 0.034],
    { n: 8 },
  );

  bone('head');
  m.mat = MAT.wet;
  m.col(ORANGE);
  pillow(m, [0, 0, 0.19], [0.235, 0.172, 0.175], { edge: 3.6, n: 36, rows: 16, sq: 0.8 });
  m.col(GLASS);
  pillow(m, [0, -0.152, 0.185], [0.186, 0.034, 0.122], { edge: 5, n: 30, rows: 12, sq: 1 });
  for (const s of [-1, 1]) {
    m.mat = MAT.plain;
    m.col(EMBER);
    m.pipe(
      [
        [s * 0.215, 0.01, 0.19],
        [s * 0.262, 0.01, 0.19],
      ],
      [0.075, 0.068],
      { n: 18 },
    );
    m.col(IVORY);
    m.pipe(
      [
        [s * 0.255, 0.01, 0.19],
        [s * 0.272, 0.01, 0.19],
      ],
      [0.04, 0.034],
      { n: 14 },
    );
  }
  bone('aerial');
  m.col(DARK);
  m.pipe(
    [
      [0, 0, -0.02],
      [0, 0, 0.055],
      [0.012, 0, 0.08],
      [0.05, 0, 0.098],
      [0.064, 0, 0.122],
      [0.066, 0, 0.16],
    ],
    0.0085,
    { n: 7 },
  );
  m.mat = MAT.glow;
  m.glow = 0.3;
  m.col('#ff8a3c');
  m.box(0.041, -0.025, 0.155, 0.05, 0.05, 0.05);
  // tall pale eyes, and how they look when it is pleased
  m.glow = 0.62;
  m.col(LIGHT);
  for (const e of ['eyeL', 'eyeR']) {
    bone(e);
    pillow(m, [0, 0, 0], [0.021, 0.006, 0.05], { edge: 3, n: 14, rows: 8, sq: 0.5 });
  }
  bone('smile');
  for (const s of [-1, 1]) arc(m, [s * 0.066, 0, -0.012], 0.034, 0.0095);
  m.glow = 0;

  for (const s of ['L', 'R']) {
    bone('arm' + s);
    m.mat = MAT.plain;
    m.col(DARK);
    m.pipe(
      [
        [0, 0, 0],
        [0, 0, -0.125],
      ],
      0.022,
      { n: 9 },
    );
    m.mat = MAT.wet;
    m.col(EMBER);
    ball(m, [0, 0, 0], 0.04);
    bone('fore' + s);
    m.col(ORANGE);
    m.pipe(
      [
        [0, 0, 0.012],
        [0, 0, -0.03],
        [0, 0, -0.09],
      ],
      [0.026, 0.036, 0.041],
      { n: 12 },
    );
    m.mat = MAT.plain;
    m.col(DARK);
    ball(m, [0, -0.004, -0.118], 0.034);
    ball(m, [s === 'L' ? -0.026 : 0.026, -0.016, -0.108], 0.014, { n: 8, rows: 5 });
  }
  // the mug stays upright in the right hand while the lower arm lies flat
  const was = m.m;
  m.m = M.all(M.at(0, -0.03, -0.172), M.rx(Math.PI / 2), M.size(1.34));
  m.mat = MAT.wet;
  m.col(IVORY);
  m.turned(
    0,
    0,
    -0.042,
    [
      [0, 0.036],
      [0.004, 0.04],
      [0.092, 0.042],
      [0.094, 0.037],
      [0.08, 0.036],
    ],
    { n: 18 },
  );
  m.col('#3a2114');
  m.turned(
    0,
    0,
    0.034,
    [
      [0, 0.03],
      [0.002, 0.036],
    ],
    { n: 14 },
  );
  m.col(IVORY);
  m.pipe(
    [
      [0.038, 0, 0.03],
      [0.066, 0, 0.026],
      [0.07, 0, 0],
      [0.062, 0, -0.02],
      [0.038, 0, -0.024],
    ],
    0.0075,
    { n: 6 },
  );
  m.m = was;
}

function fetch(m, bone) {
  bone('trunk');
  m.mat = MAT.wet;
  m.col(IVORY);
  m.loft(
    [
      uprightRing(-0.185, 0.012, 0.012, 0.012),
      uprightRing(-0.172, 0.055, 0.055, 0.01),
      uprightRing(-0.13, 0.083, 0.083, 0.004),
      uprightRing(-0.05, 0.09, 0.09),
      uprightRing(0.05, 0.088, 0.086),
      uprightRing(0.13, 0.082, 0.082, 0.004),
      uprightRing(0.172, 0.054, 0.056, 0.008),
      uprightRing(0.185, 0.012, 0.012, 0.01),
    ],
    { n: 20, sq: 0.35 },
  );
  // a saddle of teal over the back
  m.col(TEAL);
  m.loft(
    [
      uprightRing(0.02, 0.08, 0.05, 0.043),
      uprightRing(0.035, 0.0905, 0.054, 0.044),
      uprightRing(0.12, 0.0855, 0.05, 0.044),
      uprightRing(0.15, 0.066, 0.04, 0.042),
    ],
    { n: 20, sq: 0.35 },
  );
  // the pad on its hip
  m.mat = MAT.plain;
  m.col(DARK);
  for (const s of [-1, 1]) {
    const x = s > 0 ? 0.078 : -0.098;
    m.box(x, 0.044, -0.026, 0.02, 0.02, 0.06);
    m.box(x, 0.024, -0.006, 0.02, 0.06, 0.02);
  }
  m.mat = MAT.cloth;
  m.col(ORANGE);
  {
    const was = m.m;
    m.m = M.all(M.at(0, -0.152, 0.04), M.rx(0.75));
    m.loft([flatRing(-0.018, 0.06), flatRing(-0.012, 0.07), flatRing(0.012, 0.07), flatRing(0.018, 0.058)], {
      n: 18,
    });
    m.m = was;
  }
  for (const l of ['legFL', 'legFR', 'legBL', 'legBR']) {
    bone(l);
    m.mat = MAT.wet;
    m.col(IVORY);
    m.pipe(
      [
        [0, 0, 0.02],
        [0, 0, -0.03],
        [0, 0, -0.13],
      ],
      [0.026, 0.032, 0.022],
      { n: 10 },
    );
    m.col(TEAL);
    pillow(m, [0, -0.012, -0.142], [0.029, 0.04, 0.019], { edge: 2.6, n: 12, rows: 6, sq: 0.4 });
  }
  bone('skull');
  m.mat = MAT.wet;
  m.col(IVORY);
  pillow(m, [0, -0.042, 0.085], [0.108, 0.086, 0.085], { edge: 3.4, n: 28, rows: 12, sq: 0.75 });
  m.col(GLASS);
  pillow(m, [0, -0.117, 0.09], [0.084, 0.018, 0.056], { edge: 5, n: 24, rows: 10, sq: 1 });
  m.col(IVORY);
  pillow(m, [0, -0.13, 0.026], [0.042, 0.045, 0.025], { edge: 2.6, n: 16, rows: 8, sq: 0.4 });
  m.mat = MAT.plain;
  m.col(DARK);
  ball(m, [0, -0.172, 0.04], 0.014, { n: 10, rows: 6 });
  // one ear stands, the other one hangs
  m.mat = MAT.wet;
  m.col(IVORY);
  m.pipe(
    [
      [-0.066, -0.02, 0.15],
      [-0.08, -0.018, 0.2],
      [-0.086, -0.014, 0.245],
    ],
    [0.034, 0.027, 0.005],
    { n: 10 },
  );
  bone('ear');
  m.mat = MAT.cloth;
  m.col(TEAL);
  m.loft(
    [
      [0, 0.004, 0.026, 0.012],
      [0.024, 0.012, 0.036, 0.014],
      [0.042, -0.02, 0.042, 0.014],
      [0.05, -0.07, 0.044, 0.013],
      [0.048, -0.105, 0.032, 0.012],
      [0.046, -0.122, 0.006, 0.006],
    ].map(([x, z, wide, thick]) => ({ p: [x, 0, z], x: wide, z: thick, s: [0, 1, 0], f: [1, 0, 0.2] })),
    { n: 14 },
  );
  bone('tail');
  m.mat = MAT.plain;
  m.col(DARK);
  m.pipe(
    [
      [0, -0.02, 0],
      [0, 0.03, 0.018],
      [0, 0.062, 0.065],
      [0, 0.06, 0.12],
      [0, 0.078, 0.162],
    ],
    0.007,
    { n: 7 },
  );
  m.mat = MAT.glow;
  m.glow = 0.4;
  m.col(LIGHT);
  ball(m, [0, 0.082, 0.176], 0.02, { n: 12, rows: 7 });
  m.glow = 0.62;
  bone('spark');
  for (const s of [-1, 1])
    pillow(m, [s * 0.034, 0, 0], [0.0125, 0.004, 0.027], { edge: 3, n: 12, rows: 7, sq: 0.5 });
  bone('grin');
  for (const s of [-1, 1]) arc(m, [s * 0.034, 0, -0.008], 0.019, 0.006);
  m.glow = 0;
}

// a small refractor. Its eyepiece is at 0, 0, 0 and it points along -y
function telescope(m, bone) {
  bone('scope');
  m.mat = MAT.wet;
  const tube = (list, o) =>
    m.loft(
      list.map(([y, r]) => uprightRing(-y, r)),
      { n: 18, ...o },
    );
  m.col(DARK);
  tube([
    [0, 0.021],
    [0.012, 0.026],
    [0.05, 0.026],
    [0.055, 0.017],
    [0.12, 0.017],
  ]);
  m.col(BRASS);
  tube([
    [0.105, 0.024],
    [0.11, 0.034],
    [0.14, 0.038],
    [0.15, 0.04],
    [0.52, 0.043],
    [0.525, 0.052],
    [0.6, 0.054],
    [0.605, 0.046],
    [0.59, 0.044],
  ]);
  m.col('#7d2f22'); // a band of old leather
  tube(
    [
      [0.24, 0.0435],
      [0.245, 0.046],
      [0.4, 0.047],
      [0.405, 0.044],
    ],
    { cap: false },
  );
  m.col(BRASS);
  ball(m, [0.042, -0.13, 0], 0.014, { n: 10, rows: 6 });
  m.col('#33506b');
  tube([
    [0.58, 0.044],
    [0.588, 0.03],
    [0.59, 0.002],
  ]);
  bone('tripod');
  m.mat = MAT.wood;
  m.col('#8a6238');
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.45,
      foot = [Math.cos(a) * 0.3, Math.sin(a) * 0.3, -0.86];
    m.pipe([[Math.cos(a) * 0.02, Math.sin(a) * 0.02, -0.03], foot], [0.013, 0.01], { n: 6 });
  }
  m.mat = MAT.wet;
  m.col(BRASS);
  m.turned(
    0,
    0,
    -0.075,
    [
      [0, 0.02],
      [0.01, 0.036],
      [0.04, 0.034],
      [0.06, 0.018],
    ],
    { n: 12 },
  );
}

export const LANTERN = [-0.2, -0.36, 0.115]; // its flame, seen from the middle of the rock they are on
function lantern(m, bone) {
  bone('camp');
  const [x, y] = LANTERN;
  m.mat = MAT.wet;
  m.col('#8c2f22');
  m.turned(
    x,
    y,
    0,
    [
      [0, 0.058],
      [0.036, 0.055],
      [0.048, 0.034],
    ],
    { n: 16 },
  );
  m.turned(
    x,
    y,
    0.17,
    [
      [0, 0.046],
      [0.012, 0.05],
      [0.04, 0.022],
      [0.05, 0.02],
    ],
    { n: 16 },
  );
  m.pipe(
    Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI;
      return [x + Math.cos(a) * 0.058, y, 0.14 + Math.sin(a) * 0.15];
    }),
    0.004,
    { n: 5 },
  );
  m.mat = MAT.glow;
  m.glow = 1;
  m.col('#ffd08a');
  m.turned(
    x,
    y,
    0.048,
    [
      [0, 0.03],
      [0.05, 0.042],
      [0.122, 0.032],
    ],
    { n: 14 },
  );
  m.glow = 0;
}

function star(m) {
  m.mat = MAT.glow;
  m.glow = 0.8;
  m.col('#fff0bb');
  const at = (i, r, y) => {
    const a = (i / 10) * TAU + Math.PI / 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const [p, q] = [i, i + 1].map((j) => at(j, j % 2 ? 0.034 : 0.072, 0)),
        n = [0, s, 0],
        up = add([0, 0, 0], n, 0.026);
      m.tri(m.put(up, n), m.put(p, n), m.put(q, n));
    }
  m.glow = 0;
}

export function camp() {
  const m = new Mesh(9000);
  const bone = (name) => (m.bone = BONES.indexOf(name));
  m.seed = 0.5;
  botch(m, bone);
  fetch(m, bone);
  telescope(m, bone);
  lantern(m, bone);
  for (const s of ['star0', 'star1', 'star2']) {
    bone(s);
    star(m);
  }
  return { v: m.b.slice(0, m.n * 24), i: m.ix.slice(0, m.k) };
}

/* ---------- where they are ---------- */
const GRID = 21,
  FROM = [-2.2, -2],
  STEP = 0.25;
// the lie of the land round them, for a dog that runs: h gives the height in their own frame
export const survey = (h) =>
  Float32Array.from({ length: GRID * GRID }, (_, i) =>
    h(FROM[0] + (i % GRID) * STEP, FROM[1] + Math.floor(i / GRID) * STEP),
  );
export const heightAt = (grid, x, y) => {
  const u = clamp((x - FROM[0]) / STEP, 0, GRID - 1.001),
    v = clamp((y - FROM[1]) / STEP, 0, GRID - 1.001),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    q = (di, dj) => grid[(j + dj) * GRID + i + di];
  return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b;
};
