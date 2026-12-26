/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dry hills above San Jose, in September.
import { Mesh, MAT, M, TAU, rng, mix, clamp, smooth, fbm, tree, unit, sub, add, mul } from '../make.js';
import { RAD, at, ground, grass, plume, Lights, bands } from './shared.js';

export function bay({ rich = 1 }) {
  const m = new Mesh(200000),
    r = rng(11),
    L = new Lights(),
    D = at(17, 250),
    far = [
      [-34, 16500, 1250, 3600, 2],
      [-14, 18500, 1300, 3600, 2],
      [6, 17500, 1500, 3900, 2],
      [30, 15500, 1250, 3300, 2],
      [48, 14500, 1150, 3000, 2],
      [-58, 14000, 1100, 3000, 2],
      [70, 12500, 1000, 3000, 2],
      [96, 10000, 800, 3000, 2],
      [-84, 11500, 900, 3000, 2],
    ],
    VAL = -520;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      n = fbm(x / 9 + 12, y / 9 + 3, 3, 4) - 0.5,
      roll = fbm(x / 95 + 2, y / 95 + 7, 5, 4) - 0.5;
    let z =
      -0.42 -
      0.1 * Math.min(R, 26) * smooth(-0.2, 0.6, y / (R + 0.001)) +
      n * 0.7 * smooth(2, 14, R) +
      roll * 22 * smooth(14, 120, R) -
      48 * smooth(10, 150, y) -
      150 * smooth(330, 1500, R) -
      330 * smooth(900, 4200, R);
    const [dx, dy] = [x - D[0], y - D[1]],
      q = Math.hypot(dx * 0.55 + dy * 0.1, dy) / 74;
    z = mix(z, Math.max(z, 11.5 + n), Math.exp(-(q ** 2.4)));
    const q2 = Math.hypot(x + 210, y - 420) / 170;
    z = mix(z, Math.max(z, -4 + roll * 14), Math.exp(-(q2 ** 2.2)));
    if (R > 3000)
      z = Math.max(z, VAL + bands([x, y], R, far) * (0.52 + 0.96 * fbm(x / 1500 + 3, y / 1500, 9, 6)));
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 4, y / 4, 31, 3),
      oak = R > 260 && R < 5000 ? smooth(0.52, 0.62, fbm(x / 46, y / 46, 13, 4)) : 0;
    const c = R > 4200 ? [58, 66, 62] : [mix(150, 186, g), mix(118, 150, g), mix(64, 88, g)];
    return [
      c.map((v, i) => mix(v, [38, 50, 32][i], oak)),
      smooth(0.8, 0.88, g) * (R < 60 ? 0.8 : 0),
      clamp(0.7 + g * 0.35),
    ];
  };
  ground(m, h, look, { fine: rich, from: -2, to: 2 });
  // the observatory on the ridge: one big dome open to the sky, a small one, and the long low building between
  {
    const z = h(...D) - 0.8;
    m.m = M.all(M.at(D[0], D[1], z), M.rz(-0.16));
    m.mat = MAT.plain;
    m.col('#d9d8d2');
    const drum = (x, y, a, hh, slit) => {
      m.mat = MAT.plain;
      m.col('#d2cfc6');
      m.turned(
        x,
        y,
        0,
        [
          [0, a * 1.02],
          [hh * 0.92, a * 1.02],
          [hh * 0.94, a * 1.07],
          [hh, a * 1.07],
        ],
        { n: 40 },
      );
      const A = 48,
        B = 14,
        id = [],
        gap = 0.17;
      m.col('#e9e8e4');
      for (let j = 0; j <= B; j++) {
        id.push([]);
        for (let i = 0; i <= A; i++) {
          const t = -Math.PI / 2 + slit + gap + ((TAU - 2 * gap) * i) / A,
            e = (((j / B) * Math.PI) / 2) * 0.985,
            k = Math.cos(e),
            rib = 1 + (i % 4 === 0 ? 0.008 : 0),
            q = Math.min(1, k * 1.0);
          id[j].push(
            m.put(
              [x + Math.cos(t) * a * q * rib, y + Math.sin(t) * a * q * rib, hh + Math.sin(e) * a * rib],
              [Math.cos(t) * k, Math.sin(t) * k, Math.sin(e)],
            ),
          );
        }
        if (j) for (let i = 0; i < A; i++) m.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
      } // the dark inside, with a dim red lamp for the eyes
      const s = [-Math.sin(-Math.PI / 2 + slit), Math.cos(-Math.PI / 2 + slit), 0];
      m.mat = MAT.glow;
      m.glow = 0.3;
      for (let j = 0; j < 8; j++) {
        const e0 = (j / 8) * 1.45,
          e1 = ((j + 1) / 8) * 1.45,
          P = (e, o) => [
            x + Math.cos(-Math.PI / 2 + slit) * a * 0.9 * Math.cos(e) + s[0] * o * a * 0.17,
            y + Math.sin(-Math.PI / 2 + slit) * a * 0.9 * Math.cos(e) + s[1] * o * a * 0.17,
            hh + Math.sin(e) * a * 0.9,
          ];
        m.c = [mix(170, 60, j / 8), mix(38, 12, j / 8), mix(20, 8, j / 8)];
        m.flat(P(e0, -1), P(e0, 1), P(e1, 1), P(e1, -1));
      }
      m.glow = 0;
      m.mat = MAT.plain;
      m.col('#c9c7bf');
      for (const o of [-1, 1]) {
        const P = [];
        for (let j = 0; j <= 14; j++) {
          const e = (j / 14) * 1.55;
          P.push([
            x + Math.cos(-Math.PI / 2 + slit) * a * 1.03 * Math.cos(e) + s[0] * o * a * 0.185,
            y + Math.sin(-Math.PI / 2 + slit) * a * 1.03 * Math.cos(e) + s[1] * o * a * 0.185,
            hh + Math.sin(e) * a * 1.03,
          ]);
        }
        m.pipe(P, a * 0.028, { n: 5 });
      }
    };
    drum(0, 0, 12, 9.5, -0.45);
    drum(-46, 3, 5.2, 7, 0.5);
    m.col('#cbc6ba');
    m.box(-42, -3.5, 0, 32, 8, 6.2);
    m.col('#8a5140');
    m.flat([-42.5, -4, 6.2], [-9.5, -4, 6.2], [-9.5, 0.5, 8.6], [-42.5, 0.5, 8.6]);
    m.mat = MAT.glow;
    for (let i = 0; i < 9; i++) {
      const lit = [2, 3, 7].includes(i);
      m.glow = lit ? 0.55 : 0.02;
      m.c = lit ? [255, 176, 96] : [40, 46, 60];
      m.flat(
        [-40 + i * 3.4, -3.56, 2],
        [-38.6 + i * 3.4, -3.56, 2],
        [-38.6 + i * 3.4, -3.56, 4.6],
        [-40 + i * 3.4, -3.56, 4.6],
      );
    }
    m.glow = 0;
    m.m = null;
    const w = M.point(M.all(M.at(D[0], D[1], z), M.rz(-0.16)), [-28, -4.5, 3.4]);
    L.add(w, 1.6, '#ffb870');
  }
  // oaks, a fence going downhill, and two deer who have stopped to look
  const grow = (az, d, o) => {
    const [x, y] = at(az, d);
    tree(m, x, y, h(x, y), { kind: 'oak', col: '#414a2c', bark: '#574c40', ...o });
  };
  grow(47, 21, { seed: 3, h: 8.2, n: 15000 * rich, leaf: 0.13, girth: 1.4, lean: -0.6 });
  grow(-52, 27, { seed: 8, h: 9, n: 10000 * rich, leaf: 0.17, girth: 1.4 });
  for (let i = 0; i < 34; i++) {
    const a = -70 + r() * 140,
      d = 70 + r() ** 1.5 * 330,
      [x, y] = at(a, d);
    if (Math.hypot(x - D[0], y - D[1]) < 56 || (Math.abs(a - 17) < 8 && d < 250 && h(x, y) > -14)) continue;
    tree(m, x, y, h(x, y), { kind: 'oak', seed: 40 + i, h: 7 + r() * 5, n: 700, leaf: 0.62, col: '#3b452a' });
  }
  m.mat = MAT.wood;
  m.col('#7d7163');
  let was = null;
  for (let i = 0; i < 17; i++) {
    const y = 5.5 + i * 3.1,
      x = -4.6 - i * 0.75 + Math.sin(i * 0.8) * 0.5,
      z = h(x, y),
      t = [x + (r() - 0.5) * 0.1, y, z + 1.12 + (r() - 0.5) * 0.1];
    m.pipe([[x, y, z - 0.2], t], [0.055, 0.045], { n: 6 });
    if (was)
      for (const k of [0.95, 0.62, 0.3]) {
        const a = [was[0], was[1], was[2] - 1.12 + k * 1.1],
          b = [t[0], t[1], t[2] - 1.12 + k * 1.1],
          c = mul(add(a, b), 0.5);
        c[2] -= 0.06;
        m.pipe([a, c, b], 0.006, { n: 3, cap: false });
      }
    was = t;
  }
  for (const [az, d, tn, s, up] of [
    [7.6, 24, 1.3, 1, 1],
    [10.6, 26.5, 1.9, 0.92, 0],
  ]) {
    const [x, y] = at(az, d),
      z = h(x, y);
    deer(m, x, y, z, tn, s, up);
  }
  // the valley, full of lamps, and the road down to it
  for (let i = 0; i < 15000 * rich; i++) {
    const a = (-58 + r() * 108) * RAD,
      d = 3900 + r() ** 1.25 * 8200,
      s = 170,
      x = Math.round((Math.sin(a) * d) / s) * s,
      y = Math.cos(a) * d,
      q = r() < 0.5,
      X = q ? x + (r() - 0.5) * 26 : Math.sin(a) * d,
      Y = q ? y : Math.round(y / s) * s + (r() - 0.5) * 26,
      z = h(X, Y);
    if (z > VAL + 45 || r() > smooth(0.3, 0.62, fbm(X / 900 + 5, Y / 900, 15, 3))) continue;
    const mv = q && r() < 0.1 ? [0, (r() < 0.5 ? -1 : 1) * 22] : [0, 0];
    L.add(
      [X, Y, z + 9],
      4 + r() * r() * 9,
      mv[1] > 0
        ? '#ff5a3c'
        : mv[1] < 0
          ? '#fff4e0'
          : r() < 0.66
            ? '#ffb062'
            : r() < 0.8
              ? '#fff2dc'
              : '#cfe2ff',
      mv,
      0.6,
    );
  }
  const pr = rng(7);
  for (let i = 0; i < 110; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = s * (28 + pr() * 48),
      d = 1.2 + pr() * 2.8,
      [x, y] = at(a, d);
    plume(m, x, y, h(x, y), 0.42 + pr() * 0.5, {
      lean: [(pr() - 0.5) * 0.8 - s * 0.1, (pr() - 0.5) * 0.4],
      r: pr,
      col: '#b39a5e',
      head: '#e0c98c',
      fat: 1.1,
    });
  }
  return {
    m,
    grass: grass(h, Math.round(50000 * rich), {
      r1: 40,
      tall: 0.36,
      seed: 9,
      from: -1.5,
      to: 1.5,
      keep: (x, y, q) => (Math.abs(Math.atan2(x, y)) < 0.36 && q < 3 ? 0.6 : 1),
    }),
    lights: L.bytes(),
    water: null,
    haze: 9000,
    blade: [
      [0.3, 0.2, 0.085],
      [0.62, 0.47, 0.24],
    ],
    lamps: [],
    near: 60,
  };
}
function deer(m, x, y, z, turn, s, up) {
  const was = m.m,
    k = s;
  m.m = M.all(M.at(x, y, z), M.rz(-turn), M.size(k));
  m.mat = MAT.cloth;
  m.col('#8a6a48');
  const R = (P, X, Z) => ({ p: P, x: X, z: Z, s: [1, 0, 0], f: [0, 0, 1] });
  m.loft(
    [
      R([0, -0.72, 0.98], 0.05, 0.06),
      R([0, -0.62, 0.96], 0.13, 0.16),
      R([0, -0.3, 0.93], 0.165, 0.2),
      R([0, 0.15, 0.93], 0.16, 0.205),
      R([0, 0.45, 0.97], 0.14, 0.19),
      R([0, 0.58, 1.02], 0.08, 0.12),
    ],
    { n: 10 },
  );
  const neck = up
      ? [
          [0, 0.48, 1.02],
          [0, 0.68, 1.28],
          [0, 0.78, 1.5],
        ]
      : [
          [0, 0.48, 0.98],
          [0, 0.78, 0.86],
          [0, 1.02, 0.62],
        ],
    e = neck[2];
  m.pipe(neck, [0.115, 0.075, 0.062], { n: 8 });
  const nose = add(e, unit(up ? [0.45, 0.8, -0.18] : [0, 0.45, -0.9]), 0.27);
  m.pipe(
    [
      add(e, unit(sub(nose, e)), -0.06),
      add(e, unit(sub(nose, e)), 0.06),
      add(e, unit(sub(nose, e)), 0.2),
      nose,
    ],
    [0.05, 0.07, 0.042, 0.026],
    { n: 8 },
  );
  for (const o of [-1, 1]) {
    m.pipe(
      [add(e, [o * 0.05, 0, 0.04]), add(e, [o * 0.16, -0.03, 0.13]), add(e, [o * 0.21, -0.03, 0.15])],
      [0.03, 0.035, 0.006],
      { n: 5 },
    );
    for (const [Y, b] of [
      [0.42, 0],
      [-0.52, 1],
    ])
      m.pipe(
        [
          [o * 0.09, Y, 0.86],
          [o * 0.1, Y + (b ? 0.06 : 0.01), 0.48],
          [o * 0.1, Y - (b ? 0.04 : 0), 0.24],
          [o * 0.1, Y + 0.02, 0],
        ],
        [0.075, 0.032, 0.021, 0.026],
        { n: 6 },
      );
  }
  m.col('#e8dfcf');
  m.pipe(
    [
      [0, -0.72, 1.0],
      [0, -0.82, 0.84],
    ],
    [0.045, 0.02],
    { n: 5 },
  );
  m.m = was;
}
