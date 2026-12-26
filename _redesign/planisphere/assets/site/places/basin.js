/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slope above Los Angeles.
import { Mesh, MAT, M, TAU, rng, mix, clamp, smooth, fbm, palm, person, unit, add, cross } from '../make.js';
import { at, ground, grass, plume, Lights, bands } from './shared.js';

export function basin({ rich = 1 }) {
  const m = new Mesh(180000),
    r = rng(37),
    L = new Lights(),
    PL = -230,
    SEA = -236,
    coast = (x, y) => x * 0.52 + y * 0.86 - 17500 + (fbm(x / 5200 + 3, y / 5200, 4, 3) - 0.5) * 5200;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      n = fbm(x / 8 + 5, y / 8 + 9, 7, 4) - 0.5,
      g = fbm(x / 150 + 1, y / 150 + 8, 9, 4) - 0.5;
    let z =
      -0.42 -
      0.15 * Math.min(R, 16) * smooth(-0.2, 0.6, y / (R + 0.001)) +
      n * 0.9 * smooth(2, 12, R) +
      (PL + 0.42) * smooth(3, 640, Math.hypot(Math.max(0, y), x * 0.35)) ** 0.72 +
      g * 90 * smooth(40, 240, R) * (1 - smooth(500, 900, y));
    const l = Math.hypot(x + 330, y - 470) / 240;
    z = Math.max(z, mix(-240, -34 + g * 40, Math.exp(-(l ** 2.2))));
    if (R > 1000)
      z = Math.max(
        coast(x, y) > 0 ? SEA - 3 : PL,
        PL +
          bands([x, y], R, [
            [-52, 21000, 520, 4600, 2],
            [-72, 17000, 420, 5200, 2],
          ]) *
            (0.6 + 0.8 * fbm(x / 2600, y / 2600, 2, 5)),
      );
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 3, y / 3, 41, 3),
      s = smooth(0.52, 0.6, fbm(x / 11, y / 11, 17, 4));
    const c = R > 1100 ? [30, 30, 36] : [mix(112, 150, g), mix(92, 118, g), mix(62, 76, g)];
    return [
      c.map((v, i) => mix(v, R > 1100 ? v : [54, 62, 42][i], s)),
      R > 1100 ? 0 : smooth(0.7, 0.8, g),
      clamp(0.65 + g * 0.4),
    ];
  };
  ground(m, h, look, { water: SEA, fine: rich, from: -2, to: 2 });
  // the city: streets run away from you as strings of lamps, and the long roads move
  const CO = ['#ffa552', '#ffb468', '#ffc788', '#fff0d6', '#dfeaff'],
    put = (x, y, s, c, v, tw = 0.5) => {
      if (coast(x, y) > -150) return;
      const z = h(x, y);
      if (z > PL + 25) return;
      L.add([x, y, z + 8], s, c, v, tw);
    };
  for (let k = 0; k < 74; k++) {
    const x0 = -9000 + k * 270 + (r() - 0.5) * 60,
      big = k % 6 === 0;
    for (let y = 640; y < 21000; y += (big ? 26 : 62) * (1 + y / 2600))
      if (r() < (big ? 0.97 : 0.74))
        put(
          x0 + (r() - 0.5) * 8 + y * -0.05,
          y + r() * 14,
          (big ? 6.5 : 3.6) + r() * r() * 5,
          CO[big ? (r() * 3) | 0 : (r() * 5) | 0],
          [0, 0],
        );
    if (big)
      for (let i = 0; i < 90 * rich; i++) {
        const y = 700 + r() ** 1.6 * 12000,
          dn = r() < 0.5;
        put(
          x0 + (dn ? -13 : 13) + y * -0.05,
          y,
          8,
          dn ? '#fff6e6' : '#ff4a30',
          [0, (dn ? -1 : 1) * (18 + r() * 9)],
          0.1,
        );
      }
  }
  for (let k = 0; k < 80; k++) {
    const y0 = 660 * 1.043 ** k,
      big = k % 5 === 0;
    for (let x = -y0 * 1.7; x < y0 * 1.7; x += (big ? 30 : 74) * (1 + y0 / 2600))
      if (r() < 0.72)
        put(x + r() * 20, y0 + (r() - 0.5) * 12, (big ? 6 : 3.6) + r() * r() * 5, CO[(r() * 5) | 0], [0, 0]);
  }
  // towers
  const tower = (x, y, w, d, hh, i) => {
    m.mat = MAT.plain;
    m.col(['#4c5058', '#5a5550', '#3f4854'][i % 3]);
    m.box(x - w / 2, y - d / 2, PL, w, d, hh);
    if (i % 4 === 1) m.box(x - w / 3, y - d / 3, PL + hh, w / 1.5, d / 1.5, hh * 0.08);
    m.mat = MAT.glow;
    const C = Math.max(3, Math.round(w / 9)),
      F = Math.round(hh / 11);
    for (let f = 1; f < F; f++)
      for (const s of [0, 1])
        for (let c = 0; c < C; c++) {
          if (r() < 0.52) continue;
          m.glow = 0.25 + r() * 0.55;
          m.c = r() < 0.72 ? [255, 206, 140] : [206, 226, 255];
          m.seed = r();
          const z = PL + (f * hh) / F,
            a = -w / 2 + ((c + 0.18) * w) / C,
            b = a + (w / C) * 0.64;
          if (!s)
            m.flat(
              [x + a, y - d / 2 - 0.4, z],
              [x + b, y - d / 2 - 0.4, z],
              [x + b, y - d / 2 - 0.4, z + (hh / F) * 0.5],
              [x + a, y - d / 2 - 0.4, z + (hh / F) * 0.5],
            );
          else {
            const e = x > 0 ? -1 : 1,
              k = d / w;
            m.flat(
              [x + e * (w / 2 + 0.4), y + a * k, z],
              [x + e * (w / 2 + 0.4), y + b * k, z],
              [x + e * (w / 2 + 0.4), y + b * k, z + (hh / F) * 0.5],
              [x + e * (w / 2 + 0.4), y + a * k, z + (hh / F) * 0.5],
            );
          }
        }
    m.glow = 0;
    if (hh > 240) L.add([x, y, PL + hh + 14], 9, '#ff4a3a', [0, 0], 0.9);
  };
  const tx = at(-13, 4300);
  for (let i = 0; i < 24; i++) {
    const q = r() + r() - 1,
      x = tx[0] + q * 620,
      y = tx[1] + (r() - 0.5) * 700,
      hh = (110 + r() * 250) * (1 - 0.6 * Math.abs(q));
    tower(x, y, 38 + r() * 26, 38 + r() * 22, hh, i);
  }
  const t2 = at(24, 6800);
  for (let i = 0; i < 11; i++)
    tower(t2[0] + (r() - 0.5) * 700, t2[1] + (r() - 0.5) * 500, 44 + r() * 20, 44, 90 + r() * 170, i + 40);
  // fan palms, taller than anything has a right to be
  for (const [az, d, hh, s, tn] of [
    [45, 27, 19, 3, 1],
    [50, 31, 23, 5, 2.4],
    [55, 25, 16.5, 7, 0.3],
    [-57, 30, 20, 9, 2],
    [19.5, 62, 20, 11, 1],
    [14, 85, 22, 12, 0],
    [-33, 120, 24, 13, 2],
    [10, 130, 24, 14, 1],
    [63, 48, 21, 15, 3],
  ]) {
    const [x, y] = at(az, d);
    palm(m, x, y, h(x, y), {
      seed: s,
      h: hh,
      kind: 'fan',
      turn: tn,
      lean: 1.8,
      rich: d < 60 ? 1 : 0.5,
      col: '#4a5c38',
    });
  }
  // an agave gone to flower, low scrub, and a car with two people on its bonnet
  const agave = (x, y, k, mast) => {
    const z = h(x, y);
    m.mat = MAT.leaf;
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        u = 0.18 + (i / 34) * 1.05,
        D = unit([Math.cos(a) * Math.cos(u), Math.sin(a) * Math.cos(u), Math.sin(u)]);
      m.seed = r();
      const S = unit(cross(D, [0, 0, 1])),
        U = cross(S, D),
        l = k * (0.95 - (0.2 * i) / 34),
        p = [x, y, z + 0.04],
        q = add(add(p, D, l * 0.55), [0, 0, 1], l * 0.05),
        e = add(add(p, D, l), [0, 0, 1], l * 0.16),
        w = k * 0.085,
        c = [104, 128, 112];
      for (const s of [-1, 1]) {
        const n = unit(add(U, S, -s * 0.6));
        m.quad(
          m.put(p, n, 0.35, c),
          m.put(add(add(p, D, l * 0.3), S, s * w), n, 0.7, c),
          m.put(add(q, S, s * w * 0.8), n, 0.9, c),
          m.put(q, n, 0.8, c),
        );
        m.tri(m.put(q, n, 0.8, c), m.put(add(q, S, s * w * 0.8), n, 0.9, c), m.put(e, n, 1, c));
      }
    }
    if (mast) {
      m.mat = MAT.wood;
      m.col('#6d6248');
      m.pipe(
        [
          [x, y, z],
          [x + 0.05, y, z + mast * 0.6],
          [x + 0.12, y, z + mast],
        ],
        [0.055, 0.04, 0.02],
        { n: 7 },
      );
      m.mat = MAT.leaf;
      for (let i = 0; i < 15; i++) {
        const t = 0.55 + (0.43 * i) / 15,
          a = i * 2.4,
          p = [x + 0.1 * t, y, z + mast * t],
          l = (1.05 - t) * mast * 0.34,
          e = add(p, unit([Math.cos(a), Math.sin(a), 0.35]), l);
        m.mat = MAT.wood;
        m.pipe([p, e], 0.014, { n: 4 });
        m.mat = MAT.leaf;
        for (let j = 0; j < 26; j++) {
          const D = unit([r() - 0.5, r() - 0.5, r() * 0.8]);
          m.leaf(
            add(e, [(r() - 0.5) * 0.2, (r() - 0.5) * 0.2, 0]),
            D,
            unit(cross(D, [1, 0.2, 0])),
            0.15,
            0.02,
            [0, 0, 1],
            0.9,
            [168, 150, 84],
            0.2,
          );
        }
      }
    }
  };
  agave(-1.15, 3.4, 0.72, 0);
  agave(...at(-31, 5.6), 0.95, 4.4);
  agave(...at(36, 4.6), 0.8, 0);
  m.mat = MAT.leaf;
  for (let i = 0; i < 60; i++) {
    const a = -75 + r() * 150,
      d = 5 + r() ** 1.5 * 46,
      [x, y] = at(a, d),
      z = h(x, y),
      s = 0.35 + r() * 0.6;
    if (Math.abs(a - 11) < 13 && d < 14) continue;
    for (let j = 0; j < 230 * rich; j++) {
      const t = r() * TAU,
        v = r() * 1.5,
        D = unit([Math.cos(t) * Math.cos(v), Math.sin(t) * Math.cos(v), Math.sin(v) + 0.1]),
        q = s * (0.4 + r() * 0.6);
      m.seed = r();
      m.leaf(
        [x + D[0] * q, y + D[1] * q, z + D[2] * q * 0.8],
        unit(add(D, [r() - 0.5, r() - 0.5, 0.3])),
        unit(cross(D, [0, 0, 1])),
        0.09,
        0.016,
        D,
        clamp(0.3 + D[2] * 0.7),
        [74 + r() * 24, 82 + r() * 20, 54],
        0.3,
      );
    }
  }
  {
    const c = at(11.5, 8.6);
    car(m, c[0], c[1], h(...c), 0.5, r);
  }
  const pr = rng(17);
  for (let i = 0; i < 46; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = s * (34 + pr() * 42),
      d = 1.3 + pr() * 2.4,
      [x, y] = at(a, d);
    plume(m, x, y, h(x, y), 0.38 + pr() * 0.42, {
      lean: [(pr() - 0.5) * 0.8, (pr() - 0.5) * 0.4],
      r: pr,
      col: '#a08c60',
      head: '#d8c79a',
    });
  }
  return {
    m,
    grass: grass(h, Math.round(26000 * rich), {
      r1: 26,
      tall: 0.26,
      seed: 19,
      from: -1.5,
      to: 1.5,
      keep: (x, y, q) => (Math.hypot(x - 1.7, y - 8.4) < 2.6 ? 0 : 0.8),
    }),
    lights: L.bytes(),
    water: SEA,
    calm: 2.2,
    haze: 15000,
    blade: [
      [0.21, 0.16, 0.085],
      [0.5, 0.4, 0.23],
    ],
    lamps: [],
    near: 60,
  };
}
// a long low open car, nobody's in particular
function car(m, x, y, z, turn, r) {
  const was = m.m,
    B = M.all(M.at(x, y, z), M.rz(-turn));
  m.m = B;
  m.mat = MAT.wet;
  m.col('#7c2f2a');
  const R = (Y, w, lo, hi) => ({
    p: [0, Y, (lo + hi) / 2],
    x: w,
    z: (hi - lo) / 2,
    s: [1, 0, 0],
    f: [0, 0, 1],
  });
  m.loft(
    [
      R(-2.35, 0.74, 0.42, 0.72),
      R(-2.2, 0.86, 0.3, 0.84),
      R(-1.4, 0.91, 0.26, 0.9),
      R(-0.6, 0.92, 0.26, 0.86),
      R(0.5, 0.92, 0.26, 0.86),
      R(1.4, 0.9, 0.26, 0.84),
      R(2.15, 0.86, 0.28, 0.76),
      R(2.4, 0.76, 0.38, 0.66),
    ],
    { n: 20, sq: 0.85 },
  );
  m.mat = MAT.cloth;
  m.col('#2a211d');
  m.box(-0.66, -1.15, 0.7, 1.32, 1.5, 0.22);
  m.col('#8d7350');
  m.box(-0.62, -1.25, 0.78, 1.24, 0.2, 0.44);
  m.box(-0.6, -0.32, 0.74, 0.56, 0.2, 0.46);
  m.box(0.04, -0.32, 0.74, 0.56, 0.2, 0.46);
  m.mat = MAT.wet;
  m.col('#aeb6bd');
  m.pipe(
    [
      [-0.74, 0.52, 0.86],
      [-0.62, 0.34, 1.24],
      [0.62, 0.34, 1.24],
      [0.74, 0.52, 0.86],
    ],
    0.022,
    { n: 6 },
  );
  m.pipe(
    [
      [-0.84, 2.4, 0.52],
      [0.84, 2.4, 0.52],
    ],
    0.05,
    { n: 8 },
  );
  m.pipe(
    [
      [-0.84, -2.38, 0.52],
      [0.84, -2.38, 0.52],
    ],
    0.05,
    { n: 8 },
  );
  m.mat = MAT.plain;
  for (const Y of [-1.45, 1.5])
    for (const s of [-1, 1]) {
      m.col('#17171a');
      m.pipe(
        [
          [s * 0.7, Y, 0.32],
          [s * 0.93, Y, 0.32],
        ],
        0.33,
        { n: 20 },
      );
      m.col('#b8bcc0');
      m.pipe(
        [
          [s * 0.92, Y, 0.32],
          [s * 0.945, Y, 0.32],
        ],
        0.17,
        { n: 14 },
      );
    }
  m.mat = MAT.glow;
  m.glow = 0.16;
  m.col('#ff3a22');
  for (const s of [-1, 1])
    m.pipe(
      [
        [s * 0.62, -2.37, 0.66],
        [s * 0.62, -2.42, 0.66],
      ],
      0.07,
      { n: 10 },
    );
  m.glow = 0;
  m.m = was;
  const P = (a, b, c) => M.point(B, [a, b, c]);
  {
    const a = P(-0.32, 1.35, 0.72),
      b = P(0.3, 1.28, 0.72);
    person(
      m,
      ...a,
      turn + 0.05,
      {
        hip: 0.1,
        lean: -0.28,
        legL: [1.15, 0.06],
        legR: [1.0, 0.06],
        kneeL: 0.35,
        kneeR: 0.65,
        armL: [-0.55, 0.16],
        armR: [-0.5, 0.1],
        elbL: 0.1,
        elbR: 0.1,
        head: [-0.3, 0.1, 0],
      },
      { coat: '#cfc7b4', legs: '#3a4a66' },
    );
    person(
      m,
      ...b,
      turn - 0.12,
      {
        hip: 0.1,
        lean: -0.2,
        legL: [1.1, 0.06],
        legR: [1.2, 0.06],
        kneeL: 0.5,
        kneeR: 0.4,
        armL: [-0.4, 0.1],
        armR: [1.75, 0.12],
        elbL: 0.2,
        elbR: 0.12,
        head: [-0.36, -0.1, 0],
      },
      { coat: '#35586b', legs: '#5a4a40', bun: true },
    );
  }
}
