/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One case in the great hall: a desk of our time, with its laptop and floppy disks.
import { M } from './mason.js';
import { lin } from './halls.js';
import { rng, mix, clamp } from './clay.js';
import { loop, bead, curve } from './trim.js';

// a large animal, plainly a computer: the screen is the skull, the keys are the teeth, the case is the ribs, the tail ends in a mouse
export const DESK = { at: [3.15, 0, -7.0], turn: -1.02 };
export function desktop(b) {
  const bone = lin('#e6d3a8'),
    old = lin('#c9ad79'),
    c = Math.cos(DESK.turn),
    s = Math.sin(DESK.turn),
    W = (p) => [DESK.at[0] + p[0] * c + p[2] * s, p[1], DESK.at[2] - p[0] * s + p[2] * c, ...p.slice(3)];
  b.put(DESK.at, DESK.turn).as(M.bone, bone, 0.3);
  const back = curve(
    [
      [0, 2.55, -2.7],
      [0, 2.95, -1.9],
      [0, 3.28, -0.8],
      [0, 3.2, 0.35],
      [0, 3.28, 1.05],
      [0.02, 3.62, 1.5],
      [0.02, 4.02, 1.72],
    ],
    26,
  );
  b.tube(
    back.map((p, i) => [...p, 0.07]),
    { seg: 8 },
  );
  back.forEach((p, i) => {
    const k = mix(0.15, 0.115, i / 26);
    bead(b, p[0], p[1], p[2], k, 0.75);
    b.tube(
      [
        [p[0], p[1], p[2], 0.045],
        [p[0], p[1] + mix(0.2, 0.34, Math.sin(clamp(i / 18) * 3.1)), p[2] - 0.07, 0.02],
      ],
      { seg: 5 },
    );
  });
  // ribs with square corners: anyone who has opened one knows them
  for (let i = 0; i < 9; i++) {
    const z = 0.42 - i * 0.27,
      t = i / 8,
      y = 3.02 - Math.abs(t - 0.45) * 0.2,
      h = mix(1.5, 1.25, t),
      w = mix(0.92, 0.8, t);
    loop(b, 0, y - h / 2, z, w, h, 0.13, 0.047);
  }
  for (const x of [-0.44, 0.44])
    b.tube(
      curve(
        [
          [x, 1.55, 0.42, 0.04],
          [x, 1.55, -0.6, 0.04],
          [x, 1.72, -1.72, 0.035],
        ],
        6,
      ),
      { seg: 6 },
    );
  b.as(M.bone, old, 0.25);
  for (let i = 0; i < 4; i++) {
    const y = 2.72 - i * 0.25;
    b.box(-0.33, y - 0.085, -0.25, 0.33, y + 0.085, 0.33);
    b.as(M.slate, [0.02, 0.017, 0.014], 0.1)
      .box(-0.26, y - 0.012, 0.325, 0.26, y + 0.012, 0.34)
      .as(M.bone, old, 0.25);
  }
  // the skull
  const h = W([0.02, 4.16, 2.02]);
  b.put([h[0], h[1], h[2]], -0.34).as(M.bone, bone, 0.35);
  const A = loop(b, 0, 0, 0.42, 1.66, 1.3, 0.22, 0.085, 8),
    I = loop(b, 0, 0.02, 0.47, 1.32, 0.98, 0.16, 0.05, 7),
    C = loop(b, 0, 0, -0.1, 1.34, 1.06, 0.24, 0.055, 7),
    D = loop(b, 0, -0.02, -0.62, 0.62, 0.52, 0.18, 0.06, 7);
  for (let i = 0; i < 24; i += 2) {
    b.tube([A[i], I[i]], { seg: 5 });
    b.tube(curve([A[i], C[i], D[i]], 5), { seg: 6 });
  }
  for (const [w_, h_, z] of [
    [1.5, 1.16, 0.2],
    [1.04, 0.84, -0.34],
  ])
    loop(b, 0, 0, z, w_, h_, 0.22, 0.03, 6);
  b.as(M.slate, [0.012, 0.022, 0.022], 0.9);
  {
    const g = [],
      n = 8;
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const x = (i / n - 0.5) * 1.28,
          y = (j / n - 0.5) * 0.94 + 0.02,
          u = x / 0.7,
          v = y / 0.55,
          z = 0.44 + 0.06 * (1 - u * u) * (1 - v * v);
        g.push(b.p(x, y, z, u * 0.22, v * 0.2, 1));
      }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const o = j * (n + 1) + i;
        b.quad(g[o], g[o + 1], g[o + n + 2], g[o + n + 1]);
      }
  }
  b.as(M.bone, bone, 0.35);
  for (const s_ of [-1, 1])
    b.tube(
      [
        [s_ * 0.62, -0.58, 0.1, 0.06],
        [s_ * 0.7, -0.82, 0.16, 0.05],
        [s_ * 0.74, -0.92, 0.3, 0.06],
      ],
      { seg: 6 },
    );
  // the jaw is a keyboard, let down
  {
    const o = [0, -0.92, 0.28],
      tl = 0.42,
      P = (x, y, z) => [
        x,
        o[1] + y * Math.cos(tl) - z * Math.sin(tl),
        o[2] + y * Math.sin(tl) + z * Math.cos(tl),
      ],
      r = rng(3);
    const rim = [];
    for (const [x, z] of [
      [-0.84, 0],
      [0.84, 0],
      [0.84, 0.62],
      [-0.84, 0.62],
      [-0.84, 0],
    ])
      rim.push([...P(x, 0, z), 0.052]);
    for (let i = 0; i < 4; i++) b.tube([rim[i], rim[i + 1]], { seg: 7 });
    for (const p of rim.slice(0, 4)) bead(b, p[0], p[1], p[2], 0.07, 1);
    for (const z of [0.155, 0.31, 0.465])
      b.tube(
        [
          [...P(-0.84, 0, z), 0.024],
          [...P(0.84, 0, z), 0.024],
        ],
        { seg: 5 },
      );
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 11; i++) {
        if (r() < 0.05) continue;
        if (j === 3 && i > 2 && i < 8) {
          if (i !== 5) continue;
          const e = [P(-0.34, 0.09, 0.54), P(0.34, 0.09, 0.54)];
          b.tube(
            e.map((p) => [...p, 0.05]),
            { seg: 7 },
          );
          continue;
        }
        const x = (i - 5) * 0.148 + (j % 2) * 0.03,
          z = 0.078 + j * 0.155,
          y = 0.065 + r() * 0.02,
          q = P(x, y, z);
        b.lathe(
          [
            [0.001, 0.075],
            [0.04, 0.068],
            [0.056, 0.045],
            [0.062, 0],
            [0.05, -0.05],
          ],
          { x: q[0], y: q[1], z: q[2], seg: 8 },
        );
      }
  }
  // legs that end in plugs
  b.put(DESK.at, DESK.turn).as(M.bone, bone, 0.3);
  for (const x of [-1, 1])
    for (const [z, f] of [
      [-2.05, -0.35],
      [0.28, 0.3],
    ]) {
      const H = [x * 0.3, 2.66, z],
        K = [x * 0.66, 1.62, z + f],
        N = [x * 0.6, 0.74, z - f * 0.9];
      for (const [p, q, t] of [
        [H, K, 0.085],
        [K, N, 0.065],
      ]) {
        b.tube(
          [
            [...p, t * 1.5],
            [...p.map((v, i) => mix(v, q[i], 0.14)), t * 0.8],
            [...p.map((v, i) => mix(v, q[i], 0.5)), t * 0.7],
            [...p.map((v, i) => mix(v, q[i], 0.86)), t * 0.8],
            [...q, t * 1.4],
          ],
          { seg: 8 },
        );
        bead(b, ...p, t * 1.6, 1);
      }
      bead(b, ...N, 0.11, 1);
      b.box(N[0] - 0.15, 0.36, N[2] - 0.11, N[0] + 0.15, 0.68, N[2] + 0.12);
      b.as(M.gilt, lin('#c99a4a'), 0.8);
      for (const k of [-0.09, 0, 0.09])
        b.box(
          N[0] + k - 0.018,
          0.36 - (k ? 0.0 : 0.0) - 0.0,
          N[2] + 0.12,
          N[0] + k + 0.018,
          0.42,
          N[2] + 0.32,
        );
      b.as(M.bone, bone, 0.3);
    }
  // the tail, and what is at the end of it
  const tail = curve(
    [
      [0, 2.55, -2.7],
      [0.15, 2.35, -3.3],
      [0.8, 2.75, -3.75],
      [1.75, 3.55, -3.2],
      [2.35, 3.5, -2.0],
      [2.55, 2.75, -1.25],
      [2.5, 2.35, -0.95],
    ],
    34,
  );
  b.tube(
    tail.map((p, i) => [...p, mix(0.06, 0.022, i / 34)]),
    { seg: 7 },
  );
  tail.forEach((p, i) => {
    if (i < 25) bead(b, ...p, mix(0.13, 0.045, i / 25), 0.8, 8);
  });
  {
    const m = tail.at(-1);
    b.put(W([m[0], m[1] - 0.26, m[2]]).slice(0, 3), -0.2);
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        w_ = Math.sin((0.16 + t * 0.74) * Math.PI);
      loop(b, 0, mix(0.24, -0.24, t), 0.02 * w_, 0.34 * w_, 0.2 * w_, 0.08 * w_, 0.016, 5, 1.57);
    }
    b.tube(
      [
        [0, 0.28, 0.02, 0.02],
        [0, 0.0, 0.125, 0.018],
        [0, -0.24, 0.06, 0.02],
      ],
      { seg: 6 },
    );
    b.as(M.bone, old, 0.5).lathe(
      [
        [0.05, -0.02],
        [0.05, 0.02],
      ],
      { y: 0.13, z: 0.13, seg: 10 },
    );
  }
  b.put(DESK.at, DESK.turn).as(M.iron, [0.02, 0.02, 0.022], 0.5);
  for (const [z, y] of [
    [-1.9, 2.9],
    [0.3, 3.15],
  ])
    b.tube(
      [
        [0, 0.3, z, 0.028],
        [0, y, z, 0.024],
      ],
      { seg: 7 },
    );
  {
    const w0 = [0.3, 3.5, 1.35];
    b.tube(
      [
        [...w0.slice(0, 1), 0.3, w0[2], 0.024],
        [...w0, 0.02],
      ],
      { seg: 6 },
    );
  }
  b.as(M.wood, lin('#4a2f1d'), 0.5).box(-1.25, 0, -3.1, 1.25, 0.3, 1.6);
  b.as(M.gilt, lin('#b98a3e'), 0.7).box(-0.35, 0.1, 1.6, 0.35, 0.22, 1.615);
  b.put();
}
// and one that flew: two leaves on a hinge
export function laptop(b, at, turn, k = 1) {
  const bone = lin('#e6d3a8');
  b.put(at, turn).as(M.bone, bone, 0.3);
  b.tube(
    curve(
      [
        [0, 0, -1.1 * k, 0.05],
        [0, 0.06, 0, 0.075],
        [0, 0, 1.1 * k, 0.05],
      ],
      8,
    ),
    { seg: 8 },
  );
  for (let i = 0; i < 9; i++) bead(b, 0, 0.03, (i - 4) * 0.25 * k, 0.1, 0.8, 8);
  for (const s of [-1, 1]) {
    const P = (u, z) => [
        s * u * 1.75 * k * Math.cos(0.42 + u * 0.12),
        0.06 + u * 1.75 * k * Math.sin(0.42 + u * 0.12),
        z * k,
      ],
      ln = (a, e, t) =>
        b.tube(
          [
            [...P(...a), t],
            [...P((a[0] + e[0]) / 2, (a[1] + e[1]) / 2), t * 0.8],
            [...P(...e), t],
          ],
          { seg: 6 },
        );
    ln([0.05, -1.05], [1, -1.05], 0.045);
    ln([0.05, 1.05], [1, 1.05], 0.045);
    ln([1, -1.05], [1, 1.05], 0.045);
    if (s < 0)
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 13; j++) {
          const q = P(0.18 + i * 0.115, -0.9 + j * 0.15);
          bead(b, ...q, 0.05 * k, 0.7, 6);
        }
    else {
      ln([0.14, -0.92], [0.88, -0.92], 0.025);
      ln([0.14, 0.92], [0.88, 0.92], 0.025);
      ln([0.88, -0.92], [0.88, 0.92], 0.025);
      ln([0.14, -0.92], [0.14, 0.92], 0.025);
      for (let j = -2; j <= 2; j++) ln([0.14, j * 0.34], [0.88, j * 0.36], 0.013);
    }
  }
  b.tube(
    [
      [0, 0.02, 1.1 * k, 0.05],
      [0, -0.05, 1.5 * k, 0.07],
      [0, -0.15, 1.72 * k, 0.03],
    ],
    { seg: 7 },
  );
  b.as(M.iron, [0.02, 0.02, 0.022], 0.4);
  for (const z of [-0.7, 0.7])
    b.tube(
      [
        [0, 0.1, z * k, 0.008],
        [0, 7, z * k, 0.008],
      ],
      { seg: 4 },
    );
  b.put();
}
export function floppy(b, at, turn) {
  const bone = lin('#dcc698');
  b.put(at, turn).as(M.bone, bone, 0.3);
  loop(b, 0, 0, 0, 1.1, 1.1, 0.1, 0.045);
  loop(b, 0, 0.28, 0.02, 0.55, 0.4, 0.05, 0.03);
  loop(b, 0, -0.28, 0.02, 0.74, 0.42, 0.05, 0.025);
  for (let i = 0; i < 4; i++)
    b.tube(
      [
        [-0.33, -0.16 - i * 0.08, 0.03, 0.012],
        [0.33, -0.16 - i * 0.08, 0.03, 0.012],
      ],
      { seg: 5 },
    );
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      b.tube(
        curve(
          [
            [s * 0.53, 0.4 - i * 0.2, 0, 0.025],
            [s * 0.8, 0.34 - i * 0.2, -0.12, 0.018],
            [s * (1.05 - i * 0.07), 0.16 - i * 0.22, -0.1, 0.008],
          ],
          6,
        ),
        { seg: 5 },
      );
  b.tube(
    curve(
      [
        [0, -0.55, 0, 0.04],
        [0.1, -1.0, -0.1, 0.03],
        [-0.05, -1.6, 0, 0.012],
      ],
      8,
    ),
    { seg: 6 },
  );
  b.as(M.iron, [0.02, 0.02, 0.022], 0.4).tube(
    [
      [0, 0.55, 0, 0.008],
      [0, 7, 0, 0.008],
    ],
    { seg: 4 },
  );
  b.put();
}
