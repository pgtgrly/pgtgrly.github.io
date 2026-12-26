/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The recorded run: one walk through every letter, past every sign. It is worked out once as a long row of places (where, how high,
   which way), so any point of the page is one look-up away and the walk is the same forwards and backwards. */
import { ONE, TWO, DROP } from './ground.js';
const STEP = 6,
  EYE = 50,
  { hypot, atan2, PI, max, min, floor } = Math;
// letter by letter, in each letter's own numbers. 'stop' stands still and looks at its sign
const WALK = [
  [
    0,
    0,
    [
      [96, 930],
      [100, 700],
      [84, 480],
      [82, 230],
      [130, 96],
      [330, 88],
      [500, 96],
      [545, 200],
      [600, 252],
    ],
  ],
  [
    684,
    0,
    [
      [30, 252],
      [92, 300],
      [130, 410],
      [280, 420],
      [360, 540],
      [440, 720],
      [530, 890],
      [600, 903],
    ],
  ],
  [
    1388,
    0,
    [
      [60, 895],
      'job',
      [206, 640],
      [262, 640],
      [300, 690],
      [440, 690],
      [540, 690],
      [640, 780],
      [700, 890],
      [745, 903],
    ],
  ],
  [
    2212,
    0,
    [
      [30, 903],
      [80, 880],
      [88, 780],
      [88, 420],
      'talks',
      [120, 214],
      [160, 200],
      [230, 240],
      [360, 440],
      [490, 640],
      [610, 830],
      [690, 902],
    ],
  ],
  [
    2996,
    0,
    [
      [40, 902],
      [110, 840],
      [200, 690],
      [380, 690],
      [540, 660],
      [570, 560],
      [590, 470],
      [610, 465],
    ],
  ],
  [
    3550,
    0,
    [
      [150, 465],
      [220, 520],
      [300, 660],
      [320, 780],
      [376, 900],
    ],
  ],
  [
    2258,
    1,
    [
      [372, -40],
      [372, 60],
      [280, 96],
      [130, 130],
      [90, 260],
      [40, 290],
    ],
  ],
  [
    1554,
    1,
    [[590, 290], [532, 370], [400, 418], [250, 418], [120, 400], 'writing', [88, 600], [96, 760], [30, 885]],
  ],
  [
    730,
    1,
    [
      [700, 885],
      [630, 780],
      [540, 690],
      [380, 712],
      [220, 690],
      [120, 760],
      [60, 770],
    ],
  ],
  [
    0,
    1,
    [
      [640, 770],
      [540, 860],
      [340, 872],
      [190, 860],
      'studio',
      [140, 640],
      [70, 500],
      [84, 330],
      [120, 160],
      [240, 90],
      [420, 88],
      [560, 88],
    ],
  ],
];
export function run({ map, signs }, fov = 0.5625) {
  // how far back to stand so that a sign fills its share of the picture
  const P = [],
    mark = {};
  for (const [ox, line, list] of WALK) {
    const s = line ? TWO : ONE,
      D = line ? DROP : 0;
    for (const p of list) {
      if (typeof p === 'string') {
        const g = signs[p];
        g.d = (g.w * fov) / g.fill;
        const at = g.S.P(g.a - g.d, g.c0 ?? 0);
        mark[p] = P.length;
        P.push([...at, p]);
      } else P.push([(ox + p[0]) * s, D + p[1] * s]);
    }
  }
  // a smooth line through all of them
  const X = [],
    Y = [],
    stops = {};
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[min(P.length - 1, i + 2)],
      n = max(8, Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / 1.5));
    if (b[2]) stops[b[2]] = X.length;
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t,
        f = (a, b, c, d) =>
          0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3),
        x = f(a[0], b[0], c[0], d[0]),
        y = f(a[1], b[1], c[1], d[1]),
        m = X.length;
      if (m) {
        const g = hypot(x - X[m - 1], y - Y[m - 1]);
        if (g < STEP) continue;
      }
      X.push(x);
      Y.push(y);
    }
  }
  const n = X.length,
    Z = new Float32Array(n),
    A = new Float32Array(n);
  let room = null;
  for (let i = 0; i < n; i++) {
    room = map.at(X[i], Y[i], room) || room;
    Z[i] = room.solid ? Z[i - 1] : room.f;
  }
  const soft = (a, r) => {
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0,
        w = 0;
      for (let j = max(0, i - r * 2); j <= min(n - 1, i + r * 2); j++) {
        const g = Math.exp(-1.4 * ((j - i) / r) ** 2);
        s += a[j] * g;
        w += g;
      }
      o[i] = s / w;
    }
    return o;
  };
  // look a little way ahead, and at a sign when standing in front of it
  let turn = 0;
  for (let i = 0; i < n; i++) {
    const j = min(n - 1, i + 16),
      k = max(0, i - 3);
    let a = atan2(Y[j] - Y[k], X[j] - X[k]);
    if (i) {
      while (a - turn > PI) a -= PI * 2;
      while (a - turn < -PI) a += PI * 2;
    }
    A[i] = turn = a;
  }
  const near = new Float32Array(n);
  for (const [k, i0] of Object.entries(stops)) {
    const g = signs[k];
    for (let i = max(0, i0 - 60); i < min(n, i0 + 60); i++) {
      const q = Math.abs(i - i0),
        w = q < 14 ? 1 : max(0, 1 - (q - 14) / 34) ** 2 * (3 - 2 * max(0, 1 - (q - 14) / 34));
      let a = g.S.a;
      while (a - A[i] > PI) a -= PI * 2;
      while (a - A[i] < -PI) a += PI * 2;
      A[i] += (a - A[i]) * w;
      near[i] = max(near[i], w);
    }
  }
  const A2 = soft(A, 5),
    Z2 = soft(Z, 7);
  for (const [k, i0] of Object.entries(stops)) {
    let a = signs[k].S.a;
    while (a - A2[i0] > PI) a -= PI * 2;
    while (a - A2[i0] < -PI) a += PI * 2;
    for (let i = i0 - 30; i <= i0 + 30; i++) A2[i] += (a - A2[i]) * max(0, 1 - Math.abs(i - i0) / 30);
    const g = signs[k],
      O = g.S.P(0, 0),
      N = g.S.P(0, 1),
      x = X[i0] - O[0],
      y = Y[i0] - O[1];
    g.eye = Z2[i0] + EYE;
    g.d = g.a - x * g.S.u[0] - y * g.S.u[1];
    g.c0 = x * (N[0] - O[0]) + y * (N[1] - O[1]);
  }
  const at = (s) => {
    const i = max(0, min(n - 1.001, s / STEP)),
      k = floor(i),
      t = i - k,
      m = (a) => a[k] + (a[k + 1] - a[k]) * t;
    return { x: m(X), y: m(Y), z: m(Z2) + EYE, a: m(A2), near: m(near) };
  };
  return {
    at,
    length: (n - 1) * STEP,
    stops: Object.fromEntries(Object.entries(stops).map(([k, i]) => [k, i * STEP])),
    nearest(x, y) {
      let b = 0,
        d = 1e9;
      for (let i = 0; i < n; i++) {
        const q = hypot(X[i] - x, Y[i] - y);
        if (q < d) {
          d = q;
          b = i;
        }
      }
      return b * STEP;
    },
  };
}
