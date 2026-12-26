/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A letter as a soft body: points joined by springs, some of which are muscles. Heights are in metres, a letter is one metre tall.
import { GLYPH } from '../kit/strokes.js';
import { CREW } from './crew.js';
export const R = 0.115,
  STEP = 1 / 240,
  G = 9.8;
const PULL = 3400,
  DRAG = 9,
  { hypot, sin, max, min } = Math;
const thin = (P, gap) => {
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const at = (d) => {
    let j = 1;
    while (j < P.length - 1 && L[j] < d) j++;
    const f = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * f, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * f];
  }; // keep the corners, then share out what lies between them
  const cut = [0];
  for (let i = 1; i < P.length - 1; i++) {
    const a = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]],
      b = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]];
    if ((a[0] * b[0] + a[1] * b[1]) / (hypot(...a) * hypot(...b) || 1) < 0.8) cut.push(L[i]);
  }
  cut.push(L.at(-1));
  const out = [at(0)];
  for (let k = 1; k < cut.length; k++) {
    const n = max(1, Math.round((cut[k] - cut[k - 1]) / gap));
    for (let i = 1; i <= n; i++) out.push(at(cut[k - 1] + ((cut[k] - cut[k - 1]) * i) / n));
  }
  return out;
};
// the round one with a neck, for the bomb
const ROUND = [
  Array.from({ length: 13 }, (_, i) => [
    0.5 + 0.5 * sin((i / 12) * 6.2832),
    0.55 - 0.55 * Math.cos((i / 12) * 6.2832),
  ]),
  [
    [0.72, 1.03],
    [0.86, 1.26],
  ],
];
// letters that stand on one point get a foot, or they could never learn
const bowl = [
    [0, 1],
    [0.28, 1],
    [0.47, 0.93],
    [0.56, 0.72],
    [0.47, 0.51],
    [0.28, 0.44],
    [0, 0.44],
  ],
  OWN = {
    '*': ROUND,
    ...CREW,
    V: [
      [
        [0, 1],
        [0.235, 0],
        [0.505, 0],
        [0.74, 1],
      ],
    ],
    P: [
      [
        [0, 0],
        [0, 1],
      ],
      bowl,
      [
        [-0.14, 0],
        [0, 0],
        [0.27, 0],
      ],
    ],
    T: [
      [
        [0, 1],
        [0.66, 1],
      ],
      [
        [0.33, 1],
        [0.33, 0],
      ],
      [
        [0.16, 0],
        [0.33, 0],
        [0.5, 0],
      ],
    ],
  };
export function plan(letter, tall = 1) {
  const st = (OWN[letter] || GLYPH[letter][1]).map((s) => s.map(([a, b]) => [a, b * tall])),
    x = [],
    y = [],
    join = [],
    paths = [],
    find = (a, b) => {
      for (let i = 0; i < x.length; i++) if (hypot(x[i] - a, y[i] - b) < 0.1) return i;
      x.push(a);
      y.push(b);
      return x.length - 1;
    };
  const seen = new Set(),
    key = (a, b) => (a < b ? a + ',' + b : b + ',' + a),
    springs = [];
  const add = (a, b, k, bone) => {
    if (a === b || seen.has(key(a, b))) return;
    seen.add(key(a, b));
    springs.push({ a, b, l: hypot(x[a] - x[b], y[a] - y[b]), k, bone });
    if (bone) join.push([a, b]);
  };
  for (const s of st) {
    const P = thin(s, 0.27);
    let was = -1;
    const way = [];
    for (const [px, py] of P) {
      const i = find(px, py * (1 - R / tall));
      if (was >= 0) add(was, i, 1, true);
      if (i !== was) way.push(i);
      was = i;
    }
    paths.push(way);
  }
  // an end that lands on the middle of another stroke is tied to it
  const n = x.length;
  const all = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = hypot(x[i] - x[j], y[i] - y[j]);
      if (!seen.has(key(i, j)) && d < (letter === '*' ? 0.98 : 0.74 * (1 + (tall - 1) * 0.5)))
        all.push([d, i, j]);
    }
  all.sort((p, q) => p[0] - q[0]);
  const deg = new Array(n).fill(0);
  for (const [d, i, j] of all)
    if (d < 0.3 || deg[i] < 5 || deg[j] < 5) {
      add(i, j, d < 0.3 ? 0.8 : 0.42, false);
      deg[i]++;
      deg[j]++;
    }
  // where a stroke turns a corner the skin turns with it; everywhere else it runs on smoothly
  const runs = [];
  for (const w of paths) {
    let run = [w[0]];
    for (let i = 1; i < w.length; i++) {
      run.push(w[i]);
      if (i < w.length - 1) {
        const a = [x[w[i]] - x[w[i - 1]], y[w[i]] - y[w[i - 1]]],
          b = [x[w[i + 1]] - x[w[i]], y[w[i + 1]] - y[w[i]]];
        if ((a[0] * b[0] + a[1] * b[1]) / (hypot(...a) * hypot(...b)) < 0.45) {
          runs.push(run);
          run = [w[i]];
        }
      }
    }
    runs.push(run);
  }
  const w = max(...x) - min(...x),
    cx = (max(...x) + min(...x)) / 2,
    muscles = springs.map((s, i) => (s.bone ? -1 : i)).filter((i) => i >= 0),
    near = (a, b) => {
      for (let k = 1; k < 8; k++) {
        const X = x[a] + ((x[b] - x[a]) * k) / 8,
          Y = y[a] + ((y[b] - y[a]) * k) / 8;
        if (
          !join.some(([i, j]) => {
            const dx = x[j] - x[i],
              dy = y[j] - y[i],
              h = max(0, min(1, ((X - x[i]) * dx + (Y - y[i]) * dy) / (dx * dx + dy * dy)));
            return hypot(X - x[i] - dx * h, Y - y[i] - dy * h) < R * 0.95;
          })
        )
          return false;
      }
      return true;
    },
    show = muscles.filter((i) => near(springs[i].a, springs[i].b));
  return {
    letter,
    n,
    x: x.map((v) => v - cx),
    y: y.map((v) => v + R),
    w,
    springs,
    join,
    runs,
    muscles,
    show,
    tall,
    genes: muscles.length * 4 + 1,
  };
}
export class Body {
  constructor(p, genes) {
    this.p = p;
    const n = p.n;
    this.x = new Float64Array(n);
    this.y = new Float64Array(n);
    this.u = new Float64Array(n);
    this.v = new Float64Array(n);
    this.g = genes;
    this.load = new Float32Array(n);
    this.pull = new Float32Array(p.springs.length);
    this.stand(0);
  }
  stand(at) {
    const p = this.p;
    for (let i = 0; i < p.n; i++) {
      this.x[i] = p.x[i] + at;
      this.y[i] = p.y[i];
      this.u[i] = this.v[i] = 0;
    }
    this.t = 0;
    this.lean = this.turn = 0;
    this.start = at;
  }
  get mid() {
    let s = 0;
    for (const v of this.x) s += v;
    return s / this.p.n;
  }
  get high() {
    let s = 0;
    for (const v of this.y) s += v;
    return s / this.p.n;
  }
  tilt() {
    const p = this.p,
      n = p.n,
      mx = this.mid,
      my = this.high;
    let a = 0,
      b = 0,
      hy = 0;
    for (let i = 0; i < n; i++) hy += p.y[i];
    hy /= n;
    for (let i = 0; i < n; i++) {
      const X = p.x[i],
        Y = p.y[i] - hy,
        x = this.x[i] - mx,
        y = this.y[i] - my;
      a += X * x + Y * y;
      b += X * y - Y * x;
    }
    return Math.atan2(b, a);
  }
  // one 240th of a second. go: how hard the muscles work, 0 to 1
  step({ go = 1, grip = 1, g = G, ground = null, rate = 1 } = {}) {
    const p = this.p,
      S = p.springs,
      M = p.muscles,
      { x, y, u, v, pull } = this,
      n = p.n,
      h = STEP,
      genes = this.g;
    this.t += h * rate;
    const lean = this.tilt();
    this.turn += ((lean - this.lean) / h - this.turn) * 0.15;
    this.lean = lean;
    if (genes && go > 0) {
      const w = 6.2832 * genes[0] * this.t;
      for (let m = 0; m < M.length; m++) {
        const o = 1 + m * 4;
        let c = genes[o] * sin(w + genes[o + 1]) + genes[o + 2] * lean + genes[o + 3] * this.turn * 0.12;
        c = c > 0.34 ? 0.34 : c < -0.34 ? -0.34 : c;
        pull[M[m]] = c * go;
      }
    } else for (let i = 0; i < pull.length; i++) pull[i] *= 0.98;
    for (let i = 0; i < n; i++) v[i] -= g * h;
    for (let i = 0; i < S.length; i++) {
      const s = S[i],
        a = s.a,
        b = s.b,
        dx = x[b] - x[a],
        dy = y[b] - y[a],
        d = hypot(dx, dy) || 1e-6,
        ex = dx / d,
        ey = dy / d,
        rel = (u[b] - u[a]) * ex + (v[b] - v[a]) * ey;
      let f = ((d - s.l * (1 + pull[i])) * PULL * s.k + rel * DRAG) * h * 0.5;
      const q = 14 * h * 60;
      f = f > q ? q : f < -q ? -q : f;
      u[a] += ex * f;
      v[a] += ey * f;
      u[b] -= ex * f;
      v[b] -= ey * f;
    }
    for (let i = 0; i < n; i++) {
      const top = ground ? ground(x[i]) : 0,
        deep = top + R - y[i];
      if (deep > 0) {
        let N = deep * 5200 - v[i] * 34;
        N = N > 0 ? N * h : 0;
        v[i] += N;
        const slip = u[i],
          F = 0.95 * grip * N;
        u[i] = slip > F ? slip - F : slip < -F ? slip + F : 0;
        this.load[i] = min(1, this.load[i] + N * 2);
      } else this.load[i] *= 0.97;
      const s = 1 - 0.1 * h;
      u[i] *= s;
      v[i] *= s;
      x[i] += u[i] * h;
      y[i] += v[i] * h;
    }
  }
}
