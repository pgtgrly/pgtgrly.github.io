/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A canal in Amsterdam, from the bottom of a small boat.
import { Mesh, MAT, M, TAU, rng, mix, clamp, smooth, tree, person, unit, add, cross } from '../make.js';
import { Lights } from './shared.js';

export function canal({ rich = 1 }) {
  const m = new Mesh(220000),
    r = rng(23),
    L = new Lights(),
    W = -1.25,
    Q = 0.55,
    HALF = 11.5,
    WALL = 19.5,
    lamps = [];
  m.mat = MAT.rock;
  m.col('#5f5a55');
  m.glow = 0;
  for (const s of [-1, 1])
    for (let y = -14; y < 250; y += 6) {
      const a = [s * HALF, y, W - 0.3],
        b = [s * HALF, y + 6, W - 0.3],
        c = [s * HALF, y + 6, Q],
        d = [s * HALF, y, Q];
      m.mat = MAT.brick;
      m.col('#6a5a50');
      m.seed = 0.5;
      s > 0 ? m.flat(a, d, c, b, 0.7) : m.flat(a, b, c, d, 0.7);
      m.mat = MAT.rock;
      m.col('#8d8880');
      m.box(s > 0 ? s * HALF - 0.05 : s * HALF - 0.45, y, Q - 0.16, 0.5, 5.96, 0.2);
      m.mat = MAT.brick;
      m.col('#75594c');
      m.flat(
        [Math.min(s * HALF, s * WALL), y, Q],
        [Math.max(s * HALF, s * WALL), y, Q],
        [Math.max(s * HALF, s * WALL), y + 6, Q],
        [Math.min(s * HALF, s * WALL), y + 6, Q],
        0.8,
      );
    }
  // the houses
  const BR = ['#7a3f33', '#5e3a34', '#8a5a44', '#4a3d3f', '#6d2f2c', '#94705a', '#3f4246', '#7b4a3a'],
    win = (x, z, w, h, lit, c) => {
      m.mat = MAT.plain;
      m.col('#e6e0d2');
      m.ao = 0.85;
      const f = 0.09;
      for (const [a, b, e, g] of [
        [x - f, z - f, w + 2 * f, f],
        [x - f, z + h, w + 2 * f, f],
        [x - f, z, f, h],
        [x + w, z, f, h],
      ])
        m.flat([a, -0.05, b], [a + e, -0.05, b], [a + e, -0.05, b + g], [a, -0.05, b + g]);
      m.box(x - 0.16, -0.14, z - f - 0.07, w + 0.32, 0.14, 0.08);
      m.mat = MAT.glow;
      m.c = lit ? c : [30, 38, 54];
      m.glow = lit || 0.03;
      m.seed = r();
      const a = m.put([x, 0.1, z], [0, -1, 0], 0.9),
        b = m.put([x + w, 0.1, z], [0, -1, 0], 0.9),
        e = m.put([x + w, 0.1, z + h], [0, -1, 0], lit ? 0.45 : 1),
        g = m.put([x, 0.1, z + h], [0, -1, 0], lit ? 0.45 : 1);
      m.quad(a, b, e, g);
      m.glow = 0;
      m.mat = MAT.plain;
      m.col('#ded8ca');
      for (const k of [0.5])
        m.flat(
          [x + w * k - 0.03, 0.02, z],
          [x + w * k + 0.03, 0.02, z],
          [x + w * k + 0.03, 0.02, z + h],
          [x + w * k - 0.03, 0.02, z + h],
        );
      for (const k of h > 1.7 ? [0.33, 0.66] : [0.5])
        m.flat(
          [x, 0.02, z + h * k - 0.025],
          [x + w, 0.02, z + h * k - 0.025],
          [x + w, 0.02, z + h * k + 0.025],
          [x, 0.02, z + h * k + 0.025],
        );
      m.ao = 1;
    };
  const house = (s, y, w, i) => {
    const was = m.m,
      hh = 9.5 + r() * 4.5,
      st = [0, 1, 2, 3, 1, 2][Math.floor(r() * 6)],
      g = 2.6 + w * 0.32 + r() * 0.8,
      cols = w > 6.4 ? 3 : 2 + (r() < 0.35),
      fl = 4,
      br = BR[Math.floor(r() * BR.length)];
    m.m = M.all(M.at(s * WALL, s > 0 ? y + w : y, Q), M.rz(s > 0 ? -Math.PI / 2 : Math.PI / 2));
    m.mat = MAT.brick;
    m.col(br);
    m.seed = r();
    m.ao = 1;
    const half = [[w / 2, 0]];
    if (st === 0) {
      const n = 5;
      for (let k = 0; k < n; k++) {
        const a = (w / 2) * (1 - k / n),
          b = (g * (k + 1)) / n;
        half.push([a, b], [(w / 2) * (1 - (k + 1) / n) + (k === n - 1 ? 0.45 : 0), b]);
      }
    } else if (st === 1) {
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        half.push([mix(w / 2, w * 0.17, smooth(0, 0.62, t) * (1 + 0.14 * Math.sin(t * 6))), g * t]);
      }
      half.push([w * 0.19, g], [w * 0.19, g + 0.18], [0, g + 0.62]);
    } else if (st === 2) {
      half.push(
        [w * 0.22, 0.1],
        [w * 0.235, 0.55],
        [w * 0.2, 1.0],
        [w * 0.2, g * 0.86],
        [w * 0.26, g * 0.88],
        [w * 0.26, g * 0.93],
        [0, g + 0.5],
      );
    } else half.push([w / 2 + 0.12, 0], [w / 2 + 0.12, 0.55], [0, 0.55]);
    // wall below, gable above
    m.flat([0, 0, 0], [w, 0, 0], [w, 0, hh], [0, 0, hh], 0.9);
    const c = m.put([w / 2, 0, hh], [0, -1, 0]);
    for (let k = 1; k < half.length; k++)
      for (const o of [-1, 1])
        m.tri(
          c,
          m.put([w / 2 + o * half[k - 1][0], 0, hh + half[k - 1][1]], [0, -1, 0]),
          m.put([w / 2 + o * half[k][0], 0, hh + half[k][1]], [0, -1, 0]),
        );
    m.mat = MAT.rock;
    m.col('#cfc6b2');
    for (let k = 1; k < half.length; k++)
      for (const o of [-1, 1]) {
        const a = [w / 2 + o * half[k - 1][0], -0.06, hh + half[k - 1][1]],
          b = [w / 2 + o * half[k][0], -0.06, hh + half[k][1]];
        if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.05) m.pipe([a, b], 0.075, { n: 5 });
      }
    if (st === 3) m.box(-0.1, -0.35, hh - 0.25, w + 0.2, 0.4, 0.4);
    m.mat = MAT.brick;
    m.col(br);
    m.flat([0, 9, 0], [0, 0, 0], [0, 0, hh], [0, 9, hh], 0.7);
    m.flat([w, 0, 0], [w, 9, 0], [w, 9, hh], [w, 0, hh], 0.7);
    m.mat = MAT.plain;
    m.col('#3b3336');
    const rg = st === 3 ? 1.6 : g * 0.92;
    m.flat([0, 0.15, hh], [w / 2, 0.15, hh + rg], [w / 2, 9, hh + rg], [0, 9, hh]);
    m.flat([w / 2, 0.15, hh + rg], [w, 0.15, hh], [w, 9, hh], [w / 2, 9, hh + rg]);
    m.mat = MAT.brick;
    m.col('#5a3a32');
    const cx = r() < 0.5 ? 0.3 : w - 1.1;
    m.box(cx, 4, hh + 0.5, 0.8, 0.8, rg + 0.4);
    m.mat = MAT.wood;
    m.col('#3a2c22');
    m.box(w / 2 - 0.09, -0.95, hh + g * 0.62, 0.18, 1, 0.2);
    const fh = [3.3, 3, 2.8, 2.4].map((v) => (v * hh) / 11.5);
    let z = 0.55;
    for (let f = 0; f < fl; f++) {
      const n = f ? cols : cols - 1,
        ww = Math.min(1.25, (w / cols) * 0.58),
        h1 = fh[f] * [0.62, 0.68, 0.64, 0.55][f];
      for (let k = 0; k < n; k++) {
        const x = (f ? (k + 0.5) / cols : (k + 1.5) / cols) * w - ww / 2,
          lit = r() < 0.46 ? 0.32 + r() * 0.6 : 0;
        win(x, z + 0.35, ww, h1, lit, [255, 150 + r() * 50, 66 + r() * 56]);
        if (lit > 0.4 && f === 0) L.add(M.point(m.m, [x + ww / 2, -0.3, z + 0.35 + h1 / 2]), 0.8, '#ffb066');
      }
      if (!f) {
        m.mat = MAT.wood;
        m.col(['#1f3a30', '#2a3550', '#5a1f22', '#20242a'][i % 4]);
        const x = (0.5 / cols) * w;
        m.box(x - 0.55, -0.04, 0, 1.1, 0.08, 2.9);
        m.mat = MAT.glow;
        m.glow = 0.5;
        m.col('#ffc27a');
        m.flat(
          [x - 0.45, -0.06, 2.35],
          [x + 0.45, -0.06, 2.35],
          [x + 0.45, -0.06, 2.8],
          [x - 0.45, -0.06, 2.8],
        );
        m.glow = 0;
        m.mat = MAT.rock;
        m.col('#a19a8c');
        for (let k = 0; k < 3; k++) m.box(x - 0.8, -0.35 * (3 - k), -0.02, 1.6, 0.35, 0.16 * (k + 1));
      }
      z += fh[f];
      if (f < fl - 1) {
        m.mat = MAT.rock;
        m.col('#c4baa6');
        m.box(0, -0.05, z - 0.06, w, 0.06, 0.1);
      }
    }
    if (st !== 3)
      win(w / 2 - 0.42, hh + g * 0.16, 0.84, Math.min(1.3, g * 0.36), r() < 0.4 ? 0.5 : 0, [255, 170, 90]);
    m.m = was;
    m.ao = 1;
  };
  for (const s of [-1, 1]) {
    let y = -12,
      i = 0;
    while (y < 236) {
      const w = 4.8 + r() * 2.6;
      if (y < 63 || y > 71) house(s, y, w, i++);
      y += w;
    }
  }
  // the bridge, with its arches picked out in lamps
  const BY = 64,
    BD = 7,
    deck = (x) => Q + 1.35 * Math.cos((clamp(x / 14, -1, 1) * Math.PI) / 2),
    arch = (x) => {
      for (const [c, w, t] of [
        [0, 3.6, 2.4],
        [-7.6, 2.7, 1.75],
        [7.6, 2.7, 1.75],
      ]) {
        const q = (x - c) / w;
        if (Math.abs(q) < 1) return W + t * Math.sqrt(1 - q * q) + 0.15;
      }
      return W - 0.3;
    },
    X = Array.from({ length: 97 }, (_, i) => -12 + i * 0.25);
  for (const [y, n] of [
    [BY, -1],
    [BY + BD, 1],
  ]) {
    m.mat = MAT.brick;
    m.col('#7a5246');
    m.seed = 0.3;
    for (let i = 1; i < X.length; i++) {
      const a = X[i - 1],
        b = X[i],
        A = [
          [a, y, arch(a)],
          [b, y, arch(b)],
          [b, y, deck(b)],
          [a, y, deck(a)],
        ];
      n < 0 ? m.flat(...A, 0.85) : m.flat(...A.reverse(), 0.85);
    }
  }
  m.mat = MAT.rock;
  m.col('#5d504a');
  for (let i = 1; i < X.length; i++) {
    const a = X[i - 1],
      b = X[i];
    if (arch(a) > W || arch(b) > W)
      m.flat([a, BY, arch(a)], [a, BY + BD, arch(a)], [b, BY + BD, arch(b)], [b, BY, arch(b)], 0.35);
    m.flat([a, BY, deck(a)], [b, BY, deck(b)], [b, BY + BD, deck(b)], [a, BY + BD, deck(a)], 0.8);
    m.box(a, BY - 0.12, deck(a) - 0.05, 0.25, 0.3, 0.16);
  }
  m.mat = MAT.plain;
  m.col('#23282a');
  {
    const P = [],
      P2 = [];
    for (let x = -12; x <= 12; x += 0.75) {
      P.push([x, BY, deck(x) + 1.05]);
      P2.push([x, BY, deck(x) + 0.6]);
      m.pipe(
        [
          [x, BY, deck(x)],
          [x, BY, deck(x) + 1.05],
        ],
        0.025,
        { n: 4 },
      );
    }
    m.pipe(P, 0.035, { n: 5 });
    m.pipe(P2, 0.02, { n: 4 });
  }
  for (const [c, w, t] of [
    [0, 3.6, 2.4],
    [-7.6, 2.7, 1.75],
    [7.6, 2.7, 1.75],
  ])
    for (let i = 0; i <= 16; i++) {
      const a = (Math.PI * i) / 16;
      L.add([c - Math.cos(a) * w, BY - 0.22, W + 0.2 + Math.sin(a) * t], 0.34, '#ffd091', [0, 0], 0.1);
    }
  lamps.push({ p: [0, BY - 2.4, W + 1.4], c: [1, 0.66, 0.32], k: 9, id: 'arch' });
  {
    person(
      m,
      -2.2,
      BY + 1,
      deck(-2.2),
      Math.PI + 0.3,
      { armL: [0.95, 0.1], armR: [0.95, 0.1], elbL: 0.4, elbR: 0.4, lean: 0.22, head: [-0.5, 0, 0] },
      { coat: '#8a3b34', long: 0.5 },
    );
    person(
      m,
      -1.5,
      BY + 1,
      deck(-1.5),
      Math.PI - 0.2,
      { armR: [1.9, 0.2], elbR: 0.3, head: [-0.55, 0, 0] },
      { coat: '#3a5070', legs: '#23283a', hat: '#c9a24a' },
    );
  }
  // elms, lamps, bicycles against the rail, boats tied up
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const y = 7 + i * 17 + r() * 4 + (s > 0 ? 6 : 0);
      if (Math.abs(y - 67) < 7) continue;
      tree(m, s * (HALF + 1.5), y, Q, {
        kind: 'elm',
        seed: 70 + i + (s > 0 ? 20 : 0),
        h: 9.5 + r() * 2.5,
        n: (i < 3 ? 5200 : 1500) * rich,
        leaf: i < 3 ? 0.15 : 0.28,
        col: '#5c7038',
        bark: '#4c443c',
        lean: -s * 0.5,
      });
    }
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = s * (HALF + 0.7),
        y = 15 + i * 24 + (s > 0 ? 11 : 0),
        z = Q;
      if (Math.abs(y - 67) < 5) continue;
      m.mat = MAT.plain;
      m.col('#1e2a26');
      m.turned(
        x,
        y,
        z,
        [
          [0, 0.14],
          [0.5, 0.12],
          [0.55, 0.07],
          [2.9, 0.045],
          [3.0, 0.1],
          [3.06, 0.1],
        ],
        { n: 8 },
      );
      m.turned(
        x,
        y,
        z + 3.62,
        [
          [0, 0.26],
          [0.12, 0.2],
          [0.3, 0.05],
          [0.42, 0.02],
        ],
        { n: 6 },
      );
      m.mat = MAT.glow;
      m.glow = 1;
      m.col('#ffdba0');
      m.turned(
        x,
        y,
        z + 3.06,
        [
          [0, 0.12],
          [0.56, 0.22],
        ],
        { n: 6 },
      );
      m.glow = 0;
      L.add([x, y, z + 3.4], 1.25, '#ffc47e', [0, 0], 0.05);
      if (i < 4) lamps.push({ p: [x - s * 0.2, y, z + 3.3], c: [1, 0.64, 0.31], k: 5.5 });
    }
  const bike = (x, y, z, turn, c) => {
    const was = m.m;
    m.m = M.all(M.at(x, y, z), M.rz(turn), M.ry(0.12));
    m.mat = MAT.plain;
    m.col('#1c1d20');
    for (const o of [-0.54, 0.54]) {
      m.pipe(
        Array.from({ length: 17 }, (_, i) => [
          0,
          o + Math.cos((i / 16) * TAU) * 0.34,
          0.35 + Math.sin((i / 16) * TAU) * 0.34,
        ]),
        0.022,
        { n: 4, cap: false },
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI;
        m.pipe(
          [
            [0, o - Math.cos(a) * 0.33, 0.35 - Math.sin(a) * 0.33],
            [0, o + Math.cos(a) * 0.33, 0.35 + Math.sin(a) * 0.33],
          ],
          0.003,
          { n: 3, cap: false },
        );
      }
    }
    m.col(c);
    const A = [0, -0.54, 0.35],
      B = [0, -0.06, 0.3],
      S = [0, -0.2, 0.86],
      F = [0, 0.4, 0.86],
      E = [0, 0.54, 0.35];
    for (const l of [
      [A, B],
      [B, S],
      [S, F],
      [B, F],
      [A, S],
      [F, E],
    ])
      m.pipe(l, 0.019, { n: 5 });
    m.col('#1b1716');
    m.pipe(
      [
        [0, -0.36, 0.96],
        [0, -0.12, 0.97],
      ],
      [0.075, 0.03],
      { n: 6 },
    );
    m.pipe(
      [
        [-0.26, 0.26, 1.08],
        [-0.1, 0.36, 1.06],
        [0.1, 0.36, 1.06],
        [0.26, 0.26, 1.08],
      ],
      0.014,
      { n: 4 },
    );
    m.pipe([F, [0, 0.37, 1.06]], 0.014, { n: 4 });
    m.m = was;
  };
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? -1 : 1,
      y = 9 + i * 3.4 + r();
    if (Math.abs(y - 67) < 6) continue;
    bike(
      s * (HALF + 0.55),
      y,
      Q,
      (r() - 0.5) * 0.5,
      ['#2f5a4c', '#8a2f2a', '#2e3f66', '#b08a3a', '#3a3a3c'][i % 5],
    );
  }
  const hull = (x, y, l, w, c, dir = 1, cover) => {
    const was = m.m;
    m.m = M.at(x, y, W);
    m.mat = MAT.wood;
    m.col(c);
    const n = 14,
      id = [],
      prof = [
        [0, -0.15],
        [0.72, 0.02],
        [0.96, 0.34],
        [1, 0.62],
      ];
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        b =
          (w / 2) *
          Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.9)), 0.55) *
          (t > 0.5 ? 1 : mix(0.72, 1, t * 2)),
        rise = 0.22 * (2 * t - 1) ** 2,
        row = [];
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const q = s < 0 ? 3 - k : k;
          row.push(
            m.put(
              [s * prof[q][0] * b, (t - 0.5) * l * dir, prof[q][1] + rise * (q / 3)],
              unit([s * (q ? 1 : 0.2), 0, q > 1 ? 0.2 : -0.6]),
              0.5 + q * 0.16,
            ),
          );
        }
      id.push(row);
      if (j) for (let k = 0; k < 7; k++) m.quad(id[j - 1][k], id[j - 1][k + 1], row[k + 1], row[k]);
    }
    m.mat = MAT.cloth;
    m.col(cover);
    const P = [],
      up = (t, s) => {
        const b =
          (w / 2) *
          Math.pow(Math.sin(Math.PI * clamp(0.1 + t * 0.9)), 0.55) *
          (t > 0.5 ? 1 : mix(0.72, 1, t * 2));
        return [
          s * b * 0.97,
          (t - 0.5) * l * dir,
          0.6 + 0.22 * (2 * t - 1) ** 2 + (1 - s * s) * 0.34 * Math.sin(Math.PI * t),
        ];
      };
    for (let j = 0; j <= n; j++) {
      P.push([]);
      for (let k = 0; k <= 8; k++) P[j].push(m.put(up(j / n, k / 4 - 1), unit([(k / 4 - 1) * 0.8, 0, 1])));
      if (j) for (let k = 0; k < 8; k++) m.quad(P[j - 1][k], P[j - 1][k + 1], P[j][k + 1], P[j][k]);
    }
    m.m = was;
  };
  hull(-9.6, 13, 7, 2.3, '#6b4a30', 1, '#3b5a4c');
  hull(9.7, 19, 6.4, 2.2, '#3a2a22', 1, '#7a3a30');
  hull(-9.7, 24, 6, 2.1, '#2b3946', 1, '#a89670');
  hull(9.6, 43, 7.4, 2.4, '#7a5a3c', 1, '#30445c');
  hull(9.6, 51.5, 6, 2.1, '#4a2f2a', 1, '#5c6b4a');
  {
    m.m = M.at(-9.2, 42, W);
    m.mat = MAT.wood;
    m.col('#26352f');
    m.box(-1.9, -8.5, -0.2, 3.8, 17, 1.0);
    m.col('#8c3f2c');
    m.box(-1.6, -7, 0.8, 3.2, 13.5, 1.75);
    m.col('#d9d2c0');
    m.box(-1.75, -7.2, 2.5, 3.5, 13.9, 0.14);
    for (let i = 0; i < 6; i++) {
      m.mat = MAT.glow;
      m.glow = [0.8, 0.7, 0.08, 0.75, 0.6, 0.1][i];
      m.col('#ffb869');
      m.flat(
        [1.62, -6.2 + i * 2.2, 1.25],
        [1.62, -4.9 + i * 2.2, 1.25],
        [1.62, -4.9 + i * 2.2, 2.15],
        [1.62, -6.2 + i * 2.2, 2.15],
      );
      m.glow = 0;
      m.mat = MAT.plain;
    }
    m.m = null;
    lamps.push({ p: [-6.6, 42, W + 1.6], c: [1, 0.62, 0.3], k: 3 });
  }
  m.mat = MAT.leaf;
  for (let i = 0; i < 260; i++) {
    const y = 35.5 + Math.floor(r() * 7) * 2 + r() * 0.7,
      D = unit([r() - 0.5, r() - 0.5, 0.8]);
    m.leaf(
      [-7.9 + r() * 0.3, y, W + 2.65],
      D,
      unit(cross(D, [1, 0, 0])),
      0.34,
      0.06,
      [0, 0, 1],
      0.9,
      [64, 92, 48],
      0.3,
    );
  }
  // a church tower far off, where the canal bends
  {
    const y = 330;
    m.m = M.at(-16, y, Q);
    m.mat = MAT.brick;
    m.col('#7b5a4a');
    m.box(-5, 0, 0, 10, 10, 34);
    m.mat = MAT.rock;
    m.col('#b9ae99');
    m.box(-5.6, -0.6, 34, 11.2, 11.2, 1.2);
    m.turned(
      0,
      5,
      35,
      [
        [0, 4.4],
        [9, 4.4],
        [9.3, 5],
        [10, 5],
        [10.2, 3.6],
        [15, 3.4],
        [15.4, 4],
        [18, 3.2],
        [20, 1.4],
        [23, 0.8],
        [30, 0.1],
      ],
      { n: 8 },
    );
    m.mat = MAT.glow;
    m.glow = 0.8;
    m.col('#ffe2b0');
    m.pipe(
      [
        [0, -0.1, 28],
        [0, -0.35, 28],
      ],
      2.1,
      { n: 20 },
    );
    m.glow = 0;
    m.m = null;
    L.add([-16, y - 1, 45], 5, '#ffcf90');
    lamps.push({ p: [-16, y - 9, 30], c: [1, 0.7, 0.38], k: 300 });
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      m.mat = MAT.brick;
      m.col(BR[i % 8]);
      m.seed = r();
      const w = 7,
        x = -34 + i * 7.2;
      if (s > 0) {
        m.box(x, 262 + r() * 3, Q, w, 9, 11 + r() * 5);
        m.mat = MAT.glow;
        for (let k = 0; k < 6; k++) {
          const lit = r() < 0.5;
          m.glow = lit ? 0.6 : 0.03;
          m.c = lit ? [255, 176, 96] : [34, 40, 52];
          const a = x + 1 + (k % 3) * 2,
            z = 3 + Math.floor(k / 3) * 4;
          m.flat([a, 261.9, z], [a + 1.1, 261.9, z], [a + 1.1, 261.9, z + 2.2], [a, 261.9, z + 2.2]);
        }
        m.glow = 0;
      }
    }
  // your own boat: the inside of the bow, a rope, a blanket and a jar with a candle in it
  {
    m.bone = 2;
    m.mat = MAT.wood;
    const side = (t, s, k) => {
      const y = -1 + 4.5 * t,
        b = 1.02 * Math.pow(1 - Math.pow(clamp(t), 2.6), 0.62);
      return [s * b * k, y, -1.0 + 0.52 * (k > 0.8 ? 1 : 0) + 0.24 * t * t * (k > 0.8 ? 1 : 0)];
    };
    for (const s of [-1, 1])
      for (let j = 0; j < 26; j++) {
        const t0 = j / 26,
          t1 = (j + 1) / 26;
        for (const [a, b, c] of [
          [0.55, 0.9, '#6b4427'],
          [0.9, 1.0, '#7c5030'],
        ]) {
          m.col(c);
          const q = (t, k) => side(t, s, k);
          m.flat(
            ...(s > 0 ? [q(t0, b), q(t0, a), q(t1, a), q(t1, b)] : [q(t0, a), q(t0, b), q(t1, b), q(t1, a)]),
          );
        }
      }
    for (const s of [-1, 1]) {
      m.col('#8a5a34');
      m.pipe(
        Array.from({ length: 27 }, (_, j) => side(j / 26, s, 1.0)),
        0.042,
        { n: 7 },
      );
      m.col('#4b2f1c');
      m.pipe(
        Array.from({ length: 27 }, (_, j) => add(side(j / 26, s, 1.0), [0, 0, -0.12])),
        0.018,
        { n: 5 },
      );
    }
    m.col('#7a4e2c');
    for (let i = 0; i < 7; i++) {
      const y = 1.75 + i * 0.22,
        t = (y + 1) / 4.5,
        b = 1.0 * Math.pow(1 - Math.pow(clamp(t), 2.6), 0.62);
      m.box(-b, y, -0.36 + 0.22 * t * t - 0.1, 2 * b, 0.205, 0.04);
    }
    for (let j = 0; j < 9; j++) {
      const x0 = -0.92 + j * 0.206,
        z = Math.max(W + 0.05, -0.92);
      m.seed = j / 9;
      m.col(j % 2 ? '#6d4628' : '#75502f');
      m.box(x0, -1, z, 0.198, 4.2, 0.03);
    }
    m.mat = MAT.cloth;
    {
      const z = Math.max(W + 0.05, -0.92) + 0.035,
        hues = ['#7c2f2b', '#d9c9a0', '#2f4a63', '#d9c9a0'];
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 14; i++) {
          const X = -0.62 + i * 0.089,
            Y = 1.62 + j * 0.06,
            up = (a, b) => z + 0.012 + 0.016 * Math.sin(a * 9 + b * 3) * Math.sin(b * 7);
          m.col(hues[j % 8 === 3 ? 1 : j % 8 === 5 ? 2 : 0]);
          m.flat(
            [X, Y, up(X, Y)],
            [X + 0.095, Y, up(X + 0.095, Y)],
            [X + 0.095, Y + 0.06, up(X + 0.095, Y + 0.06)],
            [X, Y + 0.06, up(X, Y + 0.06)],
          );
        }
    }
    m.col('#c9b78e');
    m.loft(
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 39) * TAU * 3.4,
          q = 0.2 - i * 0.0022;
        return {
          p: [0.42 + Math.cos(a) * q, 2.15 + Math.sin(a) * q, -0.235 + i * 0.0016],
          x: 0.02,
          z: 0.02,
          s: [Math.cos(a), Math.sin(a), 0],
          f: [0, 0, 1],
        };
      }),
      { n: 6 },
    );
    m.mat = MAT.wet;
    m.col('#c9d8dc');
    m.turned(
      -0.38,
      2.35,
      -0.25,
      [
        [0, 0.055],
        [0.02, 0.062],
        [0.1, 0.062],
        [0.12, 0.05],
        [0.14, 0.052],
      ],
      { n: 12 },
    );
    m.mat = MAT.glow;
    m.glow = 1;
    m.col('#ffd9a0');
    m.turned(
      -0.38,
      2.35,
      -0.2,
      [
        [0, 0.02],
        [0.03, 0.026],
        [0.08, 0.004],
      ],
      { n: 8 },
    );
    m.glow = 0;
    m.bone = 0;
    lamps.unshift({ p: [-0.38, 2.3, -0.06], c: [1, 0.6, 0.26], k: 0.34, id: 'jar', bone: 2 });
    L.add([-0.38, 2.34, -0.15], 0.055, '#ffd49a', [0, 0], 0.5);
  }
  m.ao = 1;
  return {
    m,
    grass: null,
    lights: L.bytes(),
    water: W,
    calm: 0.5,
    haze: 700,
    lamps: lamps.slice(0, 12),
    near: 74,
    boat: [0, 1, 0],
  };
}
