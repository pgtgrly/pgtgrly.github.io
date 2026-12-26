/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six that live on land and in the air: a mantis, a stag beetle, a snake, a moth, a tern, a bird with too much beak.
import { blend, dye } from '../dyes.js';
import { Form, curve } from '../form.js';
import { dice, mix, smooth, TAU } from '../sums.js';

// a long flat thing with a rib down the middle: a feather, a wing case, a leaf of a tail
function blade(
  f,
  {
    from,
    way,
    long,
    wide,
    z = 0,
    lift = 0.01,
    bend = 0,
    taper = 0.7,
    start = 0.12,
    side = 0,
    joint = 0,
    us = 10,
    vs = 26,
    lean = 0,
    ...rest
  },
) {
  f.skin({
    us,
    vs,
    flip: true,
    joint,
    at: (u, v) => {
      const s = u * 2 - 1;
      const w =
        wide *
        Math.pow(Math.sin(Math.PI * Math.min(1, start + v * (1 - start))), taper) *
        (s + side * (1 - s * s) * 0.4);
      const a = way + bend * v;
      const l = v * long;
      return [
        from[0] + Math.cos(a) * l - Math.sin(a) * w,
        from[1] + Math.sin(a) * l + Math.cos(a) * w,
        z + lift * Math.cos(s * 1.5) + lean * s,
      ];
    },
    skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * ((long / wide) * 12) - Math.abs(u - 0.5) * 9],
    run: [0.35, 1, 1, 0],
    tone: 1.15,
    ...rest,
  });
}

/* ---- R: a mantis, upright, one pair of arms folded ---- */
export function mantis() {
  const f = new Form();
  f.joint('root', [0.18, 0.45, 0]);
  const green = (u, v) => blend('leaf', 'verdigris', 0.25 + 0.3 * Math.sin(u * TAU));
  // the belly in its rings, the long neck, the wings folded down the back
  f.tube({
    path: [
      [0.215, 0.04, 0, 0.006],
      [0.215, 0.09, 0, 0.044],
      [0.215, 0.2, 0, 0.066],
      [0.21, 0.34, 0, 0.07],
      [0.2, 0.46, 0, 0.056],
      [0.19, 0.54, 0, 0.038],
    ],
    rings: 90,
    sides: 28,
    section: (a, t) => 1 - 0.09 * smooth(0.75, 1, (t * 9) % 1),
    deep: (u, v) => 0.45 * smooth(0.86, 1, (v * 9) % 1),
    dye: (u, v) => blend('leaf', 'gamboge', 0.35 + 0.35 * Math.sin(v * 56)),
  });
  f.tube({
    path: [
      [0.19, 0.5, 0.01, 0.03],
      [0.172, 0.6, 0.01, 0.041],
      [0.165, 0.72, 0.012, 0.044],
      [0.17, 0.82, 0.014, 0.056],
      [0.185, 0.885, 0.014, 0.036],
      [0.195, 0.915, 0.014, 0.02],
    ],
    rings: 60,
    sides: 26,
    dye: green,
    kind: 3,
    tone: 1.12,
  });
  for (let i = 0; i < 3; i++)
    blade(f, {
      from: [0.168 - i * 0.012, 0.6],
      way: -Math.PI / 2 - 0.02 - i * 0.035,
      long: 0.59 - i * 0.03,
      wide: 0.068,
      z: 0.05 + 0.014 * i,
      bend: 0.02,
      vs: 40,
      start: 0.2,
      dye: (u, v) => blend(i ? 'leaf' : 'verdigris', 'gamboge', 0.15 + v * 0.35 * i),
      gloss: 0.4,
    });
  // a head like a heart, eyes at the corners of it
  f.ball({ at: [0.2, 0.945, 0.03], r: 0.05, squash: [1.15, 0.82, 0.8], dye: green, tone: 1.15, turn: -0.2 });
  f.tube({
    path: [
      [0.215, 0.93, 0.04, 0.03],
      [0.235, 0.9, 0.05, 0.018],
      [0.245, 0.882, 0.05, 0.004],
    ],
    rings: 12,
    sides: 14,
    dye: dye.gamboge,
  });
  for (const [x, y] of [
    [0.148, 0.968],
    [0.255, 0.95],
  ]) {
    f.ball({
      at: [x, y, 0.045],
      r: 0.03,
      squash: [0.85, 1.25, 1],
      dye: dye.gamboge,
      gloss: 1,
      tone: 1.2,
      kind: 1,
      turn: x < 0.2 ? 0.4 : -0.6,
    });
    f.ball({ at: [x + 0.004, y - 0.003, 0.074], r: 0.006, dye: '#2b211b', tone: 0.3 });
  }
  [
    [
      [0.185, 0.985, 0.03, 0.005],
      [0.2, 1.05, 0.05, 0.004],
      [0.27, 1.085, 0.06, 0.003],
      [0.37, 1.07, 0.06, 0.0014],
    ],
    [
      [0.215, 0.98, 0.03, 0.005],
      [0.26, 1.02, 0.02, 0.004],
      [0.34, 1.03, 0.02, 0.003],
      [0.42, 1.0, 0.02, 0.0014],
    ],
  ].forEach((p, i) => {
    f.chain(`e${i}_`, curve(p), 5, 'root');
    f.tube({ path: p, span: [f.names[`e${i}_0`], 5], rings: 36, sides: 7, dye: dye.sepia });
  });
  // the folded arms: out along the top, back underneath
  [0.05, -0.05].forEach((z, i) => {
    const dy = i * 0.03;
    const dx = i * 0.035;
    const out = curve([
      [0.185, 0.83 + dy, z, 0.03],
      [0.3, 0.905 + dy, z + 0.02, 0.05],
      [0.42 + dx, 0.9 + dy, z + 0.03, 0.054],
      [0.535 + dx, 0.8 + dy, z + 0.02, 0.036],
      [0.56 + dx, 0.765 + dy, z + 0.02, 0.03],
    ]);
    const back = curve([
      [0.565 + dx, 0.775 + dy, z + 0.02, 0.033],
      [0.53 + dx, 0.67 + dy * 0.6, z + 0.03, 0.04],
      [0.42 + dx, 0.575 + dy * 0.4, z + 0.03, 0.032],
      [0.3, 0.55 + dy * 0.4, z + 0.03, 0.02],
      [0.225, 0.565 + dy * 0.4, z + 0.03, 0.005],
    ]);
    f.joint(`arm${i}`, [0.185, 0.83, z], 'root');
    const joint = f.names[`arm${i}`];
    f.tube({
      path: out,
      joint,
      rings: 50,
      sides: 20,
      dye: (u, v) => blend('leaf', 'verdigris', v * 0.8),
      kind: 3,
    });
    f.tube({ path: back, joint, rings: 50, sides: 18, dye: (u, v) => blend('verdigris', 'gamboge', v) });
    for (let k = 0; k < 9; k++) {
      const p = out(0.3 + k * 0.066);
      const s = 0.034 + 0.016 * (k % 2);
      f.tube({
        joint,
        path: [
          [p[0] - 0.012, p[1] - p[3] * 0.8, p[2] + 0.012, 0.008],
          [p[0] - 0.026, p[1] - p[3] - s, p[2] + 0.02, 0.001],
        ],
        rings: 6,
        sides: 7,
        dye: dye.madder,
      });
      const q = back(0.08 + k * 0.085);
      f.tube({
        joint,
        path: [
          [q[0], q[1] + q[3] * 0.7, q[2] + 0.012, 0.007],
          [q[0] + 0.004, q[1] + q[3] + s * 0.7, q[2] + 0.02, 0.001],
        ],
        rings: 6,
        sides: 7,
        dye: dye.madder,
      });
    }
  });
  // two pairs of legs, stepping out to the right
  [0.055, -0.045].forEach((z, i) => {
    const o = i * 0.05;
    const thigh = curve([
      [0.2, 0.52, z, 0.022],
      [0.31, 0.44 + o, z + 0.02, 0.034],
      [0.42 + o * 0.4, 0.3 + o, z + 0.02, 0.027],
      [0.455 + o * 0.5, 0.245 + o, z + 0.02, 0.022],
    ]);
    const shin = curve([
      [0.455 + o * 0.5, 0.25 + o, z + 0.02, 0.026],
      [0.52 + o * 0.6, 0.13 + o * 0.6, z + 0.02, 0.019],
      [0.575 + o * 0.5, 0.03, z + 0.02, 0.014],
      [0.62 + o * 0.4, 0.012, z + 0.02, 0.012],
      [0.67 + o * 0.4, 0.016, z + 0.02, 0.003],
    ]);
    f.tube({ path: thigh, rings: 34, sides: 16, dye: (u, v) => blend('leaf', 'verdigris', v) });
    f.tube({ path: shin, rings: 40, sides: 14, dye: (u, v) => blend('verdigris', 'gamboge', v) });
  });
  return {
    form: f,
    wide: 0.7,
    // touched, it strikes at nothing and folds its arms again
    pose: (t, m, act) => {
      m('root', 0, 0.1 * Math.sin(t * 0.6), 0.014 * Math.sin(t * 0.9) - act * 0.05);
      for (let i = 0; i < 2; i++) {
        m(`arm${i}`, 0, act * (0.3 - i * 0.5), 0.03 * Math.sin(t * 1.1 + i * 0.8) + act * (0.2 + i * 0.12));
        for (let j = 1; j < 5; j++) m(`e${i}_${j}`, 0, 0, 0.09 * Math.sin(t * 1.5 - j * 0.6 + i * 2.2));
      }
    },
  };
}

/* ---- A: a stag beetle with its wing cases open ---- */
export function beetle() {
  const f = new Form();
  f.joint('root', [0.4, 0.6, 0]);
  const shine = (u, v) => blend('indigo', 'verdigris', 0.5 + 0.5 * Math.sin(v * 3 + u * TAU));
  // the horns meet at the top
  for (const s of [-1, 1]) {
    const l = curve([
      [0.4 + s * 0.045, 0.81, 0.02, 0.022],
      [0.4 + s * 0.105, 0.86, 0.03, 0.027],
      [0.4 + s * 0.1, 0.93, 0.03, 0.021],
      [0.4 + s * 0.05, 0.985, 0.03, 0.015],
      [0.4 + s * 0.012, 1.0, 0.03, 0.003],
    ]);
    f.joint(s < 0 ? 'hornL' : 'hornR', [0.4 + s * 0.045, 0.81, 0.02], 'root');
    const joint = f.names[s < 0 ? 'hornL' : 'hornR'];
    f.tube({
      path: l,
      joint,
      rings: 50,
      sides: 18,
      dye: (u, v) => blend('madder', 'sepia', v),
      gloss: 1,
      tone: 1.1,
    });
    for (const [t, k] of [
      [0.42, 1],
      [0.6, 0.8],
      [0.74, 0.55],
    ]) {
      const p = l(t);
      f.tube({
        path: [
          [p[0], p[1], p[2], 0.014 * k],
          [p[0] - s * 0.034 * k, p[1] + 0.006, p[2] + 0.01, 0.001],
        ],
        joint,
        rings: 6,
        sides: 9,
        dye: dye.madder,
      });
    }
    // feelers with a comb at the end
    f.tube({
      path: [
        [0.4 + s * 0.075, 0.795, 0.03, 0.008],
        [0.4 + s * 0.15, 0.815, 0.03, 0.006],
        [0.4 + s * 0.2, 0.79, 0.03, 0.007],
        [0.4 + s * 0.215, 0.765, 0.03, 0.012],
        [0.4 + s * 0.22, 0.745, 0.03, 0.003],
      ],
      rings: 26,
      sides: 9,
      dye: dye.sepia,
    });
  }
  f.ball({
    at: [0.4, 0.79, 0.02],
    r: 0.07,
    squash: [1.25, 0.62, 0.75],
    dye: shine,
    gloss: 1,
    kind: 3,
    tone: 1.1,
  });
  for (const s of [-1, 1])
    f.ball({ at: [0.4 + s * 0.08, 0.792, 0.04], r: 0.016, dye: '#33261f', gloss: 1, tone: 0.5 });
  f.tube({
    path: [
      [0.4, 0.768, 0.0, 0.06],
      [0.4, 0.75, 0.01, 0.107],
      [0.4, 0.7, 0.02, 0.124],
      [0.4, 0.655, 0.01, 0.11],
      [0.4, 0.637, 0, 0.07],
    ],
    rings: 30,
    sides: 40,
    flat: 0.62,
    dye: shine,
    gloss: 1,
    kind: 3,
    tone: 1.12,
    run: [1, 0, 0, 1],
  });
  // what is under the wing cases
  f.tube({
    path: [
      [0.4, 0.64, -0.04, 0.05],
      [0.4, 0.56, -0.04, 0.072],
      [0.4, 0.46, -0.04, 0.074],
      [0.4, 0.36, -0.04, 0.06],
      [0.4, 0.285, -0.04, 0.03],
      [0.4, 0.265, -0.04, 0.004],
    ],
    rings: 70,
    sides: 30,
    flat: 0.7,
    section: (a, t) => 1 - 0.08 * smooth(0.7, 1, (t * 7) % 1),
    deep: (u, v) => 0.5 * smooth(0.82, 1, (v * 7) % 1),
    dye: (u, v) => blend('gamboge', 'madder', 0.3 + 0.3 * Math.cos(v * 44)),
  });
  // the cases themselves: the two strokes of the letter
  for (const s of [-1, 1]) {
    f.joint(s < 0 ? 'caseL' : 'caseR', [0.4 + s * 0.05, 0.65, 0.03], 'root');
    f.tube({
      path: [
        [0.4 + s * 0.035, 0.668, 0.05, 0.02],
        [0.4 + s * 0.075, 0.62, 0.055, 0.067],
        [0.4 + s * 0.135, 0.49, 0.06, 0.088],
        [0.4 + s * 0.205, 0.32, 0.06, 0.088],
        [0.4 + s * 0.275, 0.155, 0.055, 0.072],
        [0.4 + s * 0.325, 0.045, 0.05, 0.04],
        [0.4 + s * 0.342, 0.005, 0.05, 0.004],
      ],
      joint: f.names[s < 0 ? 'caseL' : 'caseR'],
      rings: 110,
      sides: 44,
      flat: 0.6,
      section: (a) => 1 + 0.018 * Math.cos(a * 14),
      dye: (u, v) => blend(shine(u, v * 2), 'madder', 0.12 + 0.18 * Math.sin(v * 9)),
      gloss: 1,
      run: [1, 0, 0, 1],
      tone: 1.14,
    });
    // see-through wings, half out
    f.joint(s < 0 ? 'fanL' : 'fanR', [0.4 + s * 0.05, 0.62, -0.02], 'root');
    blade(f, {
      joint: f.names[s < 0 ? 'fanL' : 'fanR'],
      from: [0.4 + s * 0.05, 0.62],
      way: -Math.PI / 2 + s * 0.2,
      long: 0.4,
      wide: 0.062,
      z: -0.02,
      vs: 34,
      us: 14,
      dye: (u, v) => blend('cream', 'sky', v),
      tone: 1.35,
      lift: 0.006,
    });
    // legs, small and busy, outside the letter
    [
      [0.7, 0.75, 0.16],
      [0.56, 0.5, 0.2],
      [0.42, 0.24, 0.21],
    ].forEach(([y, y2, far], i) => {
      const x = 0.4 + s * (0.1 + i * 0.045);
      const n = `leg${s < 0 ? 'L' : 'R'}${i}_`;
      const l = curve([
        [x, y, -0.02, 0.013],
        [x + s * far * 0.5, mix(y, y2, 0.2) + 0.03, 0, 0.015],
        [x + s * far * 0.82, mix(y, y2, 0.6), 0, 0.01],
        [x + s * far, y2, 0, 0.007],
        [x + s * (far + 0.025), y2 - 0.02, 0, 0.002],
      ]);
      f.chain(n, l, 3, 'root');
      f.tube({ path: l, span: [f.names[`${n}0`], 3], rings: 36, sides: 10, dye: dye.sepia, tone: 1.05 });
    });
  }
  return {
    form: f,
    wide: 0.86,
    // touched, it opens its cases and tries its wings
    pose: (t, m, act) => {
      const buzz = -0.42 * act;
      const hum = act * Math.sin(act * 60) * 0.16;
      m('root', 0, 0.02 * Math.sin(t * 0.7), 0.008 * Math.sin(t * 0.5));
      m('hornL', 0, 0, 0.05 * Math.sin(t * 0.8) - 0.03 + act * 0.12);
      m('hornR', 0, 0, -0.05 * Math.sin(t * 0.8) + 0.03 - act * 0.12);
      m('caseL', 0, 0, -0.012 * Math.sin(t * 0.9) + buzz);
      m('caseR', 0, 0, 0.012 * Math.sin(t * 0.9) - buzz);
      m('fanL', hum, 0, -0.75 * act + hum, 1 + act * 0.35);
      m('fanR', hum, 0, 0.75 * act - hum, 1 + act * 0.35);
      for (const s of ['L', 'R'])
        for (let i = 0; i < 3; i++)
          m(`leg${s}${i}_0`, 0, 0, 0.05 * Math.sin(t * 2.1 + i * 2 + (s === 'L' ? 1 : 0)));
    },
  };
}

/* ---- N: a snake ---- */
export function snake() {
  const f = new Form();
  f.joint('root', [0.36, 0.5, 0]);
  const line = curve([
    [0.19, 0.012, 0.03, 0.006],
    [0.13, 0.022, 0.03, 0.026],
    [0.093, 0.1, 0.02, 0.046],
    [0.095, 0.28, 0, 0.058],
    [0.098, 0.5, 0, 0.064],
    [0.092, 0.74, 0, 0.066],
    [0.1, 0.89, 0.0, 0.066],
    [0.158, 0.945, 0.03, 0.066],
    [0.222, 0.885, 0.05, 0.067],
    [0.285, 0.72, 0.045, 0.068],
    [0.37, 0.5, 0.03, 0.069],
    [0.455, 0.28, 0.045, 0.068],
    [0.52, 0.115, 0.05, 0.067],
    [0.585, 0.055, 0.03, 0.066],
    [0.645, 0.11, 0, 0.066],
    [0.655, 0.27, 0, 0.064],
    [0.65, 0.5, 0, 0.06],
    [0.655, 0.72, 0, 0.054],
    [0.65, 0.85, 0.01, 0.045],
    [0.642, 0.9, 0.02, 0.042],
  ]);
  const many = 26;
  f.chain('a', line, many, 'root');
  const span = [f.names.a0, many];
  f.tube({
    path: line,
    span,
    rings: 360,
    sides: 36,
    dye: (u, v) => {
      const back = 0.5 + 0.5 * Math.cos((u - 0.5) * TAU);
      const s = Math.sin(v * 92 + 1.1 * Math.cos((u - 0.5) * TAU * 2));
      return blend(
        blend('gamboge', 'cream', 0.25 + 0.5 * (1 - back)),
        s > 0.62 ? 'soot' : 'madder',
        smooth(0.05, 0.32, s) * 0.96,
      );
    },
    kind: 1,
    run: [0.5, 1, -0.5, 1],
    tone: 1.18,
    gloss: 0.6,
  });
  const joint = span[0] + many - 1;
  f.tube({
    joint,
    path: [
      [0.646, 0.875, 0.015, 0.04],
      [0.64, 0.925, 0.03, 0.062],
      [0.628, 0.968, 0.04, 0.056],
      [0.612, 1.005, 0.045, 0.036],
      [0.602, 1.025, 0.045, 0.006],
    ],
    rings: 40,
    sides: 30,
    flat: 0.75,
    dye: (u, v) => blend('madder', 'gamboge', 0.5 + 0.5 * Math.sin(v * 11)),
    kind: 1,
    tone: 1.15,
    gloss: 0.6,
    run: [0.5, 1, -0.5, 1],
  });
  for (const x of [-0.034, 0.03]) {
    f.ball({
      joint,
      at: [0.622 + x, 0.968 - x * 0.2, 0.078],
      r: 0.014,
      dye: dye.gamboge,
      gloss: 1,
      tone: 1.3,
    });
    f.ball({
      joint,
      at: [0.623 + x, 0.968 - x * 0.2, 0.087],
      r: 0.008,
      squash: [0.45, 1, 1],
      dye: '#2b211b',
      tone: 0.3,
      gloss: 1,
    });
  }
  f.joint('tongue', [0.605, 1.015, 0.045], joint);
  for (const s of [-1, 1])
    f.tube({
      joint: f.names.tongue,
      path: [
        [0.605, 1.01, 0.045, 0.004],
        [0.59, 1.045, 0.05, 0.0036],
        [0.578 + s * 0.013, 1.075 + s * 0.006, 0.05, 0.001],
      ],
      rings: 12,
      sides: 6,
      dye: dye.madder,
    });
  return {
    form: f,
    wide: 0.76,
    // touched, it looks round and tastes the air
    pose: (t, m, act) => {
      for (let j = 1; j < many; j++)
        m(
          `a${j}`,
          0,
          j > 20 ? act * 0.16 : 0,
          0.012 * Math.sin(t * 0.8 - j * 0.9) + (j > 21 ? 0.03 * Math.sin(t * 0.55) + act * 0.05 : 0),
        );
      m('tongue', 0, 0, 0.35 * Math.sin(act * 25) * act, 1 + act * 0.9);
    },
  };
}

/* ---- A: a moth at rest ---- */
export function moth() {
  const f = new Form();
  f.joint('root', [0.41, 0.7, 0]);
  const c = 0.41;
  // body
  f.tube({
    path: [
      [c, 0.985, 0.02, 0.006],
      [c, 0.965, 0.03, 0.03],
      [c, 0.93, 0.035, 0.036],
      [c, 0.9, 0.03, 0.03],
    ],
    rings: 20,
    sides: 20,
    dye: dye.cream,
    kind: 1,
    tone: 1.2,
  });
  f.tube({
    path: [
      [c, 0.915, 0.02, 0.03],
      [c, 0.88, 0.04, 0.062],
      [c, 0.8, 0.05, 0.07],
      [c, 0.72, 0.045, 0.052],
      [c, 0.68, 0.03, 0.03],
    ],
    rings: 40,
    sides: 30,
    dye: (u, v) => blend('cream', 'madder', 0.5 + 0.5 * Math.sin(v * 22)),
    kind: 1,
    tone: 1.2,
  });
  f.tube({
    path: [
      [c, 0.7, 0.0, 0.034],
      [c, 0.6, 0.0, 0.046],
      [c, 0.5, 0, 0.038],
      [c, 0.41, 0, 0.012],
      [c, 0.395, 0, 0.002],
    ],
    rings: 50,
    sides: 22,
    section: (a, t) => 1 - 0.1 * smooth(0.6, 1, (t * 7) % 1),
    dye: (u, v) => blend('gamboge', 'soot', 0.9 * smooth(0.55, 0.7, (v * 7) % 1)),
    tone: 1.15,
  });
  for (const s of [-1, 1]) {
    f.ball({ at: [c + s * 0.03, 0.95, 0.045], r: 0.015, dye: '#33261f', gloss: 1, tone: 0.4 });
    const l = curve([
      [c + s * 0.014, 0.975, 0.04, 0.005],
      [c + s * 0.06, 1.02, 0.05, 0.005],
      [c + s * 0.13, 1.03, 0.05, 0.004],
      [c + s * 0.19, 1.0, 0.05, 0.0014],
    ]);
    f.chain(`e${s}_`, l, 4, 'root');
    f.tube({ path: l, span: [f.names[`e${s}_0`], 4], rings: 24, sides: 7, dye: dye.sepia });
    for (let k = 0; k < 20; k++)
      for (const w of [-1, 1]) {
        const t = 0.12 + k * 0.042;
        const p = l(t);
        const long = 0.028 * Math.sin(Math.PI * (0.15 + t * 0.8));
        f.tube({
          path: [
            [p[0], p[1], p[2], 0.0024],
            [p[0] + s * long * 0.45, p[1] + w * long, p[2], 0.0009],
          ],
          joint: f.names[`e${s}_0`] + t * 3,
          rings: 3,
          sides: 5,
          dye: dye.sepia,
        });
      }
  }
  // the wings: the two strokes and, printed on them, the bar
  const wing = (s, u, v) => {
    // u: from the front edge to the back edge, v: from the shoulder to the hem
    const front = [
      mix(0.045, 0.4, Math.pow(v, 0.92)) + 0.03 * Math.sin(v * Math.PI),
      mix(0.915, 0.075, v) + 0.02 * Math.sin(v * Math.PI),
    ];
    const back = [mix(0.018, 0.175, Math.pow(v, 1.7)), mix(0.8, 0.0, v)];
    const hem = 0.02 * Math.sin(u * Math.PI) * smooth(0.8, 1, v);
    return [mix(front[0], back[0], u) + 0.0, mix(front[1], back[1], u) - hem];
  };
  const eye = (x, y, cx, cy, r) => 1 - smooth(r * 0.86, r, Math.hypot(x - cx, y - cy));
  for (const s of [-1, 1]) {
    f.joint(s < 0 ? 'wingL' : 'wingR', [c + s * 0.03, 0.86, 0.02], 'root');
    // the hind wings peep out inside the gap
    f.skin({
      us: 16,
      vs: 24,
      flip: s > 0,
      at: (u, v) => {
        const [x, y] = [mix(0.03, 0.2, v) - u * 0.1 * v, mix(0.62, 0.075, v) + u * 0.05];
        return [c + s * x, y, -0.03 - 0.01 * u];
      },
      dye: (u, v) => blend('rose', 'madder', smooth(0.3, 0.7, Math.sin(v * 20) * 0.5 + 0.5)),
      skinAt: (u, v) => [u * 18, v * 60],
      run: [1, 0.2, 0, 1],
      tone: 1.1,
    });
    f.skin({
      us: 44,
      vs: 80,
      flip: s > 0,
      joint: f.names[s < 0 ? 'wingL' : 'wingR'],
      at: (u, v) => {
        const [x, y] = wing(s, u, v);
        return [
          c + s * x,
          y,
          0.028 + 0.05 * Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.35 + 0.65 * Math.sin(v * 2.6)) - 0.03 * v,
        ];
      },
      dye: (u, v) => {
        const [x, y] = wing(s, u, v);
        const w = 0.012 * Math.sin(u * 16) + 0.008 * Math.sin(u * 37 + 1);
        let k = blend('sepia', 'cream', 0.3 + 0.35 * Math.sin(v * 26 + Math.sin(u * 7) * 1.6));
        k = blend(k, 'bone', smooth(0.045, 0.028, Math.abs(y - 0.31 + w))); // the bar
        k = blend(k, 'soot', smooth(0.014, 0.006, Math.abs(Math.abs(y - 0.31 + w) - 0.052)) * 0.9);
        k = blend(k, 'soot', eye(x, y, 0.16, 0.52, 0.056));
        k = blend(k, 'gamboge', eye(x, y, 0.16, 0.52, 0.044));
        k = blend(k, 'madder', eye(x, y, 0.16, 0.52, 0.03));
        k = blend(k, 'soot', eye(x, y, 0.16, 0.52, 0.016));
        k = blend(k, 'orange', smooth(0.9, 0.96, v) * 0.85);
        return blend(k, 'rose', smooth(0.05, 0, u) * 0.8);
      },
      kind: 6,
      skinAt: (u, v) => [u * 46, v * 90],
      run: [1, 0.12, 0.1, 1],
      tone: 1.25,
    });
  }
  return {
    form: f,
    wide: 0.84,
    // touched, it warms its wings up
    pose: (t, m, act) => {
      const shiver = act * Math.sin(act * 34) * 0.12;
      m('root', 0, 0, 0);
      m('wingL', 0, 0.08 * Math.sin(t * 0.7) + shiver * 3, -0.01 + shiver);
      m('wingR', 0, -0.08 * Math.sin(t * 0.7) - shiver * 3, 0.01 - shiver);
      for (const s of [-1, 1])
        for (let j = 1; j < 4; j++) m(`e${s}_${j}`, 0, 0, s * 0.06 * Math.sin(t * 1.3 - j * 0.5));
    },
  };
}

/* ---- V: a tern, wings up ---- */
export function tern() {
  const f = new Form();
  const c = 0.44;
  f.joint('root', [c, 0.2, 0]);
  // body, tail, head turned to one side
  f.tube({
    path: [
      [c, 0.02, 0, 0.02],
      [c, 0.07, 0.01, 0.05],
      [c, 0.15, 0.03, 0.078],
      [c, 0.24, 0.04, 0.076],
      [c, 0.31, 0.04, 0.05],
      [c, 0.345, 0.04, 0.03],
    ],
    rings: 60,
    sides: 30,
    dye: (u, v) => blend('bone', 'sky', 0.35 * (1 - v)),
    kind: 2,
    tone: 1.3,
    run: [0.5, 1, 1, 0],
  });
  f.ball({
    at: [c + 0.004, 0.365, 0.065],
    r: 0.046,
    squash: [1.12, 0.92, 1],
    dye: (u, v) => blend('bone', 'soot', smooth(0.5, 0.62, v)),
    tone: 1.25,
  });
  f.tube({
    path: [
      [c + 0.036, 0.358, 0.075, 0.019],
      [c + 0.085, 0.347, 0.085, 0.012],
      [c + 0.135, 0.33, 0.09, 0.002],
    ],
    rings: 20,
    sides: 12,
    dye: (u, v) => blend('madder', 'orange', v),
    tone: 1.1,
    gloss: 0.8,
  });
  f.ball({ at: [c + 0.026, 0.374, 0.103], r: 0.008, dye: '#2b211b', tone: 0.3, gloss: 1 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      blade(f, {
        from: [c + s * 0.012 * i, 0.06],
        way: -Math.PI / 2 + s * (0.1 + i * 0.13),
        long: 0.09 + i * 0.03,
        wide: 0.02,
        z: -0.01 - i * 0.006,
        kind: 2,
        dye: (u, v) => blend('bone', 'sky', 0.4 + v * 0.4),
        us: 6,
        vs: 14,
      });
    // the arm: shoulder, elbow, wrist, tip
    const arm = curve([
      [c + s * 0.05, 0.26, 0.03, 0.052],
      [c + s * 0.105, 0.4, 0.04, 0.046],
      [c + s * 0.155, 0.57, 0.04, 0.038],
      [c + s * 0.215, 0.73, 0.03, 0.028],
      [c + s * 0.285, 0.87, 0.02, 0.017],
      [c + s * 0.345, 0.965, 0.01, 0.003],
    ]);
    const n = s < 0 ? 'l' : 'r';
    const many = 6;
    f.chain(n, arm, many, 'root');
    const first = f.names[`${n}0`];
    // flight feathers first, each a little over the next, all of them reaching up and out
    for (let i = 0; i < 17; i++) {
      const t = 0.05 + (i / 16) * 0.86;
      const p = arm(t);
      const far = t > 0.5;
      const long = far ? mix(0.27, 0.16, (t - 0.5) / 0.41) : mix(0.17, 0.27, t / 0.5);
      const out = mix(0.02, 0.98, smooth(0, 0.95, t));
      blade(f, {
        from: [p[0], p[1] - 0.004],
        way: s > 0 ? out - 0.1 : Math.PI - out + 0.1,
        long,
        wide: 0.03,
        z: p[2] - 0.026 - i * 0.0012,
        lean: 0.006,
        bend: s * 0.34,
        start: 0.3,
        taper: 0.6,
        us: 8,
        vs: 24,
        joint: first + t * (many - 1),
        dye: (u, v) =>
          blend(blend('bone', 'sky', 0.3 + 0.5 * v), 'soot', smooth(0.66, 0.95, v) * (0.25 + 0.65 * t)),
        kind: 2,
        tone: 1.25,
      });
    }
    // two rows of small feathers over their roots
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 14; i++) {
        const t = 0.03 + (i / 13) * (0.8 - row * 0.1);
        const p = arm(t);
        const out = mix(0.12, 1.0, t);
        blade(f, {
          from: [p[0], p[1]],
          way: s > 0 ? out - 0.05 : Math.PI - out + 0.05,
          long: (0.15 - row * 0.055) * (1 - 0.3 * t),
          wide: 0.025,
          z: p[2] - 0.008 + row * 0.012 - i * 0.0008,
          bend: s * 0.1,
          start: 0.3,
          us: 6,
          vs: 12,
          joint: first + t * (many - 1),
          dye: (u, v) => blend('bone', 'sky', 0.15 + 0.55 * v),
          kind: 2,
          tone: 1.28,
        });
      }
    f.tube({
      path: arm,
      span: [first, many],
      rings: 70,
      sides: 20,
      flat: 0.7,
      dye: (u, v) => blend('bone', 'sky', 0.25 + 0.2 * Math.sin(v * 30)),
      tone: 1.28,
      run: [0.5, 1, 1, 0],
    });
  }
  return {
    form: f,
    wide: 0.9,
    // touched, it beats its wings twice
    pose: (t, m, act) => {
      const beat = Math.sin(t * 1.15) + act * 5 * Math.sin(act * 12);
      m('root', 0, 0.05 * Math.sin(t * 0.5), 0);
      for (const [n, s] of [
        ['l', -1],
        ['r', 1],
      ])
        for (let j = 0; j < 6; j++)
          m(
            `${n}${j}`,
            0.05 * beat * (j < 3 ? 1 : 0.5),
            0,
            s * (-0.014 * Math.sin(t * 1.15 - j * 0.5) - 0.05 * act * Math.sin(act * 12 - j * 0.5)),
          );
    },
  };
}

/* ---- R: a bird with too much beak ---- */
export function bigbill() {
  const f = new Form();
  f.joint('root', [0.18, 0.4, 0]);
  const r = dice(3);
  // tail
  for (let i = 0; i < 5; i++)
    blade(f, {
      from: [0.165 - i * 0.006, 0.36],
      way: -Math.PI / 2 - 0.15 + i * 0.06,
      long: 0.345 + 0.012 * (i % 2),
      wide: 0.03,
      z: 0.0 + i * 0.007,
      start: 0.35,
      taper: 0.45,
      vs: 34,
      dye: (u, v) => blend('indigo', 'verdigris', v * 0.5 + i * 0.1),
      kind: 2,
      tone: 1.2,
    });
  const body = curve([
    [0.15, 0.24, 0, 0.03],
    [0.165, 0.33, 0.01, 0.088],
    [0.17, 0.47, 0.02, 0.112],
    [0.168, 0.6, 0.02, 0.102],
    [0.175, 0.72, 0.02, 0.083],
    [0.19, 0.82, 0.02, 0.08],
    [0.21, 0.9, 0.02, 0.074],
    [0.215, 0.955, 0.02, 0.045],
    [0.215, 0.975, 0.02, 0.006],
  ]);
  f.tube({
    path: body,
    rings: 110,
    sides: 36,
    dye: (u, v) => {
      const front = 0.5 + 0.5 * Math.sin((u - 0.5) * TAU);
      const bib = smooth(0.42, 0.7, front) * smooth(0.42, 0.58, v) * smooth(0.86, 0.76, v);
      return blend(
        blend(blend('indigo', 'verdigris', 0.4 + 0.3 * Math.sin(v * 9)), 'gamboge', bib),
        'madder',
        smooth(0.42, 0.7, front) * smooth(0.36, 0.41, v) * smooth(0.5, 0.44, v),
      );
    },
    kind: 2,
    run: [0.5, 1, 1, 0],
    tone: 1.24,
  });
  // the folded wing, in three rows
  [
    [8, 0.27, 0.0],
    [7, 0.17, 0.02],
    [6, 0.1, 0.036],
  ].forEach(([n, long, z], row) => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      blade(f, {
        from: [mix(0.075, 0.2, k), mix(0.6, 0.665, Math.sin(k * 2.4)) - row * 0.005],
        way: -Math.PI / 2 - 0.02 + k * 0.05,
        long: long * (1.1 - 0.35 * Math.abs(k - 0.3)),
        wide: 0.024,
        z: 0.085 + 0.035 * Math.sin(k * 3) + z * 0.6,
        start: 0.3,
        taper: 0.5,
        us: 7,
        vs: 20,
        dye: (u, v) => blend(blend('indigo', 'sky', 0.3 + row * 0.2), 'verdigris', v * 0.7 + r() * 0.05),
        kind: 2,
        tone: 1.2,
      });
    }
  });
  // the beak: out from the head, over and back to the breast
  f.joint('head', [0.2, 0.82, 0.02], 'root');
  const bill = curve([
    [0.235, 0.9, 0.03, 0.05],
    [0.31, 0.93, 0.035, 0.068],
    [0.41, 0.93, 0.035, 0.07],
    [0.51, 0.885, 0.035, 0.064],
    [0.575, 0.795, 0.035, 0.055],
    [0.575, 0.69, 0.035, 0.044],
    [0.52, 0.605, 0.035, 0.033],
    [0.43, 0.555, 0.035, 0.021],
    [0.345, 0.54, 0.035, 0.006],
  ]);
  f.tube({
    path: bill,
    joint: f.names.head,
    rings: 120,
    sides: 34,
    flat: 0.75,
    dye: (u, v) => {
      let k = blend('gamboge', 'orange', smooth(0.1, 0.6, v));
      k = blend(k, 'madder', smooth(0.62, 0.8, v));
      k = blend(k, 'verdigris', smooth(0.05, 0.0, Math.abs(v - 0.24)) * 0.9);
      return blend(
        k,
        'soot',
        smooth(0.88, 0.94, v) * 0.7 + 0.8 * smooth(0.02, 0.01, Math.abs(u - 0.62)) * smooth(0.99, 0.9, v),
      );
    },
    run: [1, 0, 0.5, 1],
    tone: 1.2,
    gloss: 1,
  });
  // the lower half of it, which can clack
  f.joint('jaw', [0.24, 0.885, 0.03], 'head');
  f.tube({
    joint: f.names.jaw,
    path: [
      [0.24, 0.872, 0.03, 0.03],
      [0.31, 0.882, 0.034, 0.036],
      [0.41, 0.876, 0.034, 0.034],
      [0.488, 0.838, 0.034, 0.029],
      [0.532, 0.77, 0.034, 0.022],
      [0.532, 0.695, 0.034, 0.014],
      [0.5, 0.635, 0.034, 0.003],
    ],
    rings: 60,
    sides: 20,
    flat: 0.7,
    dye: (u, v) => blend('orange', 'madder', smooth(0.2, 0.9, v)),
    run: [1, 0, 0.5, 1],
    tone: 1.05,
    gloss: 1,
  });
  f.ball({ at: [0.225, 0.905, 0.082], r: 0.03, dye: dye.sky, tone: 1.3 });
  f.ball({ at: [0.228, 0.905, 0.1], r: 0.018, dye: '#2b211b', tone: 0.3, gloss: 1 });
  // legs, one after the other
  [0.05, -0.05].forEach((z, i) => {
    const o = i * 0.055;
    f.tube({
      path: [
        [0.2, 0.43, z, 0.05],
        [0.28 + o, 0.36, z, 0.052],
        [0.355 + o, 0.28, z, 0.034],
        [0.385 + o, 0.245, z, 0.022],
      ],
      rings: 40,
      sides: 20,
      dye: (u, v) => blend('indigo', 'verdigris', v),
      kind: 2,
      tone: 1.2,
      run: [0.5, 1, 1, 0],
    });
    f.tube({
      path: [
        [0.38 + o, 0.255, z, 0.021],
        [0.45 + o, 0.15, z, 0.018],
        [0.52 + o, 0.045, z, 0.019],
        [0.53 + o, 0.03, z, 0.012],
      ],
      rings: 40,
      sides: 14,
      dye: dye.orange,
      kind: 4,
      tone: 1.2,
    });
    for (const [dx, dy] of [
      [0.095, -0.012],
      [0.08, 0.018],
      [-0.055, -0.014],
    ])
      f.tube({
        path: [
          [0.525 + o, 0.04, z, 0.015],
          [0.525 + o + dx * 0.5, 0.036 + dy * 0.4, z + 0.01, 0.014],
          [0.525 + o + dx * 0.9, 0.022 + dy, z + 0.01, 0.01],
          [0.525 + o + dx * 1.1, 0.005 + dy, z + 0.01, 0.001],
        ],
        rings: 18,
        sides: 10,
        dye: dye.orange,
        kind: 4,
        tone: 1.2,
      });
  });
  return {
    form: f,
    wide: 0.7,
    // touched, it clacks
    pose: (t, m, act) => {
      const look = smooth(0.2, 0.6, Math.sin(t * 0.5)) * 0.03 + act * 0.05;
      m('root', 0, 0.03 * Math.sin(t * 0.6), 0.008 * Math.sin(t * 0.9));
      m('head', 0, 0, look);
      m('jaw', 0, 0, -0.3 * Math.abs(Math.sin(act * 7.5)) * smooth(0, 0.3, act));
    },
  };
}
