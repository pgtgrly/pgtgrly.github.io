/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The round room: the bomb, the star on its fuse, and the letter tiles.
import { apps } from '../apps.js';
import { casting, pearl, show } from './enamel.js';
import { Mason, M } from './mason.js';
import { lin, CORNICE, RIM } from './halls.js';
import { TAU, mix, unit, clamp, smooth } from './clay.js';
import { picture } from './props.js';
import { Q, mat } from './players.js';
import { botch, fetch } from './crew.js';
import { font } from '../faces.js';
import { speller, before, tiles } from '../speller.js';
import { bead, curve } from './trim.js';
import { walk } from './glasshouse.js';

// ---- the round room: a bomb behind a rope
export const BANG = 6.2,
  ROUND = 16,
  MANY = Math.max(1, tiles.length),
  FEW = Math.min(1, 5 / MANY), // five blocks at full size, or more of them smaller
  // Lift the ice shelf above the brass rail. Centre shorter inscriptions
  // too, so the whole answer is visible after the blocks have landed.
  SHELF = 1.735,
  // Flush with the front lip. From below, even a small setback cuts
  // off the baseline and makes an O look like a horseshoe.
  SLOT = (i) => [1.608 + (i - 0.5 * (MANY - 1)) * 0.475 * FEW, SHELF, -2.75 - 0.075 * FEW],
  TILE = 0.43;
const tilePaint = () =>
  picture(256 * MANY, 256, (c, W, H) => {
    tiles.forEach(({ letter, i, late }) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, late ? '#eef6fb' : '#ffdf6b');
      g.addColorStop(1, late ? '#c3dcf0' : '#f3b22c');
      c.fillStyle = g;
      c.fillRect(i * 256, 0, 256, 256);
      c.fillStyle = '#12264f';
      c.font = font(196, 700);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(letter, i * 256 + 128, 140);
    });
  });
const tile = (i) => {
  const b = new Mason(),
    h = TILE / 2,
    r = 0.07,
    d = 0.075,
    col = lin(tiles[i].late ? '#b9d6ea' : '#e09a1e'),
    k = 6,
    P = [];
  for (const [sx, sy, a0] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let j = 0; j <= k; j++) {
      const a = ((a0 + j / k) * Math.PI) / 2;
      P.push([sx * (h - r) + Math.cos(a) * r, sy * (h - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
  P.push(P[0]);
  const id = [
    [-d, 1, 0],
    [d - 0.025, 1, 0],
    [d - 0.007, 0.985, 0.7],
    [d, 0.95, 1],
  ].map(([z, s, n]) =>
    P.map((p) => b.as(M.plain, col, 0.8).p(p[0] * s, p[1] * s, z, p[2] * (1 - n), p[3] * (1 - n), n)),
  );
  for (let q = 0; q < 3; q++)
    for (let j = 0; j + 1 < P.length; j++) b.quad(id[q][j], id[q][j + 1], id[q + 1][j + 1], id[q + 1][j]);
  b.as(M.print, [1, 1, 1], 0.8);
  const u = (x, y) => [(i + 0.5 + (x / TILE) * 0.96) / MANY, 0.5 + (y / TILE) * 0.96],
    m = b.p(0, 0, d, 0, 0, 1, ...u(0, 0)),
    e = P.map((p) => b.p(p[0] * 0.95, p[1] * 0.95, d, 0, 0, 1, ...u(p[0] * 0.95, p[1] * 0.95)));
  for (let j = 0; j + 1 < P.length; j++) b.i.push(m, e[j], e[j + 1]);
  return b.done();
};
const ring = (b, r0, r1, z, n = 72) => {
  const a = [],
    c = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * TAU;
    a.push(b.p(Math.cos(t) * r0, Math.sin(t) * r0, z, 0, 0, 1, Math.cos(t) * r0, Math.sin(t) * r0));
    c.push(b.p(Math.cos(t) * r1, Math.sin(t) * r1, z, 0, 0, 1, Math.cos(t) * r1, Math.sin(t) * r1));
  }
  for (let i = 0; i < n; i++) b.quad(a[i], c[i], c[i + 1], a[i + 1]);
};
const ROUNDEL = [1.42, 2.9, -4.35];
function bombMesh() {
  const b = new Mason(),
    ink = [0.01, 0.01, 0.012];
  b.as(M.plain, ink, 0.95).lathe(
    Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * Math.PI;
      return [Math.max(0.0005, Math.sin(a)), -Math.cos(a)];
    }),
    { seg: 56 },
  );
  const d = unit([0.55, 0.83, 0]),
    P = (r) => [d[0] * r, d[1] * r, 0];
  b.tube(
    [
      [...P(0.96), 0.37],
      [...P(1.1), 0.37],
      [...P(1.13), 0.34],
      [...P(1.13), 0.25],
      [...P(1.13), 0.001],
    ],
    { seg: 28 },
  );
  b.as(M.plain, lin('#8a6a42'), 0.2).tube(
    curve(
      [
        [...P(1.1), 0.07],
        [0.8, 1.3, 0.02, 0.066],
        [0.98, 1.42, 0.08, 0.062],
        [1.16, 1.4, 0.12, 0.056],
        [1.32, 1.52, 0.12, 0.05],
      ],
      16,
    ),
    { seg: 8 },
  );
  // the crack, in ivory: it runs over the face, and it is the face
  b.as(M.plain, lin('#f4f0e6'), 0.4);
  const z = [
    [0.66, 0.5],
    [0.5, 0.36],
    [0.68, 0.29],
    [0.5, 0.12],
    [0.62, 0.05],
    [0.4, -0.12],
    [0.5, -0.2],
  ].map(([u, v]) => unit([Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)]));
  const l = [];
  z.forEach((p, i) => {
    if (i) l.push([...unit([0, 1, 2].map((k) => (z[i - 1][k] + p[k]) / 2)).map((v) => v * 1.003), 0.024]);
    l.push([...p.map((v) => v * 1.003), i === 0 || i === 6 ? 0.004 : 0.032]);
  });
  b.tube(l, { seg: 6 });
  b.as(M.plain, lin('#3b3e47'), 0.8);
  {
    const g = [];
    for (let i = 0; i <= 10; i++) {
      const a = 2.35 + (i / 10) * 0.75;
      g.push([Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.61, i === 0 || i === 10 ? 0.01 : 0.035]);
    }
    b.tube(g, { seg: 6 });
  }
  return b.done();
}
function starMesh() {
  const b = new Mason();
  b.as(M.lamp, [0.95, 0.9, 0.76], 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI + Math.PI / 2,
      x = Math.cos(a) * 0.3,
      y = Math.sin(a) * 0.3;
    b.tube(
      [
        [x * 1.12, y * 1.12, 0, 0.005],
        [x, y, 0, 0.06],
        [-x, -y, 0, 0.06],
        [-x * 1.12, -y * 1.12, 0, 0.005],
      ],
      { seg: 9 },
    );
  }
  b.as(M.lamp, lin('#ff5a1f'), 0);
  bead(b, 0, 0, 0.03, 0.085, 1);
  return b.done();
}
export function rotunda() {
  const b = new Mason(),
    R = 6.4,
    cx = 1.2,
    cz = -4.6,
    n = 12,
    wall = lin('#cdb48c'),
    pale = lin('#e2cda4'),
    gold = lin('#b98a3e'),
    marb = lin('#8d4a3a'),
    top = 6.2;
  b.as(M.marble, lin('#cbb492'), 0.7);
  {
    const c = b.p(cx, 0, cz, 0, 1, 0),
      e = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      e.push(b.p(cx + Math.cos(a) * R, 0, cz + Math.sin(a) * R, 0, 1, 0));
    }
    for (let i = 0; i < 48; i++) b.i.push(c, e[i + 1], e[i]);
  }
  const W = 2 * R * Math.tan(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU,
      ox = Math.cos(a),
      oz = Math.sin(a);
    if (oz > 0.5) continue;
    b.put([cx + ox * R, 0, cz + oz * R], Math.atan2(-ox, -oz))
      .as(M.stone, wall, 0.12)
      .arch(-W / 2, W / 2, 0, top, 0, 0.92, 0.9, 3.3, 0.75);
    const P = b.pts;
    b.as(M.stone, pale, 0.15).run(
      RIM,
      P.map((p, k) => {
        const q = P[Math.max(0, k - 1)],
          c = P[Math.min(P.length - 1, k + 1)],
          l = Math.hypot(c[0] - q[0], c[1] - q[1]);
        return { p: [p[0], p[1], 0], out: [0, 0, 1], up: [-(c[1] - q[1]) / l, (c[0] - q[0]) / l, 0], u: k };
      }),
    );
    b.as(M.plain, lin(i % 2 ? '#39525a' : '#6b2f28'), 0.1).box(-1, 0.8, -0.78, 1, 4.4, -0.74);
    // in each niche somebody important, in stone
    b.as(M.bone, lin('#d9c8a6'), 0.3);
    if (i % 3 === 0)
      b.lathe(
        [
          [0.32, 0.9],
          [0.34, 1.0],
          [0.22, 1.1],
          [0.3, 1.5],
          [0.24, 2.1],
          [0.13, 2.3],
          [0.15, 2.5],
          [0.21, 2.8],
          [0.15, 3.1],
          [0.03, 3.3],
        ],
        { z: -0.35, seg: 18 },
      );
    else if (i % 3 === 1)
      b.lathe(
        [
          [0.32, 0.9],
          [0.34, 1.0],
          [0.26, 1.1],
          [0.33, 1.7],
          [0.3, 2.1],
          [0.42, 2.35],
          [0.4, 2.75],
          [0.2, 3.0],
          [0.02, 3.05],
        ],
        { z: -0.35, seg: 18 },
      );
    else {
      b.lathe(
        [
          [0.32, 0.9],
          [0.34, 1.0],
          [0.18, 1.1],
          [0.24, 1.6],
          [0.18, 2.0],
          [0.06, 2.2],
          [0.05, 2.9],
          [0.14, 3.0],
          [0.16, 3.15],
          [0.04, 3.3],
        ],
        { z: -0.35, seg: 18 },
      );
    }
    b.as(M.marble, marb, 0.7).lathe(
      [
        [0.27, 0.9],
        [0.265, 2.4],
        [0.23, 4.9],
      ],
      { x: -W / 2, z: 0.22, seg: 26 },
    );
    b.as(M.stone, pale, 0.15).box(-W / 2 - 0.38, 0, -0.05, -W / 2 + 0.38, 0.72, 0.6);
    b.lathe(
      [
        [0.36, 0.72],
        [0.37, 0.78],
        [0.3, 0.84],
        [0.31, 0.9],
      ],
      { x: -W / 2, z: 0.22, seg: 20 },
    );
    b.as(M.gilt, gold, 0.7).lathe(
      [
        [0.24, 4.9],
        [0.27, 4.94],
        [0.25, 5.0],
        [0.33, 5.25],
        [0.4, 5.38],
        [0.42, 5.44],
      ],
      { x: -W / 2, z: 0.22, seg: 20 },
    );
    b.as(M.stone, pale, 0.15).box(-W / 2 - 0.42, 5.44, -0.1, -W / 2 + 0.42, 5.7, 0.62);
    b.put();
  }
  {
    const p = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      p.push({
        p: [cx + Math.cos(a) * (R - 0.05), top, cz + Math.sin(a) * (R - 0.05)],
        out: [-Math.cos(a), 0, -Math.sin(a)],
        up: [0, 1, 0],
        u: a * R,
      });
    }
    b.as(M.stone, pale, 0.15).run(CORNICE, p);
    b.as(M.gilt, gold, 0.6).run(
      [
        [0.42, 0.3],
        [0.46, 0.33],
        [0.42, 0.37],
      ],
      p,
    );
  }
  // the dome: coffers in rings, and a round hole for the day to come in
  {
    const D = (a, e, k = 1) => [
        cx + Math.cos(a) * Math.cos(e) * R * k,
        top + 0.3 + Math.sin(e) * R * 0.82 * k,
        cz + Math.sin(a) * Math.cos(e) * R * k,
      ],
      M_ = 24,
      E = [0, 0.27, 0.52, 0.75, 0.96, 1.14];
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < M_; i++) {
        const a0 = (i / M_) * TAU,
          a1 = ((i + 1) / M_) * TAU,
          e0 = E[j],
          e1 = E[j + 1],
          f = (x, y, k) => D(mix(a0, a1, x), mix(e0, e1, y), k),
          O = [f(0, 0), f(1, 0), f(1, 1), f(0, 1)],
          I = [f(0.14, 0.12), f(0.86, 0.12), f(0.86, 0.88), f(0.14, 0.88)],
          G = [f(0.24, 0.22, 1.06), f(0.76, 0.22, 1.06), f(0.76, 0.78, 1.06), f(0.24, 0.78, 1.06)],
          no = unit([
            cx - (O[0][0] + O[2][0]) / 2,
            top - (O[0][1] + O[2][1]) / 2,
            cz - (O[0][2] + O[2][2]) / 2,
          ]);
        b.as(M.plain, pale, 0.1);
        for (let q = 0; q < 4; q++) {
          const w = (q + 1) % 4;
          b.face([O[q], O[w], I[w], I[q]], { n: no });
          b.face([I[q], I[w], G[w], G[q]], {
            ao: [1, 1, 0.55, 0.55],
            n: unit([0, 1, 2].map((k) => no[k] + ((G[0][k] + G[2][k]) / 2 - (I[q][k] + I[w][k]) / 2) * 0.9)),
          });
        }
        b.as(M.plain, lin('#8a5a4a'), 0.1).face(G, { n: no, ao: [0.6, 0.6, 0.6, 0.6] });
        const m = [0, 1, 2].map((k) => (G[0][k] + G[2][k]) / 2);
        b.as(M.gilt, gold, 0.8);
        if (j < 4) bead(b, m[0] + no[0] * 0.06, m[1] + no[1] * 0.06, m[2] + no[2] * 0.06, 0.11, 1, 8);
      }
    b.as(M.sky, [0.95, 0.92, 0.85], 0);
    {
      const c = b.p(cx, top + 0.3 + R * 0.82, cz, 0, -1, 0, 0, 8),
        e = [];
      for (let i = 0; i <= 24; i++) e.push(b.p(...D((i / 24) * TAU, 1.14, 1.02), 0, -1, 0, 0, 8));
      for (let i = 0; i < 24; i++) b.i.push(c, e[i], e[i + 1]);
    }
  }
  // the studio's mark, large, and the plinth in front of it
  const [mx, my, mz] = ROUNDEL;
  b.put([mx, my, mz - 0.55]).as(M.plain, lin('#ff5a1f'), 0.75);
  ring(b, 0, 1.3, 0);
  b.as(M.plain, lin('#f4f0e6'), 0.6);
  {
    const p = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU;
      p.push([Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.02, 0.105]);
    }
    b.tube(p, { seg: 12 });
  }
  b.as(M.iron, lin('#2a221b'), 0.5).box(-0.1, -my, -0.25, 0.1, -1.3, -0.05);
  b.put();
  b.as(M.stone, lin('#e6d8b8'), 0.3).lathe(
    [
      [0.95, 0],
      [0.95, 0.12],
      [0.78, 0.2],
      [0.72, 0.32],
      [0.7, my - 1.12],
      [0.76, my - 1.04],
      [0.84, my - 0.98],
      [0.84, my - 0.84],
      [0.3, my - 0.82],
      [0.24, my - 0.66],
    ],
    { x: mx, z: mz, seg: 40 },
  );
  // The counter of ice is flanked by a pair of pedestals. The shorter
  // one lifts Botch clear of the inscription on a tall case.
  const F0 = [3.18, 2.02, -3.62],
    B0 = [-0.025, 1.67, -3.84];
  const a = 0.32,
    z = 2.9;
  b.as(M.plain, lin('#8fc7ea'), 0.85).box(a, 0, -3.42, z, SHELF - 0.15, -2.8);
  b.as(M.plain, lin('#cdeaf9'), 0.9).box(a - 0.05, SHELF - 0.15, -3.47, z + 0.05, SHELF, -2.75);
  for (const [x, y, z] of [F0, B0])
    b.as(M.plain, lin('#a9d8f2'), 0.85).lathe(
      [
        [0.4, 0],
        [0.4, 0.1],
        [0.31, 0.2],
        [0.3, y - 0.22],
        [0.38, y - 0.12],
        [0.38, y],
        [0.001, y],
      ],
      { x, z, seg: 30 },
    );
  // the rope
  b.as(M.gilt, gold, 0.9);
  const post = [
    [-0.55, -2.35],
    [0.62, -2.0],
    [2.0, -1.95],
    [3.5, -2.1],
  ];
  for (const [x, y] of post) {
    b.lathe(
      [
        [0.17, 0],
        [0.16, 0.03],
        [0.05, 0.07],
        [0.025, 0.12],
        [0.025, 0.92],
        [0.045, 0.95],
        [0.03, 0.98],
        [0.05, 1.02],
        [0.05, 1.06],
        [0.001, 1.1],
      ],
      { x, z: y, seg: 16 },
    );
  }
  b.as(M.velvet, lin('#a01d22'), 0.1);
  post.slice(1).forEach((p, i) => {
    const q = post[i],
      l = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      l.push([mix(q[0], p[0], t), 0.96 - 0.3 * (1 - (2 * t - 1) ** 2), mix(q[1], p[1], t), 0.026]);
    }
    b.tube(l, { seg: 8 });
  });
  const puff = new Mason();
  puff.as(28, lin('#a59a92'), 0).lathe(
    Array.from({ length: 17 }, (_, i) => {
      const t = (i / 16) * Math.PI;
      return [Math.max(0.001, Math.sin(t)), -Math.cos(t)];
    }),
    { seg: 26 },
  );
  const T5 = { pearl: pearl() };
  // A little lapis compass for the case between exhibitions.
  const compass = {
    motion: 'orbit',
    mark:
      'M50 3L61 32 80 19 68 39 97 50 68 61 81 81 61 68 50 97 39 68 19 81 32 61 3 50 32 39 19 19 39 32Z' +
      'M50 25L56 44 75 50 56 56 50 75 44 56 25 50 44 44Z' +
      'M50 45A5 5 0 1 0 50 55A5 5 0 1 0 50 45Z',
  };
  const current = () => (!apps.app ? compass : apps.app === speller ? null : apps.app);
  if (!apps.app) T5.enamel0 = casting(compass);
  apps.list.forEach((app, i) => {
    if (app !== speller) T5['enamel' + i] = casting(app);
  });
  tiles.forEach((_, i) => (T5['t' + i] = tile(i)));
  const jump = (t, d, h) => (t < 0 || t > d ? 0 : 4 * h * (t / d) * (1 - t / d)),
    bump = (t, d, h) =>
      jump(t, d, h) + jump(t - d, d * 0.5, h * 0.22) + jump(t - d * 1.5, d * 0.28, h * 0.06);
  return {
    mesh: b.done(),
    kit: { bomb: bombMesh(), star: starMesh(), botch: botch(), fetch: fetch(), puff: puff.done(), ...T5 },
    paint: tilePaint,
    live: true,
    yaw: 0,
    at: [0.1, 0, 0],
    phone: [1.52, -2.42, 2.72],
    closeUp: [7.74, 0.0019],
    sun: [-0.2, 0.94, -0.02],
    see: [[1.2, 3.5, -4], 9, 26],
    map: 1536,
    focus: [4.2, 0.0032],
    near: {
      sun: [1.7, 1.45, 1.1],
      lamp: [1.25, 1.12, 0.92],
      sky: [0.07, 0.065, 0.055],
      up: [0.085, 0.076, 0.062],
      down: [0.055, 0.04, 0.026],
    },
    light: {
      uSunC: [6.0, 5.1, 3.8],
      uUp: [0.15, 0.135, 0.11],
      uDown: [0.115, 0.085, 0.055],
      uSkyC: [0.1, 0.085, 0.06],
      uWin: [0, 10, -4, 0],
      uFogC: [0.09, 0.07, 0.046],
      uFog: [0.012, 0.4, 0.036, 0],
    },
    clock: (T, c) => {
      if (current()) return 0;
      const s = (c.show ||= { from: T - 1.5, n: 0 });
      // A second exposure catches the tiles in the air. Tap once more
      // to see the finished word again, with everybody back on the ice.
      const t = c.fixed ? (c.answer ? BANG + 0.247 : 9.4) : (T - s.from) % ROUND;
      if (!c.fixed && t > BANG && t < BANG + 0.5 && s.last !== Math.floor((T - s.from) / ROUND)) {
        s.last = Math.floor((T - s.from) / ROUND);
        c.knock(true);
      }
      return t;
    },
    points: function (T, c) {
      if (current())
        return [
          { p: [mx - 1.1, my + 1.3, mz + 1.1], c: [1.35, 1.15, 0.93], r: 0.52 },
          { p: [mx + 1.45, my + 0.5, mz + 0.8], c: [0.58, 0.64, 0.91], r: 0.46 },
          { p: [2.2, 2.9, -1.9], c: [1, 0.92, 0.8], r: 0.8 },
          { p: [-0.72, 3.05, -2.38], c: [1.25, 0.75, 0.42], r: 0.77 },
        ];
      const t = this.clock(T, c),
        f = 0.8 + 0.2 * Math.sin(T * 23) * Math.sin(T * 7),
        g = t > BANG && t < BANG + 0.9 ? 1 + 3 * Math.exp(-(t - BANG) * 5) : 1,
        S = spark(t, T);
      return [
        { p: [S[0], S[1], S[2] + 0.25], c: [1.5 * f * g, 0.95 * f * g, 0.45 * f * g], r: 0.12 },
        { p: [mx - 1.6, 3.9, -2.4], c: [2.4, 2.05, 1.5], r: 1 },
        { p: [2.2, 2.9, -1.9], c: [1.0, 0.92, 0.8], r: 0.8 },
        { p: [-0.72, 3.05, -2.38], c: [1.25, 0.75, 0.42], r: 0.77 },
      ];
    },
    movers: function (T, c) {
      const app = current();
      if (app) return show(ROUNDEL, app, apps.at, T, c, F0, B0);
      const t = this.clock(T, c),
        sw = smooth(4.2, BANG, t) * (t < BANG ? 1 : 0),
        after = t > BANG ? Math.exp(-(t - BANG) * 3.5) * Math.sin((t - BANG) * 19) : 0,
        k = 0.7 * (1 + 0.1 * sw + 0.035 * sw * Math.sin(T * 40) - 0.14 * after),
        o = [],
        S = spark(t, T);
      o.push(
        {
          k: 'bomb',
          m: mat(
            {
              t: [mx, my + bump(t - BANG, 0.55, 0.22), mz],
              q: Q.xyz(0, -0.1, 0.03 * Math.sin(T * 0.9) + 0.05 * after),
            },
            k * (1 + 0.05 * after),
            k * (1 - 0.1 * after),
            k,
          ),
        },
        {
          k: 'star',
          m: mat(
            { t: S, q: Q.xyz(0, -0.1, T * 0.8) },
            0.7 * (0.9 + 0.12 * Math.sin(T * 13) + 0.5 * Math.max(0, after)),
          ),
        },
      );
      const dt = t - BANG,
        back_ = smooth(13.2, 14.8, t),
        ph = T * 2.1;
      for (let i = 0; i < before.length; i++) {
        const p = SLOT(i),
          y = bump(dt - 0.05 * i, 0.5, 0.34 + 0.1 * (i % 2));
        o.push({
          k: 't' + i,
          m: mat(
            {
              t: [p[0], p[1] + (TILE / 2) * FEW + y, p[2]],
              q: Q.xyz(-0.08, 0, y * (i - 1) * 0.9 + [-0.03, 0.02, -0.015][i % 3]),
            },
            FEW,
          ),
        });
      }
      for (let i = before.length; i < tiles.length; i++) {
        const p = SLOT(i),
          from = i - before.length,
          turn = tiles.length - 1 - i, // whoever holds them drops the lowest one first
          hold = [
            F0[0] - 0.02 + (from % 2) * 0.03,
            F0[1] + 0.8 + (turn * 0.47 + TILE / 2) * FEW - 0.02 + bump(dt, 0.4, 0.1),
            F0[2] + 0.02,
          ],
          to = [p[0], p[1] + (TILE / 2) * FEW, p[2]],
          f = t < BANG ? 0 : 1,
          u = clamp((dt - 0.18 - turn * 0.16) / 0.62),
          y =
            f && u < 1
              ? mix(hold[1], to[1], u * u) + Math.sin(u * Math.PI) * 0.3
              : to[1] + bump(dt - 0.8 - turn * 0.16, 0.34, 0.13),
          s = f * (1 - back_),
          P = s > 0 ? [mix(hold[0], to[0], u), y, mix(hold[2], to[2], u)] : hold,
          Pk =
            back_ > 0 && back_ < 1
              ? [
                  mix(to[0], hold[0], back_),
                  mix(to[1], hold[1], back_) + Math.sin(back_ * Math.PI) * 0.6,
                  mix(to[2], hold[2], back_),
                ]
              : P;
        o.push({
          k: 't' + i,
          m: mat(
            {
              t: Pk,
              q: Q.xyz(
                s && u < 1 ? u * 6.283 : back_ > 0 && back_ < 1 ? -back_ * 6.283 : -0.08 * f,
                f ? 0 : -0.35,
                f ? [0.02, -0.03][from % 2] : 0.05 * Math.sin(ph + i),
              ),
            },
            FEW,
          ),
        });
      }
      const hop = bump(dt, 0.45, 0.2) + jump((T % 3.1) - 0.2, 0.3, dt > 1 && dt < 6 ? 0.1 : 0);
      o.push(
        // Fetch on the column, holding the letters that come later on his head
        {
          k: 'fetch',
          m: mat({ t: [F0[0], F0[1] + hop, F0[2]], q: Q.xyz(0, -0.38, 0.05 * Math.sin(ph)) }, 1),
        },
        {
          k: 'botch',
          m: mat(
            {
              t: [B0[0], B0[1] + bump(dt - 0.1, 0.4, 0.12), B0[2]],
              q: Q.xyz(0, 0.32, 0.035 * Math.sin(ph * 0.7 + 1)),
            },
            0.96,
          ),
        },
      );
      if (dt > 0 && dt < 3)
        for (let i = 0; i < 14; i++) {
          const a = i * 2.4,
            r = (0.55 + (0.8 * (i % 5)) / 4) * (1 - Math.exp(-dt * 3)),
            s = 0.52 * smooth(0, 0.4, dt) * smooth(3, 0.6, dt) * (0.7 + (0.5 * (i % 3)) / 2);
          o.push({
            k: 'puff',
            m: mat(
              {
                t: [
                  mx + Math.cos(a) * r * 1.2,
                  my + Math.sin(a) * r * 0.8 + dt * 0.22,
                  mz + 0.4 + 0.2 * Math.sin(i),
                ],
                q: Q.xyz(i, dt * 0.3, i * 2),
              },
              s,
            ),
          });
        }
      return o;
    },
    folk: (T) =>
      walk(T, [
        [0.3, -8.8, -8.4, -1.5, -3.2, 0.015],
        [1.1, -8.9, -8.2, 4.4, 5.6, 0.012],
      ]),
  };
}
const spark = (t, T) => {
  const k = t < BANG ? 0.7 * (1 + 0.1 * smooth(4.2, BANG, t)) : 0.7;
  return [ROUNDEL[0] + 1.34 * k, ROUNDEL[1] + 1.55 * k, ROUNDEL[2] + 0.12 * k];
};
