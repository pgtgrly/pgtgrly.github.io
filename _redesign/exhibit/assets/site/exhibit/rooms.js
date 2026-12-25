// The rooms after the great hall: iron and glass at dusk, the green room, the round room, the storeroom.
import { Mason, M, line_ } from './mason.js';
import { nave, lin, CORNICE, RIM } from './halls.js';
import { TAU, rng, mix, unit, clamp, smooth } from './clay.js';
import { picture } from './props.js';
import { Q, mat } from './players.js';
import { font, loaded } from '../faces.js';
import { before, tiles } from '../words.js';
await loaded;

const floor_ = (b, W, z0, z1, c = [0.8, 0.74, 0.64]) =>
  b.as(M.floor, c, 0.8).face(
    [
      [-W, 0, z0],
      [W, 0, z0],
      [W, 0, z1],
      [-W, 0, z1],
    ],
    {
      n: [0, 1, 0],
      uv: [
        [-W * 0.8, z0],
        [W * 0.8, z0],
        [W * 0.8, z1],
        [-W * 0.8, z1],
      ],
    },
  );
// a rounded square of bone, lying in the plane across z
const loop = (b, x, y, z, w, h, r, t, seg = 6, tilt = 0) => {
  const p = [],
    k = 5;
  for (const [sx, sy, a0] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= k; i++) {
      const a = ((a0 + i / k) * Math.PI) / 2,
        X = sx * (w / 2 - r) + Math.cos(a) * r,
        Y = sy * (h / 2 - r) + Math.sin(a) * r;
      p.push([x + X, y + Y * Math.cos(tilt), z + Y * Math.sin(tilt), t]);
    }
  p.push(p[0], p[1]);
  b.tube(p, { seg });
  return p;
};
const bead = (b, x, y, z, r, k = 0.8, seg = 10) =>
  b.lathe(
    [
      [0.001, -r * k],
      [r * 0.7, -r * k * 0.7],
      [r, 0],
      [r * 0.7, r * k * 0.7],
      [0.001, r * k],
    ],
    { x, y, z, seg },
  );
const curve = (P, n) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (P.length - 1),
      k = Math.min(P.length - 2, Math.floor(t)),
      f = t - k,
      a = P[Math.max(0, k - 1)],
      c = P[k],
      d = P[k + 1],
      e = P[Math.min(P.length - 1, k + 2)];
    o.push(
      c.map(
        (_, j) =>
          0.5 *
          (2 * c[j] +
            (d[j] - a[j]) * f +
            (2 * a[j] - 5 * c[j] + 4 * d[j] - e[j]) * f * f +
            (3 * c[j] - a[j] - 3 * d[j] + e[j]) * f * f * f),
      ),
    );
  }
  return o;
};

// a large animal, plainly a computer: the screen is the skull, the keys are the teeth, the case is the ribs, the tail ends in a mouse
const DESK = { at: [3.15, 0, -7.0], turn: -1.02 };
function desktop(b) {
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
function laptop(b, at, turn, k = 1) {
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
function floppy(b, at, turn) {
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

function iron() {
  const b = new Mason(),
    W = 6.4,
    C = 4.5,
    BAY = 3.6,
    N = 8,
    z0 = 4.6,
    L = z0 - BAY * N,
    ir = lin('#33424a'),
    hi = lin('#4c5f66'),
    wall = lin('#6d6a6c'),
    sk = [0.1, 0.19, 0.4],
    up = [0.055, 0.12, 0.3],
    low = [0.8, 0.36, 0.24];
  floor_(b, W, z0, L);
  const R = (a) => [Math.cos(a) * C, 7.3 + Math.pow(Math.sin(a), 0.86) * 4.3];
  for (let i = 0; i <= N; i++) {
    const z = z0 - BAY * i;
    for (const s of [-1, 1]) {
      b.put([C * s, 0, z])
        .as(M.iron, ir, 0.5)
        .lathe(
          [
            [0.27, 0],
            [0.27, 0.28],
            [0.19, 0.34],
            [0.15, 0.5],
            [0.125, 0.6],
            [0.115, 3.7],
            [0.14, 3.8],
            [0.13, 3.86],
            [0.2, 4.05],
            [0.27, 4.28],
            [0.22, 4.36],
          ],
          { seg: 14 },
        );
      b.lathe(
        [
          [0.17, 4.62],
          [0.1, 4.75],
          [0.09, 6.7],
          [0.12, 6.78],
          [0.22, 7.1],
          [0.2, 7.3],
        ],
        { seg: 12 },
      );
      // brackets: leaves of iron under the gallery
      for (const d of [-1, 1]) {
        b.tube(
          curve(
            [
              [0, 3.2, 0, 0.03],
              [0, 3.75, d * 0.35, 0.026],
              [0, 4.3, d * 1.25, 0.02],
            ],
            8,
          ),
          { seg: 5 },
        );
        const c = [];
        for (let k = 0; k <= 12; k++) {
          const a = (k / 12) * TAU;
          c.push([0, 3.98 + Math.sin(a) * 0.16, d * (0.36 + Math.cos(a) * 0.16), 0.013]);
        }
        b.tube(c, { seg: 5 });
      }
      b.tube(
        curve(
          [
            [0, 3.2, 0, 0.03],
            [-s * 0.5, 3.95, 0, 0.026],
            [-s * 0.9, 4.3, 0, 0.015],
          ],
          6,
        ),
        { seg: 5 },
      );
      b.put();
    }
    b.as(M.iron, hi, 0.5);
    const P = [],
      Q_ = [];
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI,
        [x, y] = R(a);
      P.push([x, y, z, 0.062]);
      const l = Math.hypot(x, y - 6);
      Q_.push([x - (x / l) * 0.42, y - ((y - 6) / l) * 0.42, z, 0.034]);
    }
    b.tube(P, { seg: 6 }).tube(Q_, { seg: 6 });
    for (let k = 0; k < 26; k++)
      b.tube(
        [
          [...P[k].slice(0, 3), 0.015],
          [...Q_[k + (k % 2)].slice(0, 3), 0.015],
        ],
        { seg: 4 },
      ).tube(
        [
          [...P[k + 1].slice(0, 3), 0.015],
          [...Q_[k + (k % 2)].slice(0, 3), 0.015],
        ],
        { seg: 4 },
      );
  }
  for (let k = 0; k <= 26; k += 2) {
    const [x, y] = R((k / 26) * Math.PI);
    b.as(M.iron, hi, 0.5).tube(
      [
        [x, y + 0.05, z0, 0.03],
        [x, y + 0.05, L, 0.03],
      ],
      { seg: 5 },
    );
  }
  for (let j = 0; j < N * 4; j++)
    if (j % 4) {
      const p = [];
      for (let k = 0; k <= 26; k += 2) {
        const [x, y] = R((k / 26) * Math.PI);
        p.push([x, y + 0.05, z0 - (j * BAY) / 4, 0.017]);
      }
      b.tube(p, { seg: 4 });
    }
  {
    const id = [];
    for (let k = 0; k <= 26; k++) {
      const [x, y] = R((k / 26) * Math.PI),
        t = clamp((y - 7.3) / 4.3),
        c = sk.map((v, i) => mix(v * 1.35, up[i] * 1.6, t));
      id.push(
        [0, 0.5, 1].map((e) =>
          b.p.call(
            Object.assign(b, { m: M.dusk }),
            x * 1.02,
            y + 0.1,
            mix(z0, L, e),
            0,
            -1,
            0,
            x,
            e,
            1,
            c.map((v, i) => mix(v, low[i], e * 0.16)),
          ),
        ),
      );
    }
    for (let k = 0; k < 26; k++)
      for (let j = 0; j < 2; j++) b.quad(id[k][j], id[k][j + 1], id[k + 1][j + 1], id[k + 1][j]);
  }
  for (const s of [-1, 1]) {
    b.as(M.stone, lin('#7c7672'), 0.15).box(
      Math.min(C * s, W * s),
      4.36,
      L,
      Math.max(C * s, W * s),
      4.62,
      z0,
    );
    b.as(M.iron, ir, 0.5).box(C * s - 0.1, 4.34, L, C * s + 0.1, 4.66, z0);
    b.box(C * s - 0.03, 5.6, L, C * s + 0.03, 5.66, z0);
    b.box(C * s - 0.1, 7.28, L, C * s + 0.1, 7.46, z0);
    for (let z = z0; z > L; z -= 0.22)
      b.box(C * s - 0.012, 4.66, z - 0.012, C * s + 0.012, 5.6, z + 0.012, 'td');
    for (let z = z0 - 0.45; z > L; z -= 0.9) {
      const c = [];
      for (let k = 0; k <= 12; k++) {
        const a = (k / 12) * TAU;
        c.push([C * s, 5.13 + Math.sin(a) * 0.3, z + Math.cos(a) * 0.3, 0.014]);
      }
      b.tube(c, { seg: 4 });
    }
    for (let i = 0; i < N; i++)
      for (const [y, H, r, f, sp] of [
        [0, 4.36, 1.12, 1.0, 2.7],
        [4.62, 7.6, 0.95, 5.6, 6.4],
      ]) {
        b.put([W * s, 0, z0 - BAY * (i + 0.5)], s < 0 ? Math.PI / 2 : -Math.PI / 2)
          .as(M.stone, wall, 0.1)
          .arch(-BAY / 2, BAY / 2, y, H, 0, r, f, sp, 0.5);
        b.as(M.dusk, s < 0 ? [0.13, 0.24, 0.46] : [0.045, 0.08, 0.17], 0).face(
          [
            [-1.3, f - 0.1, -0.45],
            [1.3, f - 0.1, -0.45],
            [1.3, H, -0.45],
            [-1.3, H, -0.45],
          ],
          { n: [0, 0, 1] },
        );
        b.as(M.iron, ir, 0.4);
        for (const x of [-r / 3, r / 3]) b.box(x - 0.02, f, -0.4, x + 0.02, sp + r, -0.34);
        b.box(-r, sp - 0.02, -0.4, r, sp + 0.02, -0.34).box(
          -r,
          (f + sp) / 2 - 0.02,
          -0.4,
          r,
          (f + sp) / 2 + 0.02,
          -0.34,
        );
        if (y === 0) {
          b.as(M.wood, lin('#4a2f1d'), 0.4).box(-1.2, 0, 0.1, 1.2, 0.8, 0.8);
          b.as(M.lamp, [0.75, 0.48, 0.22], 0).box(-1.1, 0.82, 0.15, 1.1, 1.5, 0.7, 'fb');
          b.as(M.gilt, lin('#7b5f33'), 0.6).box(-1.2, 1.5, 0.1, 1.2, 1.56, 0.8);
        }
      }
    b.put();
  }
  // the end wall is one great fan
  b.put([0, 0, L]).as(M.stone, wall, 0.12).arch(-W, W, 0, 13, 0, 3.7, 1.5, 6.4, 0.7);
  {
    const g = (y, c) => [b.p(-3.8, y, -0.6, 0, 0, 1, 0, 0, 1, c), b.p(3.8, y, -0.6, 0, 0, 1, 0, 0, 1, c)];
    b.as(M.dusk, sk, 0);
    const l = [
      g(1.4, [1.05, 0.42, 0.2]),
      g(4.2, [0.9, 0.44, 0.34]),
      g(6.6, [0.42, 0.36, 0.48]),
      g(10.4, [0.12, 0.2, 0.42]),
    ];
    for (let i = 0; i < 3; i++) b.quad(l[i][0], l[i][1], l[i + 1][1], l[i + 1][0]);
  }
  b.as(M.iron, lin('#1c2529'), 0.4);
  for (const x of [-2.6, -1.5, -0.5, 0.5, 1.5, 2.6]) b.box(x - 0.045, 1.5, -0.5, x + 0.045, 6.4, -0.4);
  for (const y of [3.1, 4.7, 6.4]) b.box(-3.7, y - 0.06, -0.5, 3.7, y + 0.06, -0.4);
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    b.tube(
      [
        [Math.cos(a) * 0.9, 6.4 + Math.sin(a) * 0.9, -0.45, 0.045],
        [Math.cos(a) * 3.65, 6.4 + Math.sin(a) * 3.65, -0.45, 0.045],
      ],
      { seg: 4 },
    );
  }
  for (const r of [0.9, 2.3]) {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI;
      p.push([Math.cos(a) * r, 6.4 + Math.sin(a) * r, -0.45, 0.045]);
    }
    b.tube(p, { seg: 4 });
  }
  b.put();
  desktop(b);
  laptop(b, [-1.4, 6.3, -13], 0.7, 1.25);
  floppy(b, [2.1, 6.6, -14.5], -0.5);
  laptop(b, [1.0, 7.3, -20], -0.4, 1.1);
  for (const [x, z] of [
    [-2.2, -11],
    [2.3, -15.5],
    [-2.4, -18],
  ]) {
    b.put([x, 0, z])
      .as(M.iron, ir, 0.5)
      .lathe(
        [
          [0.2, 0],
          [0.07, 0.16],
          [0.05, 2.5],
          [0.09, 2.56],
          [0.02, 2.62],
        ],
        { seg: 10 },
      );
    b.as(M.lamp, [1.25, 0.78, 0.4], 0).lathe(
      [
        [0.03, 2.6],
        [0.15, 2.68],
        [0.18, 2.82],
        [0.12, 2.98],
        [0.02, 3.04],
      ],
      { seg: 12 },
    );
    b.put();
  }
  const face = Object.assign(
      [0, 0, 0],
      (() => {
        const c = Math.cos(DESK.turn),
          s = Math.sin(DESK.turn),
          p = [0.02, 4.16, 2.02];
        return [DESK.at[0] + p[0] * c + p[2] * s, p[1], DESK.at[2] - p[0] * s + p[2] * c];
      })(),
    ),
    cur = new Mason();
  cur.as(M.lamp, [0.1, 0.62, 0.24], 0).box(-0.07, -0.1, 0, 0.07, 0.08, 0.01);
  const pr = new Mason();
  pr.as(M.lamp, [0.1, 0.62, 0.24], 0).tube(
    [
      [-0.06, 0.085, 0, 0.017],
      [0.05, 0, 0, 0.017],
      [-0.06, -0.085, 0, 0.017],
    ],
    { seg: 6 },
  );
  const type = new Mason();
  type.as(M.lamp, [0.1, 0.62, 0.24], 0).box(0, -0.02, 0, 0.1, 0.03, 0.01);
  const on = (x, y, z) =>
    mat({
      t: [
        face[0] + x * Math.cos(-0.34) + z * Math.sin(-0.34),
        face[1] + y,
        face[2] - x * Math.sin(-0.34) + z * Math.cos(-0.34),
      ],
      q: Q.of([0, 1, 0], -0.34),
    });
  return {
    mesh: b.done(),
    kit: { cur: cur.done(), pr: pr.done(), type: type.done() },
    yaw: 0.1,
    at: [0.25, 0, 0],
    phone: [1.45, -0.95, 0],
    sun: [-0.5, 0.62, -0.42],
    see: [[0, 3, -10], 16, 58],
    map: 2048,
    focus: [2.6, 0.004],
    near: {
      sun: [0.75, 1.15, 2.0],
      lamp: [1.3, 1.1, 0.86],
      sky: [0.05, 0.1, 0.21],
      up: [0.03, 0.052, 0.1],
      down: [0.05, 0.034, 0.03],
    },
    light: {
      uSunC: [0.7, 1.05, 1.9],
      uUp: [0.06, 0.098, 0.185],
      uDown: [0.052, 0.044, 0.052],
      uSkyC: [0.07, 0.13, 0.26],
      uWin: [-6, 7.5, 0, 1],
      uFogC: [0.052, 0.066, 0.115],
      uFog: [0.03, 1.2, 0.012, 0],
    },
    points: (T) => [
      { p: [face[0] - 1.1, face[1] - 1.9, face[2] + 2.3], c: [9.5, 5.6, 2.7], r: 1.4 },
      { p: [3.4, 1.1, -4.7], c: [7.5, 4.2, 2.0], r: 1.2 },
      { p: [face[0] - 0.15, face[1] + 0.1, face[2] + 1.0], c: [0.03, 0.3, 0.1], r: 0.2 },
      { p: [-2.2, 2.9, -10.6], c: [7, 4, 1.8], r: 0.8 },
    ],
    // it has been waiting for somebody to type something. When nobody is looking it types by itself
    movers: (T, c) => {
      const n = c.idle > 6 ? Math.floor((T * 2.4) % 9) : 0,
        o = [{ k: 'pr', m: on(-0.42, 0.22, 0.505) }];
      for (let i = 0; i < n; i++)
        if (i !== 3) o.push({ k: 'type', m: on(-0.3 + i * 0.105, 0.2, 0.51 - i * 0.001) });
      if (T % 1.1 < 0.62 || c.fixed) o.push({ k: 'cur', m: on(-0.25 + n * 0.105, 0.22, 0.512) });
      return o;
    },
    folk: (T) =>
      walk(T, [
        [0.3, -9, -9.2, -3.2, 1.5, 0.02],
        [1.2, -16, -16.4, 3.6, -3.4, 0.016],
        [0.6, -12, -20, -3.4, -2.6, 0.03],
        [0.1, -13, -13, -5.3, -5.1, 0.02, 4.62],
        [1.4, -8, -17, 5.3, 5.3, 0.022, 4.62],
        [0.8, -21, -22, -2, 2.4, 0.02],
      ]),
  };
}
export const walk = (T, P) =>
  P.map(([a, z0, z1, x0, x1, v, y = 0], k) => {
    const c = (((T * v + a) % 2) + 2) % 2,
      t = c > 1 ? 2 - c : c,
      d = c > 1 ? -1 : 1;
    return {
      p: [mix(x0, x1, t), y, mix(z0, z1, t)],
      a: Math.atan2((x1 - x0) * d, (z1 - z0) * d),
      k,
      s: 1 + (k % 3) * 0.16,
    };
  });

// ---- the green room: paper moths, pinned
const WINGS = [
  { c: ['#f1e4c4', '#d9b97f'], ink: '#2a2320', fore: 1.0, hind: 0.72, tip: 0.3, spot: '*', tail: 0 },
  { c: ['#cfdcea', '#7f9fc4'], ink: '#16305c', fore: 0.84, hind: 0.92, tip: 0.1, spot: 'o', tail: 0.5 },
  { c: ['#f2cfc0', '#d8846a'], ink: '#6b1f18', fore: 1.05, hind: 0.6, tip: 0.5, spot: '?', tail: 0 },
  { c: ['#dfe6c6', '#9fb06e'], ink: '#2e3a1a', fore: 0.9, hind: 0.8, tip: 0.2, spot: '&', tail: 0.25 },
  { c: ['#dcb98a', '#a8743f'], ink: '#2b160a', fore: 0.95, hind: 0.74, tip: 0.36, spot: ';', tail: 0 },
];
const edge = (w, hind) => {
  const a0 = hind ? -88 : -6,
    a1 = hind ? 10 : 80,
    n = 22,
    o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = (mix(a0, a1, t) * Math.PI) / 180,
      peak = hind ? mix(0.45, 0.25, w.tail) : mix(0.45, 0.62, w.tip),
      s = t < peak ? (t / peak) * 0.5 : 0.5 + ((t - peak) / (1 - peak)) * 0.5,
      r =
        (hind ? w.hind * 0.78 : w.fore) *
        Math.pow(Math.max(0.02, Math.sin(s * Math.PI)), hind ? 0.4 : 0.46) *
        (1 + (hind ? 0.035 : 0.015) * Math.sin(t * 46)) *
        (1 +
          (hind
            ? w.tail * 0.5 * Math.exp(-Math.pow((t - 0.2) / 0.07, 2))
            : w.tip * 0.22 * Math.exp(-Math.pow((t - 0.64) / 0.12, 2))));
    o.push([Math.cos(a) * r + 0.03, Math.sin(a) * r + (hind ? -0.06 : 0.05)]);
  }
  return o;
};
const mothPaint = () =>
  picture(1536, 1024, (c, W, H) => {
    WINGS.forEach((w, i) => {
      const S = 512,
        r = rng(i * 7 + 3);
      c.save();
      c.translate((i % 3) * S + S / 2, ((i / 3) | 0) * S + S * 0.46);
      c.scale(S * 0.44, -S * 0.44);
      for (const s of [-1, 1])
        for (const hind of [1, 0]) {
          const P = edge(w, hind);
          c.save();
          c.scale(s, 1);
          c.beginPath();
          c.moveTo(0, 0);
          for (const p of P) c.lineTo(...p);
          c.closePath();
          c.lineWidth = 0.06;
          c.strokeStyle = w.c[1];
          c.stroke();
          c.clip();
          const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 1.05);
          g.addColorStop(0, w.c[1]);
          g.addColorStop(0.3, w.c[0]);
          g.addColorStop(0.78, w.c[0]);
          g.addColorStop(1, w.c[1]);
          c.fillStyle = g;
          c.fillRect(-1.3, -1.3, 2.6, 2.6);
          // lines of writing instead of veins
          const a = ((hind ? -40 : 34) * Math.PI) / 180;
          c.rotate(a);
          c.strokeStyle = w.ink;
          c.lineCap = 'round';
          for (let k = -11; k <= 11; k++) {
            let x = 0.16 + r() * 0.05;
            const y = k * 0.055;
            if (Math.abs(k) % 6 === 5) continue;
            while (x < 1.2) {
              const l = 0.03 + r() * 0.09;
              c.globalAlpha = 0.82;
              c.lineWidth = 0.013;
              c.beginPath();
              c.moveTo(x, y * (0.45 + x * 0.75));
              for (let q = 1; q <= 5; q++)
                c.lineTo(
                  x + (l * q) / 5,
                  (y + (q % 2 ? 0.01 : -0.008) * (0.5 + r())) * (0.45 + (x + (l * q) / 5) * 0.75),
                );
              c.stroke();
              x += l + 0.022;
              if (r() < 0.07) break;
            }
          }
          c.globalAlpha = 1;
          // an eye to frighten critics
          const R = hind ? 0.14 : 0.115,
            X = hind ? 0.42 : 0.6;
          c.fillStyle = w.c[1];
          c.beginPath();
          c.arc(X, 0, R * 1.35, 0, 7);
          c.fill();
          c.fillStyle = w.ink;
          c.beginPath();
          c.arc(X, 0, R * 1.1, 0, 7);
          c.fill();
          c.fillStyle = w.c[0];
          c.beginPath();
          c.arc(X, 0, R * 0.86, 0, 7);
          c.fill();
          c.save();
          c.translate(X, 0);
          c.rotate(-a);
          c.scale(s / 100, -1 / 100);
          c.fillStyle = w.ink;
          c.font = font(R * 150, 700);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(w.spot, 0, w.spot === '*' ? R * 34 : 0);
          c.restore();
          c.restore();
        }
      c.restore();
    });
  });
const uvOf = (i, x, y) => [((i % 3) + 0.5 + x * 0.44) / 3, 1 - (((i / 3) | 0) + 0.46 - y * 0.44) / 2];
function wing(b, i, s, size, lift, on = [0, 0, 0]) {
  b.as(M.print, [1, 1, 1], 0.12);
  for (const hind of [1, 0]) {
    const P = edge(WINGS[i], hind),
      id = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      id.push(
        P.map((p) => {
          const x = p[0] * t,
            y = p[1] * t,
            d = Math.hypot(x, y);
          return b.p(
            on[0] + s * x * size,
            on[1] + y * size,
            on[2] + (hind ? 0.006 : 0.014) + lift * d * d * size,
            -s * lift * d * 1.4,
            0,
            1,
            ...uvOf(i, s * x, y),
          );
        }),
      );
    }
    for (let k = 0; k < 5; k++)
      for (let j = 0; j + 1 < P.length; j++) b.quad(id[k][j], id[k][j + 1], id[k + 1][j + 1], id[k + 1][j]);
  }
}
function nib(b, x, y, z, k) {
  b.as(M.gilt, lin('#c99a4a'), 0.9).tube(
    [
      [x, y + 0.2 * k, z, 0.012 * k],
      [x, y + 0.16 * k, z, 0.042 * k],
      [x, y, z, 0.046 * k],
      [x, y - 0.14 * k, z, 0.03 * k],
      [x, y - 0.3 * k, z, 0.003 * k],
    ],
    { seg: 9 },
  );
  b.as(M.iron, [0.02, 0.016, 0.014], 0.6);
  bead(b, x, y + 0.22 * k, z, 0.034 * k, 1);
  for (const s of [-1, 1])
    b.tube(
      curve(
        [
          [x, y + 0.24 * k, z, 0.006 * k],
          [x + s * 0.1 * k, y + 0.36 * k, z + 0.02, 0.005 * k],
          [x + s * 0.22 * k, y + 0.4 * k, z + 0.02, 0.007 * k],
        ],
        6,
      ),
      { seg: 4 },
    );
}
const GILT = [
  [0, 0.0, 0.6],
  [0.0, 0.035, 0.7],
  [0.02, 0.05],
  [0.035, 0.035, 0.7],
  [0.05, 0.045, 0.8],
  [0.075, 0.085],
  [0.1, 0.1],
  [0.12, 0.085],
  [0.135, 0.055, 0.7],
  [0.15, 0.05],
  [0.16, 0.0, 0.6],
];
function frame(b, x, y, w, h, z, m, col, k = 1) {
  const c = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  b.as(m, col, 0.8);
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      d = c[(i + 1) % 4],
      no = i === 0 ? [0, -1, 0] : i === 1 ? [1, 0, 0] : i === 2 ? [0, 1, 0] : [-1, 0, 0];
    b.run(
      GILT.map(([o, u, q]) => [o * k, u * k, q]),
      [d, a].map((e) => ({
        p: [x + (e[0] * w) / 2, y + (e[1] * h) / 2, z],
        out: [e[0], e[1], 0],
        up: [0, 0, 1],
        no,
      })),
    );
  }
  b.as(M.plain, lin('#e8dcc0'), 0.05).box(x - w / 2, y - h / 2, z, x + w / 2, y + h / 2, z + 0.008);
}
// where the frames hang: x, y, width, height, which moth
export const HUNG = [
  [1.66, 2.78, 1.36, 1.2, 0],
  [0.24, 3.1, 0.92, 0.84, 1],
  [3.1, 3.42, 0.94, 0.86, 2],
  [3.06, 2.26, 0.84, 0.76, 3],
  [1.5, 4.16, 1.04, 0.8, 4],
];
function green() {
  const b = new Mason(),
    Z = -4.0,
    W = 6.2,
    H = 5.6,
    wood = lin('#4a2a18'),
    gold = lin('#c0914a');
  floor_(b, W, 3, Z, [0.6, 0.5, 0.4]);
  b.as(M.silk, lin('#1f5a41'), 0.1);
  b.face(
    [
      [-W, 1.05, Z],
      [W, 1.05, Z],
      [W, H, Z],
      [-W, H, Z],
    ],
    {
      n: [0, 0, 1],
      uv: [
        [-W, 1],
        [W, 1],
        [W, H],
        [-W, H],
      ],
    },
  );
  for (const s of [-1, 1])
    b.face(
      [
        [s * W, 1.05, 3],
        [s * W, 1.05, Z],
        [s * W, H, Z],
        [s * W, H, 3],
      ],
      {
        n: [-s, 0, 0],
        uv: [
          [0, 1],
          [6.7, 1],
          [6.7, H],
          [0, H],
        ],
      },
    );
  b.as(M.wood, wood, 0.5).box(-W, 0, Z, W, 1.0, Z + 0.06);
  b.as(M.gilt, gold, 0.6)
    .box(-W, 1.0, Z, W, 1.05, Z + 0.11)
    .box(-W, H - 0.32, Z, W, H - 0.28, Z + 0.05);
  b.as(M.stone, lin('#d9c49a'), 0.2).run(
    CORNICE.map((r) => [r[0] * 0.8, r[1] * 0.7, r[2]]),
    line_([-W, H, Z], [W, H, Z], [0, 0, 1], [0, 1, 0], 3),
  );
  b.as(M.stone, lin('#e0cfaa'), 0.1).face(
    [
      [-W, H + 0.2, Z + 0.3],
      [W, H + 0.2, Z + 0.3],
      [W, H + 1.3, Z + 2.2],
      [-W, H + 1.3, Z + 2.2],
    ],
    { n: [0, -0.6, 0.8] },
  );
  b.as(M.dusk, [0.05, 0.1, 0.19], 0).box(-W, H + 1.3, Z + 2.2, W, H + 1.35, 3);
  b.as(M.iron, lin('#2a221b'), 0.3);
  for (let x = -W; x < W; x += 0.8) b.box(x - 0.025, H + 1.26, Z + 2.2, x + 0.025, H + 1.31, 3);
  // a doorway on the dark side, and a stair with a lamp on it, for anyone who looks left
  b.as(M.wood, wood, 0.5)
    .box(-4.0, 0, Z, -3.78, 3.5, Z + 0.2)
    .box(-2.42, 0, Z, -2.2, 3.5, Z + 0.2)
    .box(-4.1, 3.5, Z, -2.1, 3.8, Z + 0.26);
  b.as(M.slate, [0.008, 0.007, 0.006], 0).box(-3.78, 0, Z + 0.01, -2.42, 3.5, Z + 0.02);
  b.as(M.lamp, [0.55, 0.3, 0.12], 0);
  bead(b, -3.0, 2.3, Z + 0.05, 0.06, 1.3, 20);
  HUNG.forEach(([x, y, w, h, i], n) => {
    const k = n ? 0.8 : 1.05;
    frame(b, x, y, w, h, Z + 0.015, n % 2 ? M.wood : M.gilt, n % 2 ? lin('#5a3018') : gold, k);
    const q = Math.min(w, h * 1.12) * 0.5;
    wing(b, i, 1, q, 0.22, [x, y + 0.02, Z + 0.06]);
    wing(b, i, -1, q, 0.22, [x, y + 0.02, Z + 0.06]);
    nib(b, x, y + 0.02, Z + 0.085, q * 0.95);
    b.as(M.gilt, gold, 0.8).box(
      x - 0.13,
      y - h / 2 + 0.035,
      Z + 0.02,
      x + 0.13,
      y - h / 2 + 0.085,
      Z + 0.028,
    );
    b.as(M.gilt, gold, 0.8)
      .tube(
        curve(
          [
            [x, y + h / 2 + 0.1 * k, Z + 0.05, 0.01],
            [x, y + h / 2 + 0.24, Z + 0.14, 0.01],
            [x, y + h / 2 + 0.25, Z + 0.3, 0.01],
          ],
          6,
        ),
        { seg: 6 },
      )
      .tube(
        [
          [x - w * 0.28, y + h / 2 + 0.245, Z + 0.31, 0.024],
          [x + w * 0.28, y + h / 2 + 0.245, Z + 0.31, 0.024],
        ],
        { seg: 8 },
      );
    b.as(M.lamp, [0.62, 0.42, 0.22], 0).box(
      x - w * 0.26,
      y + h / 2 + 0.215,
      Z + 0.3,
      x + w * 0.26,
      y + h / 2 + 0.222,
      Z + 0.325,
    );
  });
  // a bench nobody sits on, a ladder that has been left
  b.as(M.wood, lin('#5b3520'), 0.5);
  for (const s of [-1, 1])
    b.tube(
      [
        [-0.92 + s * 0.2, 0, Z + 0.9, 0.026],
        [-0.92 + s * 0.16, 3.9, Z + 0.1, 0.022],
      ],
      { seg: 7 },
    );
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    b.tube(
      [
        [-0.92 - mix(0.2, 0.16, t), 3.9 * t, mix(Z + 0.9, Z + 0.1, t), 0.017],
        [-0.92 + mix(0.2, 0.16, t), 3.9 * t, mix(Z + 0.9, Z + 0.1, t), 0.017],
      ],
      { seg: 6 },
    );
  }
  const L = new Mason(),
    R = new Mason(),
    body = new Mason();
  wing(R, 1, 1, 0.2, 0.1);
  wing(L, 1, -1, 0.2, 0.1);
  nib(body, 0, 0, 0.012, 0.19);
  return {
    mesh: b.done(),
    kit: { L: L.done(), R: R.done(), body: body.done() },
    paint: mothPaint,
    yaw: 0,
    at: [0.05, 0, 0],
    phone: [1.62, -1.1, 0],
    sun: [0.3, 0.8, 0.52],
    see: [[0, 2, -2], 7, 24],
    map: 2048,
    focus: [3.4, 0.0034],
    near: {
      sun: [0.55, 0.5, 0.46],
      lamp: [1.25, 1.12, 0.92],
      sky: [0.05, 0.055, 0.05],
      up: [0.05, 0.05, 0.044],
      down: [0.04, 0.032, 0.02],
    },
    light: {
      uSunC: [0.5, 0.5, 0.55],
      uUp: [0.05, 0.056, 0.052],
      uDown: [0.036, 0.032, 0.022],
      uSkyC: [0.02, 0.025, 0.03],
      uWin: [0, 9, 0, 1],
      uFogC: [0.03, 0.035, 0.026],
      uFog: [0.01, 0, 0.004, 0],
    },
    points: (T, c) => {
      const p = c.pick ?? -1,
        k = (i) => (p < 0 ? 1 : p === i ? 1.9 : 0.5);
      return [
        [0, 1.0],
        [1, 0.62],
        [2, 0.62],
        [4, 0.55],
      ].map(([i, a]) => {
        const [x, y, , h] = HUNG[i === 2 && p === 3 ? 3 : i];
        const g = a * k(i === 2 && p === 3 ? 3 : i);
        return { p: [x, y + h / 2 + 0.12, Z + 0.52], c: [1.75 * g, 1.22 * g, 0.66 * g], r: 0.3 };
      });
    },
    // one of them was only asleep
    movers: (T, c) => {
      const t = T * 0.45 + 2,
        near = c.fixed ? 0 : 0.5 + 0.5 * Math.sin(T * 0.11),
        p = [
          mix(0.72 + Math.sin(t) * 1.0, 1.15, 0) - 0.25 * near,
          2.18 + Math.sin(t * 1.7) * 0.42,
          -1.7 + Math.cos(t * 1.13) * 0.8,
        ],
        a = Math.sin(T * 17) * 0.85 + 0.15,
        y = Math.sin(t + 1) * 0.9,
        base = Q.mul(Q.of([0, 1, 0], y), Q.of([1, 0, 0], -0.9)),
        w = (s) => ({ t: p, q: Q.mul(base, Q.of([0, 1, 0], -s * a)) });
      return [
        { k: 'R', m: mat(w(1)) },
        { k: 'L', m: mat(w(-1)) },
        { k: 'body', m: mat({ t: p, q: base }) },
      ];
    },
  };
}

// ---- the round room: a bomb behind a rope
export const BANG = 6.2,
  ROUND = 16,
  MANY = Math.max(1, tiles.length),
  FEW = Math.min(1, 5 / MANY), // five blocks at full size, or more of them smaller
  SLOT = (i) => [0.42 + (i + 0.5) * 0.475 * FEW, 1.35, -3.1],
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
function fizz() {
  const b = new Mason(),
    blue = lin('#2f73d8'),
    deep = lin('#1b4fae'),
    S = (c, x, y, z, rx, ry, rz, g = 0.5) => {
      b.as(M.plain, c, g);
      const n = b.n,
        o = b.at;
      b.lathe(
        Array.from({ length: 15 }, (_, i) => {
          const a = (i / 14) * Math.PI;
          return [Math.max(0.0005, Math.sin(a)), -Math.cos(a)];
        }),
        { seg: 22 },
      );
      for (let i = n; i < b.n; i++) {
        const k = i * 14,
          v = b.v;
        v[k] = (v[k] - o[0]) * rx + x + o[0];
        v[k + 1] = (v[k + 1] - o[1]) * ry + y + o[1];
        v[k + 2] = (v[k + 2] - o[2]) * rz + z + o[2];
        const q = unit([v[k + 3] / rx, v[k + 4] / ry, v[k + 5] / rz]);
        v[k + 3] = q[0];
        v[k + 4] = q[1];
        v[k + 5] = q[2];
      }
    };
  S(blue, 0, 0.3, 0, 0.235, 0.3, 0.2);
  S(blue, 0, 0.6, 0.01, 0.2, 0.185, 0.18);
  S(lin('#f4fbff'), 0, 0.27, 0.055, 0.185, 0.25, 0.17);
  S(lin('#f4fbff'), -0.075, 0.6, 0.055, 0.095, 0.115, 0.14);
  S(lin('#f4fbff'), 0.075, 0.6, 0.055, 0.095, 0.115, 0.14);
  for (const s of [-1, 1]) {
    S([0.01, 0.012, 0.03], s * 0.075, 0.625, 0.178, 0.028, 0.036, 0.018, 1);
    S([0.9, 0.9, 0.9], s * 0.066, 0.64, 0.194, 0.009, 0.01, 0.006, 0.5);
    S(lin('#f6a823'), s * 0.095, 0.02, 0.1, 0.085, 0.028, 0.12);
    S(deep, s * 0.235, 0.36, 0.01, 0.05, 0.17, 0.09);
  }
  S(lin('#f6a823'), 0, 0.565, 0.205, 0.055, 0.032, 0.07);
  return b.done();
}
function rotunda() {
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
  // a counter of ice for the letters, and a pillar for whoever drops them
  const a = 0.32,
    z = 2.9;
  b.as(M.plain, lin('#8fc7ea'), 0.85).box(a, 0, -3.42, z, 1.2, -2.8);
  b.as(M.plain, lin('#cdeaf9'), 0.9).box(a - 0.05, 1.2, -3.47, z + 0.05, 1.35, -2.75);
  b.as(M.plain, lin('#a9d8f2'), 0.85).lathe(
    [
      [0.4, 0],
      [0.4, 0.1],
      [0.31, 0.2],
      [0.3, 1.8],
      [0.38, 1.9],
      [0.38, 2.02],
      [0.001, 2.02],
    ],
    { x: 3.18, z: -3.62, seg: 30 },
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
  const T5 = {};
  tiles.forEach((_, i) => (T5['t' + i] = tile(i)));
  const jump = (t, d, h) => (t < 0 || t > d ? 0 : 4 * h * (t / d) * (1 - t / d)),
    bump = (t, d, h) =>
      jump(t, d, h) + jump(t - d, d * 0.5, h * 0.22) + jump(t - d * 1.5, d * 0.28, h * 0.06),
    F0 = [3.18, 2.02, -3.62];
  return {
    mesh: b.done(),
    kit: { bomb: bombMesh(), star: starMesh(), fizz: fizz(), puff: puff.done(), ...T5 },
    paint: tilePaint,
    live: true,
    yaw: 0,
    at: [0.1, 0, 0],
    phone: [1.7, -1.6, 1.9],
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
      const s = (c.show ||= { from: T - 1.5, n: 0 });
      let t = c.fixed ? 9.4 + (T % 1) * 0.2 : (T - s.from) % ROUND;
      if (!c.fixed && t > BANG && t < BANG + 0.5 && s.last !== Math.floor((T - s.from) / ROUND)) {
        s.last = Math.floor((T - s.from) / ROUND);
        c.knock(true);
      }
      return t;
    },
    points: function (T, c) {
      const t = this.clock(T, c),
        f = 0.8 + 0.2 * Math.sin(T * 23) * Math.sin(T * 7),
        g = t > BANG && t < BANG + 0.9 ? 1 + 3 * Math.exp(-(t - BANG) * 5) : 1,
        S = spark(t, T);
      return [
        { p: [S[0], S[1], S[2] + 0.25], c: [1.5 * f * g, 0.95 * f * g, 0.45 * f * g], r: 0.12 },
        { p: [mx - 1.6, 3.9, -2.4], c: [2.4, 2.05, 1.5], r: 1 },
        { p: [2.2, 2.9, -1.9], c: [1.0, 0.92, 0.8], r: 0.8 },
        { p: [-3, 3, -5], c: [2, 1.2, 0.7], r: 1 },
      ];
    },
    movers: function (T, c) {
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
      const hop =
        bump(dt, 0.45, 0.2) +
        (t > 14.8 || t < BANG - 2.2 ? 0 : 0) +
        jump((T % 3.1) - 0.2, 0.3, dt > 1 && dt < 6 ? 0.1 : 0);
      o.push({
        k: 'fizz',
        m: mat({ t: [F0[0], F0[1] + hop, F0[2]], q: Q.xyz(0, -0.38, 0.05 * Math.sin(ph)) }, 1.08),
      });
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

// ---- the storeroom
function store() {
  const b = new Mason(),
    W = 4.0,
    z0 = 3,
    L = -14,
    br = lin('#8c4f38'),
    pine = lin('#c29456'),
    r = rng(12);
  b.as(M.stone, lin('#6d6258'), 0.15).face(
    [
      [-W, 0, z0],
      [W, 0, z0],
      [W, 0, L],
      [-W, 0, L],
    ],
    {
      n: [0, 1, 0],
      uv: [
        [0, 0],
        [8, 0],
        [8, 17],
        [0, 17],
      ],
    },
  );
  for (let i = 0; i < 4; i++) {
    const Z = z0 - i * 4.4;
    const id = [];
    b.as(M.brick, br, 0.1);
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI,
        x = Math.cos(a) * W,
        y = 1.7 + Math.sin(a) * 2.5;
      id.push([0, 1].map((j) => b.p(x, y, Z - j * 4.4, -Math.cos(a), -Math.sin(a), 0, Z - j * 4.4, a * 3.3)));
    }
    for (let k = 0; k < 26; k++) b.quad(id[k][0], id[k][1], id[k + 1][1], id[k + 1][0]);
    const p = [];
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * Math.PI;
      p.push({
        p: [Math.cos(a) * W, 1.7 + Math.sin(a) * 2.5, Z - 4.4],
        out: [-Math.cos(a), -Math.sin(a), 0],
        up: [0, 0, 1],
        u: a * 3.3,
      });
    }
    b.as(M.brick, lin('#9c5c40'), 0.1).run(
      [
        [0, -0.3],
        [0.18, -0.3],
        [0.18, 0.3],
        [0, 0.3],
      ],
      p,
    );
    for (const s of [-1, 1]) {
      b.as(M.brick, br, 0.1).face(
        [
          [s * W, 0, Z],
          [s * W, 0, Z - 4.4],
          [s * W, 1.7, Z - 4.4],
          [s * W, 1.7, Z],
        ],
        {
          n: [-s, 0, 0],
          uv: [
            [0, 0],
            [4.4, 0],
            [4.4, 1.7],
            [0, 1.7],
          ],
        },
      );
      b.box(s * W - 0.3, 0, Z - 4.7, s * W + 0.3, 1.7, Z - 4.1);
    }
  }
  b.as(M.brick, br, 0.1).box(-W, 0, L - 0.1, W, 4.3, L);
  b.as(M.wood, lin('#4a3422'), 0.3).box(-1.1, 0, L, 1.1, 2.9, L + 0.1);
  b.as(M.lamp, [0.5, 0.3, 0.14], 0).box(-1.05, 0.0, L + 0.1, 1.05, 0.03, L + 0.14);
  const crate = (x, y, z, w, h, d, t) => {
    b.put([x, y, z], t).as(
      M.plank,
      pine.map((v) => v * (0.7 + 0.4 * r())),
      0.1,
    );
    const n = Math.round(h / 0.22);
    for (let i = 0; i < n; i++)
      b.box(-w / 2, (i * h) / n + 0.006, -d / 2, w / 2, ((i + 1) * h) / n - 0.006, d / 2);
    b.as(
      M.plank,
      pine.map((v) => v * 0.8),
      0.1,
    );
    for (const s of [-1, 1]) {
      b.box(
        (s * w) / 2 - 0.06 * (s > 0 ? 2 : 0),
        0,
        d / 2,
        (s * w) / 2 + 0.06 * (s < 0 ? 2 : 0),
        h,
        d / 2 + 0.025,
      );
      b.box(-w / 2, s > 0 ? h - 0.12 : 0, d / 2 + 0.003, w / 2, s > 0 ? h : 0.12, d / 2 + 0.03);
    }
    b.put();
  };
  crate(2.6, 0, -4.1, 1.5, 1.3, 1.3, -0.2);
  crate(2.45, 1.3, -4.2, 1.1, 0.9, 1.0, 0.1);
  crate(3.1, 0, -6.6, 1.3, 2.1, 1.2, 0.1);
  crate(-2.7, 0, -4.8, 1.6, 1.5, 1.2, 0.25);
  crate(-2.6, 1.5, -4.9, 1.0, 0.7, 0.9, -0.1);
  crate(-3.0, 0, -8, 1.5, 1.9, 1.2, 0);
  crate(2.6, 0, -9.6, 1.6, 1.2, 1.4, 0.2);
  crate(1.2, 0, -7.6, 0.9, 0.8, 0.9, 0.5);
  // under the dust sheets
  b.as(M.plain, lin('#b9ad98'), 0);
  for (const [x, z, k] of [
    [0.35, -5.6, 1],
    [-1.2, -7.4, 1.25],
    [1.6, -11, 1.1],
  ])
    b.lathe(
      [
        [0.62, 0],
        [0.55, 0.3],
        [0.44, 0.9],
        [0.4, 1.3],
        [0.3, 1.55],
        [0.24, 1.7],
        [0.25, 1.95],
        [0.14, 2.15],
        [0.01, 2.2],
      ].map(([q, y]) => [q * k, y * k]),
      { x, z, seg: 60, flute: 17 },
    );
  b.as(M.iron, [0.02, 0.02, 0.02], 0.4)
    .tube(
      [
        [0.95, 4.1, -2.9, 0.006],
        [0.95, 2.98, -2.9, 0.006],
      ],
      { seg: 4 },
    )
    .lathe(
      [
        [0.03, 2.9],
        [0.035, 2.98],
        [0.01, 3.0],
      ],
      { x: 0.95, z: -2.9, seg: 10 },
    );
  b.as(M.lamp, [2.6, 1.7, 0.8], 0);
  bead(b, 0.95, 2.82, -2.9, 0.062, 1.3, 14);
  return {
    mesh: b.done(),
    yaw: 0.06,
    at: [0.1, 0, 0],
    sun: [0.16, 0.8, -0.55],
    see: [[0, 2, -4], 7, 24],
    map: 1536,
    focus: [2.0, 0.0042],
    near: {
      sun: [2.2, 1.4, 0.7],
      lamp: [1.05, 0.88, 0.62],
      sky: [0.05, 0.035, 0.02],
      up: [0.03, 0.022, 0.014],
      down: [0.03, 0.018, 0.01],
    },
    light: {
      uSunC: [0, 0, 0],
      uUp: [0.018, 0.015, 0.012],
      uDown: [0.02, 0.013, 0.008],
      uSkyC: [0, 0, 0],
      uWin: [1, 3, -3, 0],
      uFogC: [0.03, 0.018, 0.009],
      uFog: [0.03, 0, 0, 0],
    },
    points: (T) => {
      const s = Math.sin(T * 1.1) * 0.05;
      return [
        { p: [0.95 + s, 2.72, -2.85], c: [5.2, 3.3, 1.55], r: 0.35 },
        { p: [-1.5, 2.6, -9], c: [2.0, 1.2, 0.5], r: 0.5 },
        { p: [1.5, 2.8, -12], c: [1.6, 0.9, 0.4], r: 0.5 },
        { p: [0, -9, 0], c: [0, 0, 0], r: 1 },
      ];
    },
    folk: () => [],
  };
}
// the front of the crate, lowered over the glass from outside. `gap` is where it does not quite close
export function planks(lo, hi, hx, gap, hole) {
  const b = new Mason(),
    r = rng(8),
    pine = lin('#a8865c'),
    rows = [];
  let y = lo - 0.1;
  while (y < gap[0] - 0.02) {
    const h = Math.min(0.155 + r() * 0.05, gap[0] - y);
    rows.push([y, y + h]);
    y += h;
  }
  y = gap[1];
  while (y < hi + 0.25) {
    const h = 0.16 + r() * 0.05;
    rows.push([y, y + h]);
    y += h;
  }
  rows.forEach(([a, c], i) => {
    const t = (r() - 0.5) * 0.006,
      tone = 0.55 + 0.5 * r(),
      warm = r() * 0.22,
      col = pine.map((v, k) => v * tone * (1 + warm * (1 - k)));
    b.as(M.plank, col, 0.25);
    b.face(
      [
        [-hx * 1.3, a + 0.004 + t, -0.035],
        [hx * 1.3, a + 0.004 - t, -0.035],
        [hx * 1.3, c - 0.004 - t, -0.035],
        [-hx * 1.3, c - 0.004 + t, -0.035],
      ],
      {
        n: [0, 0, 1],
        uv: [
          [-hx * 1.3, a],
          [hx * 1.3, a],
          [hx * 1.3, c],
          [-hx * 1.3, c],
        ],
      },
    );
    for (const [q, n] of [
      [c - 0.004, [0, 1, 0]],
      [a + 0.004, [0, -1, 0]],
    ])
      b.face(
        [
          [-hx * 1.3, q, -0.035],
          [hx * 1.3, q, -0.035],
          [hx * 1.3, q, -0.062],
          [-hx * 1.3, q, -0.062],
        ],
        { n, ao: [0.7, 0.7, 1, 1] },
      );
    b.as(M.iron, [0.05, 0.045, 0.04], 0.5);
    for (const x of [-hx * 0.86, -hx * 0.82, hx * 0.84, hx * 0.88])
      b.box(
        x - 0.004,
        (a + c) / 2 - 0.004 + (r() - 0.5) * 0.05,
        -0.036,
        x + 0.004,
        (a + c) / 2 + 0.004 + (r() - 0.5) * 0.01,
        -0.0335,
      );
  });
  b.as(
    M.plank,
    pine.map((v) => v * 0.7),
    0.2,
  );
  for (const x of [-hx * 0.84, hx * 0.86]) b.box(x - 0.055, lo - 0.1, -0.1, x + 0.055, hi + 0.3, -0.064);
  return b.done();
}
export const ROOMS = [nave, iron, green, rotunda, store];
