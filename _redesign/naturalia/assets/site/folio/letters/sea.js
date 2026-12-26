/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four that live in the sea: a coiled one with a hundred arms, an octopus, a squid, a prawn.
import { blend, dye } from '../dyes.js';
import { Form, curve } from '../form.js';
import { dice, mix, smooth, TAU } from '../sums.js';

const about = (f, [cx, cy], a, r, z = 0, thick = 0.02) => [
  cx + Math.cos(a) * r,
  cy + Math.sin(a) * r,
  z,
  thick,
];
const wave = (t, n) => Math.sin(t * n);

/* ---- P: an open shell coiled round nothing, and its arms hanging straight down ---- */
export function coil() {
  const f = new Form();
  const r = dice(4);
  f.joint('root', [0.2, 0.55, 0]);
  const mid = [0.39, 0.695];
  const turns = 1.62;
  const spiral = (t) => {
    const a = Math.PI + 0.12 - (1 - t) * TAU * turns;
    const far = 0.226 * Math.pow(1.95, -(1 - t) * turns);
    return about(
      f,
      mid,
      a,
      far,
      0.05 * (1 - t),
      Math.max(0.004, 0.099 * Math.pow(2.2, -(1 - t) * turns) * smooth(-0.02, 0.05, t)),
    );
  };
  const flame = (u, v) => {
    // brown flames that start on the back and give out before they reach the sides
    const back = Math.cos((u - 0.25) * TAU); // towards the outside of the coil
    const s = wave(v * 74 + Math.sin(u * TAU * 2) * 0.9, 1) * 0.5 + 0.5;
    return blend(
      'bone',
      'madder',
      smooth(0.42, 0.62, s * 0.62 + back * 0.36 + 0.06) * 0.95 * smooth(1, 0.8, v),
    );
  };
  f.tube({
    path: spiral,
    rings: 220,
    sides: 40,
    dye: flame,
    section: (a, t) => 1 + 0.02 * Math.sin(t * 420),
    flat: 0.9,
    gloss: 0.9,
    run: [0, 1, 0.5, 1],
    tone: 1.18,
    kind: 0,
  });
  // the lip of the shell, the hood, the eye
  const e = spiral(1);
  f.tube({
    path: [
      [e[0] - 0.002, e[1] + 0.012, 0, 0.099],
      [e[0] + 0.004, e[1] - 0.008, 0, 0.103],
      [e[0] + 0.006, e[1] - 0.02, 0, 0.09],
    ],
    rings: 8,
    dye: dye.cream,
    tone: 1.2,
  });
  f.tube({
    path: [
      [e[0], e[1] + 0.03, 0, 0.05],
      [e[0] + 0.003, e[1] - 0.03, 0.01, 0.085],
      [e[0] + 0.004, e[1] - 0.09, 0.012, 0.08],
      [e[0] + 0.004, e[1] - 0.14, 0.01, 0.05],
    ],
    rings: 24,
    dye: (u, v) => blend('rose', 'madder', v * 0.8 + 0.2 * Math.sin(u * 40)),
    tone: 1.15,
    kind: 3,
  });
  f.ball({ at: [e[0] + 0.03, e[1] - 0.065, 0.075], r: 0.027, dye: dye.gamboge, gloss: 1, tone: 1.25 });
  f.ball({
    at: [e[0] + 0.033, e[1] - 0.065, 0.092],
    r: 0.013,
    dye: '#3a2a20',
    gloss: 1,
    tone: 0.3,
    turn: 0.2,
  });
  // the arms
  for (let i = 0; i < 15; i++) {
    const k = i / 14;
    const x = e[0] - 0.062 + k * 0.13;
    const long = 0.02 + r() * 0.13;
    const z = 0.03 * Math.cos((k - 0.5) * 9 + i * 2.1);
    const bend = (r() - 0.5) * 0.05;
    const line = curve([
      [x, e[1] - 0.09, z, 0.017],
      [x + bend * 0.4, e[1] - 0.24, z, 0.0165],
      [x - bend, mix(e[1] - 0.3, long, 0.5), z, 0.014],
      [x + bend * 1.3, long + 0.02, z, 0.0095],
      [x + bend * 1.3 + 0.022 * Math.sign(bend), long, z, 0.004],
    ]);
    f.chain(`arm${i}_`, line, 6, 'root');
    f.tube({
      path: line,
      span: [f.names[`arm${i}_0`], 6],
      rings: 44,
      sides: 12,
      dye: (u, v) => blend(i % 3 ? 'rose' : 'cream', 'madder', 0.15 + v * 0.75),
      kind: 4,
      tone: 1.22,
    });
  }
  return {
    form: f,
    wide: 0.68,
    // touched, it spreads its arms like a skirt
    pose: (t, m, act) => {
      m('root', 0, 0, 0.012 * Math.sin(t * 0.7) - act * 0.06);
      for (let i = 0; i < 15; i++)
        for (let j = 1; j < 6; j++)
          m(
            `arm${i}_${j}`,
            0,
            0,
            0.035 * Math.sin(t * 1.1 - j * 0.8 + i * 0.7) * j * 0.4 +
              act * (i - 7) * 0.03 * Math.cos(j * 1.1 - act * 2),
          );
    },
  };
}

/* ---- G: one great arm with the octopus at the end of it ---- */
export function octopus() {
  const f = new Form();
  f.joint('root', [0.6, 0.82, 0]);
  const line = curve([
    [0.62, 0.8, 0.02, 0.088],
    [0.47, 0.905, 0.02, 0.092],
    [0.27, 0.86, 0.01, 0.094],
    [0.125, 0.67, 0, 0.092],
    [0.105, 0.43, 0, 0.087],
    [0.185, 0.2, 0, 0.082],
    [0.365, 0.085, 0, 0.077],
    [0.555, 0.105, 0.01, 0.07],
    [0.67, 0.225, 0.02, 0.064],
    [0.68, 0.365, 0.03, 0.056],
    [0.59, 0.445, 0.05, 0.047],
    [0.485, 0.425, 0.07, 0.037],
    [0.46, 0.345, 0.08, 0.027],
    [0.515, 0.305, 0.08, 0.019],
    [0.55, 0.345, 0.08, 0.011],
    [0.525, 0.365, 0.085, 0.004],
  ]);
  const many = 22;
  f.chain('a', line, many, 'root');
  const span = [f.names.a0, many];
  const inner = (u) => smooth(0.35, 0.8, -Math.cos((u - 0.75) * TAU) * -1);
  f.tube({
    path: line,
    span,
    rings: 200,
    sides: 36,
    dye: (u, v) =>
      blend(
        blend('orange', 'madder', 0.5 + 0.5 * Math.sin(v * 60 + Math.sin(u * TAU * 3) * 2)),
        'cream',
        inner(u) * 0.85,
      ),
    kind: 3,
    run: [0, 1, 0.5, 1],
    tone: 1.1,
    gloss: 0.5,
  });
  // cups, two rows of them, along the inside of the curl
  for (let i = 0; i < 46; i++) {
    const t = 0.055 + 0.9 * Math.pow(i / 46, 0.94);
    const [p, q] = [line(t), line(Math.min(1, t + 0.004))];
    const way = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const r = p[3];
    const inn = [Math.cos(way + Math.PI / 2), Math.sin(way + Math.PI / 2)];
    const row = i % 2;
    const lean = row ? 0.38 : 0.98;
    const c = [
      p[0] + inn[0] * r * Math.cos(lean),
      p[1] + inn[1] * r * Math.cos(lean),
      p[2] + r * Math.sin(lean),
    ];
    const out = [inn[0] * Math.cos(lean), inn[1] * Math.cos(lean), Math.sin(lean)];
    const s = r * (0.3 - 0.08 * t);
    cup(f, c, out, s, span[0] + t * (many - 1));
  }
  // the animal itself, looking at us over its own arm
  f.tube({
    path: [
      [0.575, 0.79, 0.05, 0.05],
      [0.63, 0.83, 0.07, 0.09],
      [0.685, 0.895, 0.06, 0.098],
      [0.735, 0.955, 0.03, 0.07],
      [0.76, 0.985, 0.02, 0.01],
    ],
    rings: 40,
    sides: 32,
    joint: 0,
    dye: (u, v) => blend('orange', 'madder', 0.5 + 0.5 * Math.sin(v * 26 + Math.sin(u * TAU * 2) * 2)),
    kind: 3,
    tone: 1.12,
    gloss: 0.5,
  });
  for (const [x, y, z] of [
    [0.6, 0.875, 0.13],
    [0.675, 0.81, 0.135],
  ]) {
    f.ball({ at: [x, y, z], r: 0.03, dye: dye.gamboge, tone: 1.25, gloss: 1 });
    f.ball({
      at: [x + 0.003, y - 0.002, z + 0.017],
      r: 0.018,
      squash: [1.25, 0.5, 1],
      dye: '#2b211b',
      tone: 0.3,
      gloss: 1,
      turn: 0.5,
    });
  }
  // the other arms, short from here, curling out of the way
  const r = dice(9);
  for (let i = 0; i < 4; i++) {
    const a = -0.9 + i * 0.42;
    const pts = [];
    for (let k = 0; k <= 9; k++) {
      const s = k / 9;
      const b = a + s * s * 4.6 * (i % 2 ? 1 : -1);
      const last = pts[k - 1] ?? [0.665, 0.785, 0.03];
      const step = 0.034 * (1 - s * 0.6);
      pts.push([
        last[0] + Math.cos(b) * step,
        last[1] + Math.sin(b) * step,
        0.02 + 0.05 * r() * s,
        mix(0.033, 0.005, s),
      ]);
    }
    const l = curve(pts);
    f.chain(`b${i}_`, l, 5, 'root');
    f.tube({
      path: l,
      span: [f.names[`b${i}_0`], 5],
      rings: 40,
      sides: 14,
      dye: (u, v) => blend('orange', 'madder', v),
      kind: 3,
      tone: 1.1,
    });
  }
  return {
    form: f,
    wide: 0.8,
    // touched, the end of the arm curls up tight and lets go
    pose: (t, m, act) => {
      m('root', 0, 0.05 * Math.sin(t * 0.5), 0.02 * Math.sin(t * 0.8) + act * 0.08);
      for (let j = 1; j < many; j++) {
        const end = smooth(0.55, 1, j / many);
        m(
          `a${j}`,
          0,
          0,
          0.004 * Math.sin(t * 0.9 - j * 0.5) + end * (0.05 * Math.sin(t * 0.8 - j * 0.35) + act * 0.1),
        );
      }
      for (let i = 0; i < 4; i++)
        for (let j = 1; j < 5; j++) m(`b${i}_${j}`, 0, 0, 0.13 * Math.sin(t * 1.2 - j * 0.7 + i * 1.9));
    },
  };
}
function cup(f, at, out, r, joint) {
  // a ring with a hollow in it, facing `out`
  const up = Math.abs(out[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const a = [
    out[1] * up[2] - out[2] * up[1],
    out[2] * up[0] - out[0] * up[2],
    out[0] * up[1] - out[1] * up[0],
  ];
  const l = Math.hypot(...a);
  const x = a.map((v) => v / l);
  const y = [out[1] * x[2] - out[2] * x[1], out[2] * x[0] - out[0] * x[2], out[0] * x[1] - out[1] * x[0]];
  const shape = [
    [1.05, -0.5],
    [1.12, 0.1],
    [0.98, 0.42],
    [0.74, 0.45],
    [0.5, 0.2],
    [0.02, 0],
  ];
  const line = curve(shape.map(([p, q]) => [p, q, 0]));
  f.skin({
    us: 16,
    vs: 10,
    closed: true,
    joint,
    dye: (u, v) => blend('bone', 'rose', smooth(0.55, 1, v)),
    tone: (u, v) => mix(1.3, 0.55, smooth(0.6, 1, v)),
    open: 0.8,
    at: (u, v) => {
      const [p, q] = line(v);
      const b = u * TAU;
      return [0, 1, 2].map((k) => at[k] + (x[k] * Math.cos(b) * p + y[k] * Math.sin(b) * p + out[k] * q) * r);
    },
    skinAt: (u, v) => [u * 64, v * 24],
    run: [0, 1, 1, 0],
  });
}

/* ---- A: a squid, its arms parted ---- */
export function squid() {
  const f = new Form();
  f.joint('root', [0.41, 0.52, 0]);
  const spots = (u, v) => {
    const s = Math.sin(u * TAU * 9 + Math.sin(v * 30)) * Math.sin(v * 58 + Math.sin(u * TAU * 4) * 1.4);
    return blend(blend('rose', 'cream', 0.35), 'madder', smooth(0.35, 0.75, s) * 0.8 + 0.12);
  };
  f.tube({
    path: [
      [0.41, 1.02, 0, 0.004],
      [0.41, 0.99, 0, 0.022],
      [0.41, 0.9, 0, 0.05],
      [0.41, 0.79, 0, 0.077],
      [0.41, 0.7, 0, 0.09],
      [0.41, 0.645, 0, 0.09],
      [0.41, 0.63, 0, 0.076],
    ],
    rings: 90,
    sides: 36,
    dye: spots,
    tone: 1.15,
    gloss: 0.7,
  });
  // fins, two soft blades low on the cone so that the point stays a point
  for (const s of [-1, 1])
    f.skin({
      us: 22,
      vs: 30,
      flip: s > 0,
      at: (u, v) => {
        const y = mix(0.985, 0.655, v);
        const far = 0.1 * Math.pow(Math.sin(Math.pow(v, 1.5) * Math.PI), 0.75);
        const inn = mix(0.018, 0.08, v);
        return [0.41 + s * (inn + far * u), y - 0.02 * u * u, 0.012 * Math.sin(v * 9) * u];
      },
      dye: (u, v) => blend(spots(u * 0.2, v), 'cream', u * 0.5),
      skinAt: (u, v) => [u * 32, v * 60],
      run: [1, 0.15, 0, 1],
      tone: (u) => 1.1 + 0.1 * u,
    });
  // the head, and an eye on either side
  f.tube({
    path: [
      [0.41, 0.66, 0.01, 0.05],
      [0.41, 0.615, 0.02, 0.072],
      [0.41, 0.56, 0.02, 0.07],
      [0.41, 0.51, 0.02, 0.04],
    ],
    rings: 24,
    dye: spots,
    tone: 1.15,
  });
  for (const s of [-1, 1]) {
    f.ball({ at: [0.41 + s * 0.062, 0.59, 0.05], r: 0.031, dye: dye.sea, tone: 1.3, gloss: 1 });
    f.ball({ at: [0.41 + s * 0.066, 0.59, 0.068], r: 0.017, dye: '#2b211b', tone: 0.3, gloss: 1 });
  }
  const r = dice(21);
  const names = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2;
      const end = [0.41 + s * (0.33 + k * 0.045), 0.012 + r() * 0.05];
      const z = 0.035 * (i % 2 ? 1 : -1) + 0.02 * (r() - 0.5);
      const curl = (r() > 0.5 ? 1 : -1) * 0.022;
      const line = curve([
        [0.41 + s * (0.034 + k * 0.012), 0.545, z * 0.5, 0.03],
        [0.41 + s * (0.115 + k * 0.028), 0.39, z, 0.036],
        [mix(0.41, end[0], 0.64), 0.23, z, 0.033],
        [mix(0.41, end[0], 0.87), 0.1, z, 0.025],
        [end[0], end[1] + 0.012, z, 0.012],
        [end[0] + curl, end[1] + 0.004, z, 0.007],
        [end[0] + curl * 0.8, end[1] + 0.024, z, 0.003],
      ]);
      const n = `${s < 0 ? 'l' : 'r'}${i}_`;
      names.push(n);
      f.chain(n, line, 7, 'root');
      f.tube({
        path: line,
        span: [f.names[`${n}0`], 7],
        rings: 60,
        sides: 16,
        dye: (u, v) => blend(i % 2 ? 'cream' : 'rose', 'madder', 0.12 + v * 0.6),
        kind: 4,
        tone: 1.18,
      });
    }
  // the two long ones, holding hands across the middle
  for (const s of [-1, 1]) {
    const line = curve([
      [0.41 + s * 0.05, 0.53, 0.06, 0.018],
      [0.41 + s * 0.135, 0.4, 0.085, 0.018],
      [0.41 + s * 0.17, 0.315, 0.09, 0.019],
      [0.41 + s * 0.12, 0.28, 0.095, 0.024],
      [0.41 + s * 0.03, 0.287 + s * 0.012, 0.1, 0.035],
      [0.41 - s * 0.055, 0.277 + s * 0.012, 0.1 + s * 0.02, 0.029],
      [0.41 - s * 0.1, 0.265 + s * 0.014, 0.1 + s * 0.02, 0.006],
    ]);
    f.tube({
      path: line,
      rings: 70,
      sides: 18,
      dye: (u, v) => blend('cream', 'madder', smooth(0.4, 0.9, v) * 0.7),
      kind: 4,
      tone: 1.2,
    });
  }
  return {
    form: f,
    wide: 0.82,
    // touched, it pulls its arms in and is gone in a cloud of its own (the plate puts the cloud there)
    pose: (t, m, act) => {
      m('root', 0, 0, 0.01 * Math.sin(t * 0.6), 1, [0, act * 0.05, 0]);
      names.forEach((n, i) => {
        for (let j = 1; j < 7; j++)
          m(
            `${n}${j}`,
            0,
            0,
            0.028 * Math.sin(t * 1.3 - j * 0.8 + i * 1.3) * j * 0.45 + act * (n[0] === 'l' ? 0.05 : -0.05),
          );
      });
    },
  };
}

/* ---- G: a prawn, bent double ---- */
export function prawn() {
  const f = new Form();
  f.joint('root', [0.3, 0.88, 0]);
  const back = curve([
    [0.685, 0.795, 0, 0.012],
    [0.615, 0.835, 0, 0.05],
    [0.52, 0.875, 0, 0.082],
    [0.39, 0.885, 0, 0.1],
    [0.255, 0.835, 0, 0.106],
    [0.155, 0.725, 0, 0.1],
    [0.108, 0.575, 0, 0.096],
    [0.108, 0.42, 0, 0.09],
    [0.16, 0.27, 0, 0.084],
    [0.265, 0.155, 0, 0.078],
    [0.4, 0.1, 0, 0.07],
    [0.53, 0.115, 0, 0.061],
    [0.645, 0.185, 0, 0.056],
    [0.7, 0.29, 0, 0.049],
    [0.688, 0.39, 0, 0.042],
    [0.625, 0.435, 0, 0.034],
  ]);
  const many = 14;
  f.chain('a', back, many, 'root');
  const span = [f.names.a0, many];
  const plates = [0.33, 0.42, 0.51, 0.6, 0.69, 0.78, 0.87, 0.95];
  // each plate slides under the one before it: a step in the skin, and a dark line there
  const edge = (t) => {
    let d = 9;
    for (const p of plates) if (t >= p) d = t - p;
    return d;
  };
  const outer = (u) => 0.5 - 0.5 * Math.cos((u - 0.25) * TAU + Math.PI); // 1 on the back of the bend
  f.tube({
    path: back,
    span,
    rings: 260,
    sides: 40,
    section: (a, t) =>
      1 -
      0.1 * smooth(0.0, 0.05, edge(t) < 1 ? 0.05 - edge(t) : 0) * (t > plates[0] ? 1 : 0) +
      0.05 * smooth(0.06, 0.1, edge(t) < 1 ? edge(t) : 0),
    dye: (u, v) => {
      const d = edge(v);
      const band = v > 0.33 ? smooth(0.035, 0.0, Math.abs((d < 1 ? d : 0) - 0.012)) : 0;
      const c = blend('rose', 'orange', 0.35 + 0.65 * outer(u));
      return blend(
        blend(c, 'cream', v < 0.32 ? 0.25 * Math.sin(v * 60 + u * 20) + 0.2 : 0.1),
        'madder',
        band * 0.85 + 0.12,
      );
    },
    tone: (u, v) => 1.16,
    deep: (u, v) => (edge(v) < 0.012 ? 0.75 * (1 - edge(v) / 0.012) : 0),
    gloss: 0.9,
    flat: 0.86,
  });
  // the fan at the end of the tail, turned in, which makes the bar of the letter
  const tip = back(1);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.86 + i * 0.185;
    const long = 0.225 - Math.abs(i - 2) * 0.014;
    f.skin({
      us: 14,
      vs: 26,
      joint: span[0] + many - 1,
      at: (u, v) => {
        const w = 0.034 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.86)), 0.7) * (u * 2 - 1);
        const b = a + v * 0.16;
        const l = v * long;
        return [
          tip[0] - 0.004 + Math.cos(b) * l - Math.sin(b) * w,
          tip[1] + 0.0 + Math.sin(b) * l * 0.92 + Math.cos(b) * w,
          0.03 + (2 - Math.abs(i - 2)) * 0.012 + 0.02 * Math.cos((u * 2 - 1) * 1.4) + 0.01 * i,
        ];
      },
      flip: true,
      dye: (u, v) => blend(blend('orange', 'rose', v), 'madder', smooth(0.72, 0.95, v)),
      skinAt: (u, v) => [u * 20, v * 54],
      run: [1, 0, 0.6, 1],
      tone: 1.15,
    });
  }
  // the beak over the eyes, the eyes on their stalks, and feelers that go round the outside
  f.tube({
    path: [
      [0.56, 0.905, 0.01, 0.022],
      [0.66, 0.9, 0.01, 0.014],
      [0.76, 0.93, 0.01, 0.002],
    ],
    rings: 24,
    sides: 12,
    dye: dye.madder,
    tone: 1.1,
  });
  f.tube({
    path: [
      [0.6, 0.86, 0.05, 0.012],
      [0.65, 0.862, 0.075, 0.012],
    ],
    rings: 6,
    sides: 10,
    dye: dye.cream,
  });
  f.ball({ at: [0.662, 0.864, 0.08], r: 0.025, dye: '#33261f', tone: 0.5, gloss: 1 });
  const feelers = [
    [
      [0.68, 0.81, 0.03, 0.007],
      [0.76, 0.84, 0.04, 0.006],
      [0.8, 0.95, 0.05, 0.005],
      [0.7, 1.03, 0.05, 0.004],
      [0.5, 1.045, 0.04, 0.003],
      [0.3, 1.02, 0.03, 0.0016],
    ],
    [
      [0.69, 0.79, 0.02, 0.007],
      [0.77, 0.77, 0.02, 0.005],
      [0.83, 0.67, 0.02, 0.004],
      [0.83, 0.53, 0.02, 0.003],
      [0.79, 0.45, 0.02, 0.0016],
    ],
  ];
  feelers.forEach((p, i) => {
    const l = curve(p);
    f.chain(`f${i}_`, l, 6, 'root');
    f.tube({ path: l, span: [f.names[`f${i}_0`], 6], rings: 60, sides: 8, dye: dye.madder, tone: 1.2 });
  });
  // legs, in the hollow of the bend
  for (let i = 0; i < 9; i++) {
    const t = i < 5 ? 0.14 + i * 0.045 : 0.44 + (i - 5) * 0.105;
    const [p, q] = [back(t), back(t + 0.01)];
    const w = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
    const [c, s] = [Math.cos(w), Math.sin(w)];
    const long = i < 5 ? 0.17 - i * 0.012 : 0.075;
    const thick = i < 5 ? 0.0095 : 0.017;
    const b = i < 5 ? 0.35 : 0.5;
    const l = curve([
      [p[0] + c * p[3] * 0.8, p[1] + s * p[3] * 0.8, 0.045, thick],
      [
        p[0] + c * (p[3] + long * 0.45) - s * long * 0.12,
        p[1] + s * (p[3] + long * 0.45) + c * long * 0.12,
        0.06,
        thick * 0.9,
      ],
      [
        p[0] + c * (p[3] + long * 0.8) - s * long * b,
        p[1] + s * (p[3] + long * 0.8) + c * long * b,
        0.05,
        thick * 0.6,
      ],
      [
        p[0] + c * (p[3] + long * 0.86) - s * long * b * 1.7,
        p[1] + s * (p[3] + long * 0.86) + c * long * b * 1.7,
        0.04,
        0.002,
      ],
    ]);
    const n = `g${i}_`;
    f.chain(n, l, 3, span[0] + Math.round(t * (many - 1)));
    f.tube({
      path: l,
      span: [f.names[`${n}0`], 3],
      rings: 22,
      sides: 9,
      dye: (u, v) => blend('cream', 'orange', v),
      tone: 1.1,
    });
  }
  return {
    form: f,
    wide: 0.84,
    // touched, it flicks its tail
    pose: (t, m, act) => {
      const flick = act * 2.6;
      for (let j = 1; j < many; j++) m(`a${j}`, 0, 0, 0.005 * Math.sin(t * 0.8 - j * 0.3) + flick * 0.012);
      for (let i = 0; i < 2; i++)
        for (let j = 1; j < 6; j++) m(`f${i}_${j}`, 0, 0, 0.05 * Math.sin(t * 0.9 - j * 0.7 + i * 2));
      for (let i = 0; i < 9; i++)
        m(`g${i}_1`, 0, 0, (i < 5 ? 0.1 : 0.3) * Math.sin(t * (i < 5 ? 1.4 : 4.2) - i * 0.9));
    },
  };
}
