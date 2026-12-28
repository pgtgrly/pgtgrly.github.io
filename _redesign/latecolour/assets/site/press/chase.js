/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two who run. The cat is one unbroken line, drawn new twelve times a second while it moves and not at all while it sits.
// The bomb is three wet colours and no line: it is only black when all three are in the same place.
import { Pen, curve, ring, blot } from './pen.js';
import { lineAt } from './springs.js';
import { clamp, mix, smooth, TAU, rng } from '../kit/shape.js';

const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// a leg with one bend: where the bend is
const bend = (a, b, l1, l2, side) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = clamp(Math.hypot(dx, dy), 0.05, (l1 + l2) * 0.995),
    k = (d * d + l1 * l1 - l2 * l2) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k)),
    m = Math.hypot(dx, dy) || 1;
  return [a[0] + (dx / m) * k - (dy / m) * h * side, a[1] + (dy / m) * k + (dx / m) * h * side];
};
const N = 210;

// what the body is doing: s = how much it sits, r = how fast it runs, ph = where in the stride, air = leaping, w = the wag
export function catLine({ s = 0, ph = 0, air = 0, sleep = 0, t = 0, look = 0, puff = 0 }) {
  if (sleep > 0.5) {
    const b = Math.sin(t * 1.5) * 0.012,
      p = curve(
        [
          [-0.62, 0.02],
          [-0.4, -0.01],
          [0, -0.015],
          [0.46, 0],
          [0.72, 0.06],
          [0.74, 0.16],
          [0.55, 0.16],
          [0.4, 0.1],
          [0.58, 0.22],
          [0.66, 0.3],
          [0.62, 0.42],
          [0.6, 0.58],
          [0.52, 0.47],
          [0.42, 0.5],
          [0.36, 0.64],
          [0.29, 0.48],
          [0.24, 0.36],
          [0.27, 0.22],
          [0.36, 0.16],
          [0.24, 0.33],
          [0.1, 0.52 + b],
          [-0.18, 0.62 + b],
          [-0.48, 0.54 + b],
          [-0.72, 0.34],
          [-0.74, 0.14],
          [-0.6, 0.04],
          [-0.3, 0.05],
          [0.1, 0.06],
          [0.38, 0.05],
          [0.6, 0.12],
          [0.42, 0.14],
          [0.1, 0.13],
          [-0.2, 0.13],
        ],
        0.03,
      );
    return {
      p: even(p, N),
      eyes: [
        [
          [0.36, 0.33],
          [0.41, 0.3],
          [0.46, 0.33],
        ],
        [
          [0.52, 0.31],
          [0.56, 0.285],
          [0.6, 0.31],
        ],
      ],
      w: whisk([0.62, 0.27], 0.1, 0.16),
      nose: [
        [0.52, 0.25],
        [0.55, 0.235],
        [0.575, 0.25],
      ],
    };
  }
  if (s > 0.5) {
    const wag = Math.sin(t * 2.1) * 0.07,
      h = (x, y) => {
        const [u, v] = rot(x, y - 0.8, look);
        return [u, v + 0.8];
      },
      B = [
        [-0.7, 0.3 + wag * 2.4],
        [-0.76, 0.16 + wag],
        [-0.66, 0.035],
        [-0.46, -0.005],
        [-0.3, 0.03],
        [-0.385, 0.18],
        [-0.36, 0.36],
        [-0.25, 0.53],
        [-0.13, 0.67],
        h(-0.105, 0.8),
        h(-0.155, 0.9),
        h(-0.15, 1.02),
        h(-0.135, 1.13),
      ],
      E1 = [h(-0.135, 1.13), h(-0.115, 1.21), h(-0.085, 1.285)],
      E2 = [h(-0.085, 1.285), h(-0.03, 1.22), h(0.01, 1.165)],
      E3 = [h(0.01, 1.165), h(0.06, 1.175), h(0.105, 1.17)],
      E4 = [h(0.105, 1.17), h(0.15, 1.235), h(0.195, 1.28)],
      F = [
        h(0.195, 1.28),
        h(0.222, 1.18),
        h(0.235, 1.05),
        h(0.275, 0.955),
        h(0.285, 0.9),
        h(0.24, 0.845),
        h(0.15, 0.8),
        [0.135, 0.74],
        [0.19, 0.6],
        [0.2, 0.42],
        [0.185, 0.22],
        [0.185, 0.075],
        [0.27, 0.05],
        [0.275, 0.0],
        [0.18, -0.012],
        [0.075, 0],
        [0.075, 0.1],
        [0.06, 0.28],
        [0.03, 0.1],
        [0.02, 0.0],
        [-0.06, -0.012],
        [-0.2, -0.005],
        [-0.31, 0.015],
      ],
      spike = puff > 0.3 ? 1 : 0;
    let P = [B, E1, E2, E3, E4, F].flatMap((q) => curve(q, 0.03));
    if (spike) {
      const n = Math.floor(P.length * 0.28);
      P = P.map((q, i) => (i > 8 && i < n ? [q[0] - (i % 2 ? 0.08 : 0), q[1] + (i % 2 ? 0.05 : 0)] : q));
    }
    const shut = Math.sin(t * 0.7) > 0.93;
    return {
      p: even(P, N),
      eyes: shut
        ? [
            [h(0.03, 1.0), h(0.065, 0.985), h(0.1, 1.0)],
            [h(0.165, 1.0), h(0.19, 0.985), h(0.215, 1.0)],
          ]
        : null,
      dots: [
        [...h(0.065, 1.0), 0.034, 0.054, look],
        [...h(0.185, 1.0), 0.026, 0.05, look],
      ],
      w: whisk(h(0.21, 0.9), 0.12, 0.24, look),
      nose: [h(0.225, 0.925), h(0.25, 0.905), h(0.262, 0.928)],
      mouth: [h(0.25, 0.9), h(0.215, 0.868), h(0.175, 0.882)],
      more: [
        [
          [-0.03, 0.02],
          [0.0, 0.16],
          [-0.05, 0.3],
          [-0.17, 0.35],
        ],
        [
          [0.135, 0.0],
          [0.135, 0.06],
        ],
      ],
    };
  }
  const a = ph * TAU,
    st = Math.sin(a),
    sp = air > 0.5 ? 1 : Math.cos(a) * 0.5 + 0.5; // sp: 1 stretched out, 0 gathered up
  const hip = [mix(-0.46 - 0.06 * sp, -0.2, s), mix(0.6 + 0.06 * st - 0.04 * sp, 0.27, s)],
    sh = [mix(0.4 + 0.1 * sp, 0.09, s), mix(0.6 - 0.05 * st + (air > 0.5 ? 0.06 : 0), 0.6, s)],
    arch = mix(0.24 * (1 - sp) - 0.05 * sp, 0.05, s) + puff * 0.3;
  const hx = mix(sh[0] + 0.33, 0.17, s),
    hy = mix(sh[1] + 0.17 + 0.02 * st, 0.95, s),
    ha = mix(-0.06 + (air > 0.5 ? 0.12 : 0), look, s),
    H = (x, y) => {
      const [u, v] = rot(x * 1.42, y * 1.42, ha);
      return [hx + u, hy + v];
    };

  let F1, F2, B1, B2;
  const run = (o, x0, amp) => {
    const q = a + o;
    return [x0 + Math.cos(q) * amp, Math.max(0, Math.sin(q)) * 0.26];
  };
  F1 = air > 0.5 ? [sh[0] + 0.52, 0.34] : run(0, sh[0] + 0.06, 0.46);
  F2 = air > 0.5 ? [sh[0] + 0.4, 0.22] : run(-0.75, sh[0] + 0.06, 0.46);
  B1 = air > 0.5 ? [hip[0] - 0.56, 0.18] : run(Math.PI * 0.85, hip[0] + 0.04, 0.48);
  B2 = air > 0.5 ? [hip[0] - 0.46, 0.02] : run(Math.PI * 0.85 - 0.7, hip[0] + 0.04, 0.48);
  const mx = (u, v) => [mix(u[0], v[0], s), mix(u[1], v[1], s)];
  F1 = mx(F1, [0.27, 0]);
  F2 = mx(F2, [0.14, 0]);
  B1 = mx(B1, [-0.02, 0]);
  B2 = mx(B2, [-0.12, 0]);
  const el = bend([sh[0] - 0.02, sh[1] - 0.12], F1, 0.3, 0.36, -1),
    kn = bend([hip[0] + 0.02, hip[1] - 0.06], B1, 0.32, 0.4, 1),
    wag = Math.sin(t * 2.1) * 0.1 * s,
    tb = [hip[0] - mix(0.17, 0.27, s), hip[1] + mix(0.06, 0.02, s)],
    tl =
      s > 0.5
        ? [
            [tb[0] - 0.16, 0.02],
            [tb[0] - 0.42, 0.02],
            [tb[0] - 0.6, 0.16 + wag],
            [tb[0] - 0.54, 0.36 + wag * 2.2],
          ]
        : [
            [tb[0] - 0.2, tb[1] + 0.1 + puff * 0.2],
            [tb[0] - 0.42, tb[1] + 0.16 + 0.08 * Math.sin(a + 1)],
            [tb[0] - 0.66, tb[1] + 0.1 + 0.14 * Math.sin(a + 0.2)],
            [tb[0] - 0.9, tb[1] + 0.16 + 0.2 * Math.sin(a - 0.6)],
          ],
    fat = [0.045, 0.042, 0.034];
  const back = [(hip[0] + sh[0]) / 2 - 0.03, (hip[1] + sh[1]) / 2 + 0.15 + arch],
    bel = [(hip[0] + sh[0]) / 2 + 0.02, (hip[1] + sh[1]) / 2 - 0.17 + arch * 0.75],
    spikes = puff > 0.3;
  const A = [
      tl[3],
      [tl[2][0], tl[2][1] + fat[2]],
      [tl[1][0], tl[1][1] + fat[1]],
      [tl[0][0], tl[0][1] + fat[0]],
      [tb[0] + 0.02, tb[1] + 0.1],
      [hip[0] + 0.03, hip[1] + mix(0.21, 0.3, s)],
      back,
      [sh[0] - 0.08, sh[1] + mix(0.19, 0.12, s)],
      H(-0.17, -0.03),
      H(-0.165, 0.08),
    ],
    B = [H(-0.165, 0.08), H(-0.16, 0.19), H(-0.135, 0.285)],
    C = [H(-0.135, 0.285), H(-0.075, 0.225), H(-0.03, 0.16)],
    D = [H(-0.03, 0.16), H(0.05, 0.165)],
    E = [H(0.05, 0.165), H(0.085, 0.225), H(0.13, 0.28)],
    G = [
      H(0.13, 0.28),
      H(0.155, 0.18),
      H(0.165, 0.08),
      H(0.195, 0.01),
      H(0.222, -0.045),
      H(0.2, -0.095),
      H(0.14, -0.13),
      H(0.02, -0.145),
      [mix(sh[0] + 0.17, sh[0] + 0.13, s), mix(sh[1] + 0.02, sh[1] + 0.02, s)],
      [sh[0] + mix(0.15, 0.15, s), sh[1] - 0.15],
      [el[0] + 0.075, el[1]],
      [mix(el[0], F1[0], 0.7) + 0.05, mix(el[1], F1[1], 0.7)],
      [F1[0] + 0.07, F1[1] + 0.085],
      [F1[0] + 0.135, F1[1] + 0.035],
      [F1[0] + 0.1, F1[1] - 0.005],
      [F1[0] - 0.02, F1[1]],
      [F1[0] - 0.035, F1[1] + 0.1],
      [el[0] - 0.05, el[1] + 0.02],
      [sh[0] - 0.12, sh[1] - 0.2],
      bel,
      [hip[0] + mix(0.2, 0.3, s), hip[1] - mix(0.1, -0.06, s)],
      [kn[0] + 0.07, kn[1] + 0.02],
      [mix(kn[0], B1[0], 0.6) + 0.055, mix(kn[1], B1[1], 0.6)],
      [B1[0] + 0.08, B1[1] + 0.08],
      [B1[0] + 0.16, B1[1] + 0.035],
      [B1[0] + 0.12, B1[1] - 0.005],
      [B1[0] - 0.03, B1[1]],
      [B1[0] - 0.035, B1[1] + 0.1],
      [mix(kn[0], B1[0], 0.5) - 0.06, mix(kn[1], B1[1], 0.5) + 0.03],
      [hip[0] - mix(0.13, 0.27, s), hip[1] - mix(0.14, 0.16, s)],
      [tb[0], tb[1] - 0.03],
      [tl[0][0], tl[0][1] - fat[0]],
      [tl[1][0], tl[1][1] - fat[1]],
      [tl[2][0], tl[2][1] - fat[2]],
      [tl[3][0] + 0.02, tl[3][1] - 0.015],
    ];
  let P = [
    ...curve(A, 0.03),
    ...curve(B, 0.03),
    ...curve(C, 0.03),
    ...curve(D, 0.03),
    ...curve(E, 0.03),
    ...curve(G, 0.03),
  ];
  if (spikes) {
    const n = Math.floor(P.length * 0.3);
    P = P.map((q, i) => (i > 8 && i < n ? [q[0] - (i % 2 ? 0.05 : 0), q[1] + (i % 2 ? 0.1 * puff : 0)] : q));
  }
  const far = [
    [F2, [sh[0] + 0.02, sh[1] - 0.14], 0.3, 0.36, -1],
    [B2, [hip[0] + 0.06, hip[1] - 0.08], 0.32, 0.4, 1],
  ].map(([f, o, l1, l2, d]) => {
    const k = bend(o, f, l1, l2, d);
    return curve(
      [
        [o[0] + 0.07, o[1]],
        [k[0] + 0.06, k[1]],
        [f[0] + 0.055, f[1] + 0.09],
        [f[0] + 0.12, f[1] + 0.035],
        [f[0] + 0.08, f[1]],
        [f[0] - 0.03, f[1]],
        [f[0] - 0.035, f[1] + 0.1],
        [k[0] - 0.05, k[1] + 0.02],
        [o[0] - 0.1, o[1] - 0.02],
      ],
      0.03,
    );
  });
  return {
    p: even(P, N),
    far,
    eyes:
      s > 0.5 && Math.sin(t * 0.7) > 0.93
        ? [
            [H(0.0, 0.02), H(0.04, 0.0), H(0.075, 0.02)],
            [H(0.125, 0.015), H(0.155, -0.005), H(0.18, 0.015)],
          ]
        : null,
    dots: [
      [...H(0.03, 0.03), 0.034, 0.052, ha],
      [...H(0.137, 0.026), 0.027, 0.05, ha],
    ],
    w: whisk(H(0.17, -0.055), 0.12, 0.24, ha),
    nose: [H(0.18, -0.028), H(0.208, -0.048), H(0.218, -0.026)],
    mouth: [H(0.205, -0.05), H(0.175, -0.08), H(0.13, -0.068)],
  };
}
const whisk = (o, a, l, r = 0) =>
  [-0.35, 0, 0.3].map((k) => {
    const [x, y] = rot(l * 1.1, k * l * 0.8, r);
    return [o, [o[0] + x * 0.6, o[1] + y * 0.6 + 0.015], [o[0] + x, o[1] + y]];
  });
function even(p, n) {
  const L = [0];
  for (let i = 1; i < p.length; i++)
    L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const o = [];
  let j = 1;
  for (let i = 0; i <= n; i++) {
    const d = (L.at(-1) * i) / n;
    while (j < p.length - 1 && L[j] < d) j++;
    const f = clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1));
    o.push([mix(p[j - 1][0], p[j][0], f), mix(p[j - 1][1], p[j][1], f)]);
  }
  return o;
}

export class Chase {
  constructor(press, things, town, { tall = false, still = false } = {}) {
    Object.assign(this, { press, things, town, tall });
    this.r = rng(77);
    this.cat = things.add(0, 0, 0, { kind: 'cat', soft: 1.15, cap: 3 });
    this.bomb = things.add(0, 0, 0, { kind: 'bomb', soft: 1.05, cap: tall ? 1.7 : 2.4 });
    this.k = tall ? 1.35 : 1.9;
    this.R = tall ? 0.62 : 0.86;
    this.t = 0;
    this.hops = [];
    this.gap = 0.62;
    this.back = 0;
    this.spots = [];
    this.splats = [];
    this.beat = -1;
    this.face = 1;
    this.mode = 'loop';
    this.bits = [];
    this.C = { x: 0, y: 0, z: 0 };
    this.B = { x: 0, y: 0, z: 0 };
    this.pen = new Pen(3);
    this.set = press.load(this.pen);
    this.set.live = 1;
    this.redraw = true;
    this.stop = 0;
    this.calm = 0;
  }
  ground(x) {
    let y = -0.6,
      z = -1.2;
    for (const [a, b, h, d] of this.town.plats)
      if (x >= a - 0.05 && x <= b + 0.05 && h > y) {
        y = h;
        z = d;
      }
    return [x, y, z];
  }
  // a loop to run at each stop
  route(i) {
    const L = this.town.letters,
      T = this.tall,
      f = (l, k) => [l.x0 + l.w * k, l.y0 + l.h, -0.35];
    if (i === 0 && L.length < 7) {
      const w = L.length ? L.at(-1).x0 + L.at(-1).w + 2.6 : 15,
        n = L.length ? 3 : 6,
        g = this.town.plats.find((p) => p[0] <= 0 && p[1] >= 0)[2],
        run = Array.from({ length: n }, (_, k) => [w - (2 * w * (k + 1)) / (n + 1), g, 1.4]);
      return [
        [-w, g, 1.4, 'rest', 1.6],
        ...L.map((l) => f(l, 0.5)),
        ...(L.length ? [] : run.map((q) => [-q[0], q[1], q[2]])),
        [w, g, 1.4, 'rest', 2.6],
        ...run,
      ];
    }
    if (i === 0) {
      const a = L.slice(0, 6),
        b = L.slice(6),
        g = this.town.plats.find((p) => p[0] <= 0 && p[1] >= 0)[2],
        e = T ? 3.4 : 11.4;
      return [
        [-e * 1.02, g, 1.4, 'rest', 1.2],
        [-e * 0.72, g, 1.4],
        [-e * 0.3, g, 1.4],
        [e * 0.2, g, 1.4],
        [e * 0.7, g, 1.4],
        [e * 1.02, g, 1.4, 'rest', 0.7],
        f(b[3], 0.75),
        f(b[2], 0.3),
        f(b[1], 0.5),
        f(b[0], 0.4),
        f(a[0], 0.4),
        f(a[1], 0.4),
        f(a[2], 0.5),
        f(a[3], 0.2),
        f(a[3], 0.85),
        f(a[4], 0.5),
        [...f(a[5], 0.28), 'rest', 5.6],
        f(b[3], 0.6),
        [e * 0.8, g, 1.4],
        [e * 0.1, g, 1.4],
        [-e * 0.5, g, 1.4],
      ];
    }
    const m = [0, 62, 128, 196, 262][i];
    if (i === 1) {
      const w = T ? [-4.6, 0, 4.6] : [-12, -6, 0.2, 6.3, 12];
      return [
        ...w.map((x, k) => [m + x, 2.8, 0.7, ...(k === w.length - 1 ? ['rest', 3.6] : [])]),
        ...w
          .slice(0, -1)
          .reverse()
          .map((x, k) => [m + x + 0.8, 2.8, 0.7, ...(k === w.length - 2 ? ['rest', 4.4] : [])]),
      ];
    }
    if (i === 2) {
      const M = this.town.mark;
      return [[M.x - M.R * 0.115, M.y - M.R * 0.15 - this.R, 0.5, 'mark', 1e9]];
    }
    if (i === 3) {
      const l = this.town.lines[0],
        q = T ? [-4, -2, 0, 2, 4] : [-10.5, -7, -3.2, 0.8, 4.6, 8.4];
      return [
        ...q.map((x, k) => [
          m + x,
          lineAt(l, m + x) + 0.02,
          1.05,
          ...(k === q.length - 1 ? ['rest', 3.4] : []),
        ]),
        ...q
          .slice(0, -1)
          .reverse()
          .map((x, k) => [
            m + x + 1,
            lineAt(l, m + x + 1) + 0.02,
            1.05,
            ...(k === q.length - 2 ? ['rest', 4.2] : []),
          ]),
      ];
    }
    return [[m + (T ? 1.0 : -3.0), this.town.end + 0.44, 0.1, 'sleep', 1e9]];
  }
  start(stop) {
    this.stop = stop;
    this.loop = this.route(stop);
    this.at = 0;
    const a = this.loop[0];
    this.hops = [{ a, b: a, t0: this.t - 9, d: 9 + 0.01, rest: 1 }];
  }
  // where the next bounce goes: round the loop, or after the camera
  next(from, eye) {
    const near = Math.round(eye.u),
      here = Math.abs(eye.u - near) < 0.16;
    if (here) {
      if (this.stop !== near || this.mode !== 'loop') {
        this.stop = near;
        this.loop = this.route(near);
        this.mode = 'loop';
        let b = 0,
          d = 1e9;
        this.loop.forEach((q, i) => {
          const e = Math.hypot(q[0] - from[0], q[1] - from[1]);
          if (e < d) {
            d = e;
            b = i;
          }
        });
        this.at = b;
      } else this.at = (this.at + 1) % this.loop.length;
      const q = this.loop[this.at],
        D = Math.hypot(q[0] - from[0], q[1] - from[1]);
      if (D < 0.05) return { b: q, d: q[3] ? q[4] : 0.5, rest: 1 };
      if (q[3]) this.after = { b: q, d: q[4], rest: 1 };
      return { b: q, d: clamp(0.26 + D * 0.042, 0.3, 0.95) };
    }
    this.mode = 'run';
    return { b: from, d: 0.34, run: 1 };
  } // between stops they keep up with the camera, roof after roof
  roof(x) {
    let y = 0,
      z = -1.3,
      d = 1e9;
    for (const [a, b, h, q] of this.town.plats) {
      const e = Math.max(a - x, x - b, 0);
      if (e < d - 1e-6 || (e === 0 && d === 0 && h > y)) {
        d = e;
        y = h;
        z = q;
      }
    }
    return [x, y, z];
  }
  spotOf(who, eye) {
    const L = this.tall ? 1.7 : 3.6,
      w = who === 'cat' ? 1 - this.back : this.back;
    const q = this.roof(eye.x + eye.dir * (L - w * (this.tall ? 3.5 : 6.6)));
    return q[1] > eye.y + (this.tall ? 8 : 6) ? [q[0], 2.8, 0.1] : q;
  } // a wall too tall to see over: along the awnings instead
  where(t, who, eye) {
    const H = this.hops;
    let h = H[0];
    for (let i = H.length - 1; i >= 0; i--)
      if (H[i].t0 <= t) {
        h = H[i];
        break;
      }
    const k = clamp((t - h.t0) / h.d);
    if (h.run) {
      const q = this.spotOf(who, eye),
        x = who === 'cat' ? q[0] : eye.x + mix(h.oa, q[0] - eye.x, smooth(0, 1, k)),
        g = who === 'cat' ? q[1] : mix(h.a[1], q[1], k);
      return {
        x,
        y: g + (who === 'cat' ? 1.3 : 2.3) * (this.tall ? 0.8 : 1) * 4 * k * (1 - k),
        z: q[2] + 0.6,
        air: who === 'cat' && k > 0.3 && k < 0.8 ? 1 : 0,
        rest: 0,
        v: 22,
        h,
        k,
        dir: eye.dir,
      };
    }
    const { a, b } = h,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      D = Math.hypot(dx, dy);
    if (h.rest || D < 0.02) return { x: b[0], y: b[1], z: b[2], air: 0, rest: 1, v: 0, h, k, dir: 0 };
    const flat = Math.abs(dy) < 0.5 && D < (this.tall ? 3 : 7.4) && !h.leap;
    if (who === 'cat' && flat)
      return {
        x: mix(a[0], b[0], k),
        y: mix(a[1], b[1], k),
        z: mix(a[2], b[2], k),
        air: 0,
        rest: 0,
        v: D / h.d,
        h,
        k,
        dir: Math.sign(dx),
      };
    const top = (who === 'cat' ? 0.5 : 0.75) + Math.min(3.2, D * 0.16) + Math.max(0, dy) * 0.25,
      e = who === 'cat' ? smooth(0, 1, k) * 0.3 + k * 0.7 : k;
    return {
      x: mix(a[0], b[0], e),
      y: mix(a[1], b[1], e) + top * 4 * e * (1 - e),
      z:
        mix(a[2], b[2], k) + (Math.abs(dy) > 2 ? 2.2 : a[2] > 0.9 || a[2] < 0 ? 0.5 : 0.05) * 4 * k * (1 - k),
      air: who === 'cat' && k > 0.12 && k < 0.9 ? 1 : 0,
      rest: 0,
      v: D / h.d,
      h,
      k,
      dir: Math.sign(dx),
    };
  }
  update(dt, eye, on) {
    this.t += dt;
    const T = this.t,
      H = this.hops;
    while (H.at(-1).t0 + H.at(-1).d < T + 0.02) {
      const l = H.at(-1);
      let n;
      if (l.run) l.b = this.spotOf('bomb', eye);
      if (this.after) {
        n = this.after;
        this.after = null;
      } else n = this.next(l.b, eye);
      H.push({
        a: l.b,
        b: n.b,
        t0: l.t0 + l.d,
        d: n.d,
        rest: n.rest,
        run: n.run,
        oa: l.b[0] - eye.x,
        kind: n.run ? '' : n.b[3],
      });
      if (H.length > 24) H.shift();
    }
    // a rest ends early when the page moves on
    if (this.mode === 'loop' && !this.busy && Math.abs(eye.u - this.stop) > 0.16) {
      const q = this.where(T, 'bomb', eye),
        at = [q.x, q.y, q.z];
      this.mode = 'run';
      this.after = null;
      H.push({ a: at, b: at, t0: T, d: 0.34, run: 1, oa: at[0] - eye.x });
    }
    const along = this.mode === 'run' ? eye.x - (this.ex ?? eye.x) : 0;
    this.ex = eye.x;
    this.gap += ((this.mode === 'run' ? 0.2 : 0.62) - this.gap) * Math.min(1, dt * 5);
    this.C.x += along;
    this.cat.px += along;
    this.bomb.px += along;
    this.back += ((eye.dir < 0 && this.mode === 'run' ? 1 : 0) - this.back) * Math.min(1, dt * 3);
    const b = this.where(T - this.back * this.gap, 'bomb', eye),
      k = this.where(T - (1 - this.back) * this.gap, 'cat', eye);
    this.b = b;
    this.c = k;
    if (b.h !== this.hit && b.k > 0) {
      if (this.hit && !this.hit.rest)
        on.land(
          this.hit.b,
          Math.hypot(this.hit.b[0] - this.hit.a[0], this.hit.b[1] - this.hit.a[1]) / this.hit.d,
        );
      this.hit = b.h;
    }
    if (k.h !== this.hit2) {
      if (this.hit2 && !this.hit2.rest) on.paw(this.hit2.b);
      this.hit2 = k.h;
    }
    const B = this.bomb,
      C = this.cat,
      off = this.pose;
    let cx = k.x,
      cy = k.y,
      cz = k.z;
    if (k.dir) this.face = k.dir;
    else if (b.x !== k.x) this.face = Math.sign(b.x - k.x) || 1;
    // when both rest they sit a little way apart
    if (k.rest) {
      const side = this.stop === 4 ? 1 : this.stop === 2 ? -1 : -this.face0 || -1,
        w = this.stop === 4 ? 0.12 : this.stop === 2 ? 0 : 1;
      if (this.stop === 4) cz += 0.55;
      cx += side * w * (this.tall ? 1.3 : 2.1);
      this.face = -side;
      if (this.stop === 2) {
        cx = this.town.mark.x + (this.tall ? -4.6 : 1.4);
        cy = this.town.deck + (this.tall && this.town.tiles[1]?.k ? this.town.tiles[1].h : 0);
        cz = 0.1;
        this.face = this.tall ? 1 : 1;
      }
    } else this.face0 = this.face;
    this.sx = this.sx ?? cx;
    const l = Math.min(1, dt * (k.rest ? 7 : k.h.run ? 11 : 22));
    this.C.x += (cx - this.C.x) * l;
    this.C.y += (cy - this.C.y) * l;
    this.C.z += (cz - this.C.z) * l;
    const moving = Math.abs(cx - this.C.x) > 0.25 || !k.rest;
    this.sit = clamp((this.sit ?? 1) + (moving ? -dt * 7 : dt * 5));
    if (off) off(this, dt);
    C.dx = this.C.x;
    C.dy = this.C.y;
    C.dz = this.C.z;
    B.dx = b.x;
    B.dz = b.z;
    const R = this.R;
    if (b.rest) this.squash = (this.squash || 0) * Math.exp(-dt * 7);
    else this.squash = b.k < 0.14 ? (1 - b.k / 0.14) * 0.34 : -clamp(b.v / 60, 0, 0.22);
    B.dy = b.y + R;
    {
      const M = this.town.mark,
        m =
          b.h?.kind === 'mark' || (!b.h?.run && b.h?.b?.[3] === 'mark')
            ? b.rest
              ? 1
              : smooth(0.3, 1, b.k)
            : 0;
      this.grow = (this.grow || 0) + (m - (this.grow || 0)) * Math.min(1, dt * 12);
      if (this.grow < 0.001) this.grow = 0;
      if (this.grow > 0.999) this.grow = 1;
      B.k = 1 + ((M.R * 0.635) / R - 1) * this.grow;
    }
    this.roll = (this.roll || 0) - (b.rest ? 0 : b.dir * dt * Math.min(9, (b.v / R) * 0.7));
    if (b.rest) this.roll += -Math.atan2(Math.sin(this.roll), Math.cos(this.roll)) * Math.min(1, dt * 7);
    B.a = this.roll;
    const beat = Math.floor(T * 12),
      fresh = beat !== this.beat;
    if (fresh) {
      this.beat = beat;
      if (moving) {
        this.ph = (this.ph || 0) + 0.155 + Math.min(0.05, k.v * 0.002);
        C.shake = Math.max(C.shake, 0.7);
      }
    }
    this.moving = moving;
    this.air = k.air;
    const act = moving || this.sit < 1 || this.pose || this.bits.length || !b.rest || B.awake;
    if ((fresh && (act || beat % 3 === 0)) || this.redraw) {
      this.redraw = false;
      // A held print can take hundreds of simulation steps. Only its
      // last pose reaches paper, so pack and upload it at draw time.
      this.dirty = this.fresh = true;
    }
    return act;
  }
  draw() {
    this.dirty = false;
    const p = this.pen.reset(1 + (this.moving ? this.beat % 997 : 5));
    p.lead = -9;
    const { k, R } = this,
      C = this.cat,
      f = this.face,
      hid = this.gone || 0;
    if (hid < 1) {
      const L =
          this.morph ||
          catLine({
            s: this.sit > 0.55 ? 1 : 0,
            ph: this.ph || 0,
            air: this.air,
            sleep: this.stop === 4 && this.c?.rest && this.sit > 0.95 && this.mode === 'loop' ? 1 : 0,
            t: Math.floor(this.t * 4) / 4,
            look: this.look || 0,
            puff: this.puff || 0,
          }),
        K = (q) => q.map(([a, b]) => [a * k * f, b * k]);
      p.front(0);
      p.o = C.id;
      if (!L.word) {
        if (L.far)
          for (const q of L.far) {
            p.fill(K(q), [0, 0, 0, 0], { z: -0.1 });
            p.line(K(q), 0.055 * k, { z: -0.08, bow: 0.4, step: 0.12 });
          }
        p.lit = 1;
        p.fill(K(L.p.filter((_, i) => i % 2 === 0)), [0, 0, 0, 0], { z: 0, loose: 0.5 });
        p.lit = 0;
      }
      p.line(K(L.p), (L.word ? 0.13 : 0.078) * k, {
        z: 0.04,
        bow: 0.35,
        step: 0.09,
        press: (t) =>
          (L.word ? 1 : 0.62 + 0.5 * Math.pow(Math.sin(t * 23) * 0.5 + 0.5, 1.4)) *
          smooth(0, 0.05, t) *
          smooth(0, 0.03, 1 - t),
      });
      if (L.dots && !L.eyes)
        for (const [x, y, a, b, r] of L.dots)
          p.fill(
            K(
              ring(0, 0, a, b, 12).map((q) => {
                const m = rot(q[0], q[1], r);
                return [m[0] + x, m[1] + y];
              }),
            ),
            [0, 0, 0, 0],
            { black: 1, z: 0.06, only: 4 },
          );
      for (const q of [
        ...(L.eyes || []),
        ...(L.w || []),
        ...(L.nose ? [L.nose] : []),
        ...(L.mouth ? [L.mouth] : []),
        ...(L.more || []),
      ])
        p.line(K(q), (L.more?.includes(q) ? 0.05 : 0.026) * k, { smooth: true, z: 0.06, step: 0.05 });
    }
    if (!this.noBomb) {
      const B = this.bomb,
        s = this.squash || 0,
        sx = 1 + s,
        sy = 1 - s,
        Q = (q) =>
          q.map(([x, y]) => {
            let u = x * R,
              v = y * R;
            const [gx, gy] = rot(u, v, this.roll || 0);
            u = gx * sx;
            v = gy * sy;
            return rot(u, v, -(this.roll || 0));
          });
      p.front(0);
      p.o = B.id;
      if (this.block) {
        p.lit = 1;
        this.block.rubber(p, Q, R);
      } else {
        const wob = this.t * 9,
          body = ring(0, 0, 1, 1, 34).map(([x, y], i) => {
            const w = 1 + 0.02 * Math.sin(i * 1.3 + wob);
            return [x * w, y * w];
          });
        const all = [1, 1, 1, 1];
        p.lit = 1;
        p.fill(Q(body), all, { loose: 0.55, strings: 5 });
        const c = [
          [0.36, 0.8],
          [0.8, 0.52],
          [1.02, 0.86],
          [0.58, 1.14],
        ];
        p.fill(Q(c), all, { z: 0.01, loose: 0.6 });
        p.fill(
          Q([
            [0.72, 0.98],
            [0.82, 0.92],
            [0.98, 1.18],
            [1.22, 1.3],
            [1.2, 1.42],
            [0.9, 1.3],
          ]),
          all,
          { z: 0.01, loose: 0.8 },
        );
        p.fill(
          Q([
            [0.72, 0.57],
            [0.58, 0.35],
            [0.35, 0.36],
            [0.2, 0.13],
            [0.2, 0.13],
            [0.37, 0.31],
            [0.62, 0.26],
            [0.82, 0.48],
          ]),
          [0, 0, 0, 0],
          { z: 0.03, loose: 0.5 },
        );
        p.fill(
          Q([
            [-0.74, 0.26],
            [-0.62, 0.54],
            [-0.38, 0.72],
            [-0.28, 0.62],
            [-0.5, 0.46],
            [-0.6, 0.24],
          ]),
          [0.15, 0.15, 0.35, 0],
          { z: 0.03, loose: 0.5 },
        );
        const e = this.beat % 2 ? 0 : 0.5;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3 + e * 0.5,
            l = this.fizz ? 0.52 + 0.12 * (this.beat % 3) : 0.42,
            n = [Math.cos(a), Math.sin(a)],
            m = [-n[1] * 0.1, n[0] * 0.1],
            o = [1.3, 1.42];
          p.fill(
            Q([
              [o[0] + n[0] * l + m[0], o[1] + n[1] * l + m[1]],
              [o[0] - n[0] * l + m[0], o[1] - n[1] * l + m[1]],
              [o[0] - n[0] * l - m[0], o[1] - n[1] * l - m[1]],
              [o[0] + n[0] * l - m[0], o[1] + n[1] * l - m[1]],
            ]),
            [1, 0.35, 0, 0],
            { z: 0.04, loose: 0.9 },
          );
        }
      }
    }
    // what it leaves behind: spots of each colour that stay on the roofs
    p.o = 0;
    for (const q of this.spots) {
      p.on(q.o, q.A, q.B);
      p.fill(q.p, [1, 1, 1, 1], { only: q.c, z: 0.03 + q.c * 0.004 });
    }
    for (const q of this.bits) {
      p.front(q.z);
      p.fill(
        q.p.map(([a, b]) => {
          const m = rot(a, b, q.a);
          return [q.x + m[0] * q.s, q.y + m[1] * q.s];
        }),
        [1, 1, 1, 1],
        { only: q.c, z: q.c * 0.01 },
      );
    }
    if (this.extra) this.extra(p);
    this.press.load(p, this.set);
  }
  spot(x, y, z, n, size, flat = true) {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const c = Math.floor(r() * 3),
        s = size * (0.35 + 0.75 * r()),
        a = blot(0, 0, s, r, 6, 22);
      this.spots.push(
        flat
          ? {
              c,
              o: [x + (r() - 0.5) * size * 3.4, y, z + (r() - 0.5) * size * 1.6],
              A: [1, 0, 0],
              B: [0, 0, -1],
              p: a.map(([u, v]) => [u, v * 0.55]),
            }
          : {
              c,
              o: [x + (r() - 0.5) * size * 3, y + (r() - 0.5) * size * 3, z],
              A: [1, 0, 0],
              B: [0, 1, 0],
              p: a,
            },
      );
      if (flat && r() < 0.5) {
        const w = s * (0.1 + 0.1 * r()),
          l = s * (0.6 + 1.6 * r()),
          o = this.spots.at(-1).o;
        this.spots.push({
          c,
          o: [o[0], y, 0.04],
          A: [1, 0, 0],
          B: [0, 1, 0],
          p: [
            [-w, 0.02],
            [w, 0.02],
            [w * 0.7, -l],
            [0, -l - w * 1.5],
            [-w * 0.7, -l],
          ],
        });
      }
    }
    while (this.spots.length > 90) this.spots.shift();
  }
}

// one stroke for each capital: x, y, x, y… in hundredths, from the left and from the foot
const ONE = Object.fromEntries(
  Object.entries({
    A: '5 2 28 50 50 98 72 50 86 10 62 36 28 36 50 32 95 2',
    B: '12 2 14 50 12 96 55 96 76 76 50 54 18 52 60 50 84 26 58 3 14 4',
    C: '86 74 62 96 28 86 12 50 26 14 60 3 88 22',
    D: '14 4 12 50 14 96 56 92 86 52 58 6 12 4 92 6',
    E: '88 94 50 96 16 92 14 54 62 54 16 48 14 8 50 3 92 6',
    F: '14 2 16 50 60 54 18 54 14 94 50 96 90 92',
    G: '84 80 58 97 24 84 12 48 28 10 62 3 86 20 84 46 56 44 92 44',
    H: '12 96 12 50 12 2 14 52 50 54 86 52 88 97 87 50 88 2',
    I: '24 94 76 94 50 92 50 50 50 6 22 4 80 4',
    J: '40 94 90 94 68 90 68 40 58 6 30 4 12 26',
    K: '14 97 14 50 14 2 16 46 50 62 84 96 48 58 66 30 92 2',
    L: '16 97 14 50 14 6 50 4 92 8',
    M: '8 2 14 50 20 96 36 60 50 30 64 60 80 96 86 50 92 2',
    N: '12 2 12 50 14 96 38 62 62 34 86 4 87 50 88 97',
    O: '60 96 28 90 10 50 28 8 58 3 86 34 84 74 58 97 40 95',
    P: '14 2 14 50 12 96 52 97 84 78 60 52 16 48',
    Q: '96 0 56 34 72 14 58 3 28 8 10 50 28 90 58 97 84 74 86 34 74 14',
    R: '14 2 14 50 12 96 54 97 82 76 56 52 22 50 54 46 92 2',
    S: '84 84 54 97 20 82 32 58 66 44 84 22 54 3 12 14',
    T: '5 92 50 96 95 90 60 90 50 60 48 30 52 2',
    U: '12 96 12 40 28 6 58 3 84 24 88 96 87 50 92 3',
    V: '6 96 28 46 50 3 70 46 94 97',
    W: '4 96 16 46 28 4 40 40 50 66 62 40 74 4 84 46 96 97',
    X: '10 96 50 50 90 4 52 48 10 4 48 52 90 97',
    Y: '8 96 30 70 50 50 70 72 92 97 52 50 50 26 50 2',
    Z: '10 92 50 95 90 92 50 48 12 6 50 4 92 8',
  }).map(([c, line]) => {
    const n = line.split(' ').map((v) => v / 100);
    return [c, n.filter((_, i) => i % 2 === 0).map((x, i) => [x, n[i * 2 + 1]])];
  }),
);
// the first word as one unbroken line, the way the cat was. Each letter is one stroke that never leaves the paper, in a square of 1 by 1
export function wordLine(town, at, k, face) {
  const T = town.tiles.filter((t) => !t.late);
  const q = [];
  T.forEach((t, i) => {
    const g = ONE[t.c] || ONE.O;
    for (const [x, y] of g)
      q.push([
        ((t.x0 + t.w * (0.14 + 0.72 * x) - at.x) / k) * face,
        (t.dy + t.y - t.h / 2 + t.h * (0.14 + 0.72 * y) - at.y) / k,
      ]);
  });
  if (!q.length) return null; // nothing to spell
  return even(curve(q, 0.04), N);
}
export const printLine = (cut) => even(cut.trace, N);
export { N as POINTS };
