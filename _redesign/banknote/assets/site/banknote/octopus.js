/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The octopus, whose arms are worked out again for every picture, and a scarab in the ink that changes colour.
import { TAU, clamp, mix, smooth } from './gl.js';
import { pile, skin, smoothPts, cat, egg, rope, len, sub, cross, unit } from './forms.js';

export class Octopus {
  constructor(plan) {
    this.plan = plan;
    this.R = 72;
    this.S = 14;
    this.cups = 30;
    const o = pile(),
      n = this.R + 1,
      s = this.S + 1;
    plan.arms.forEach((_, a) => {
      for (let i = 0; i < this.R; i++)
        for (let j = 0; j < this.S; j++) {
          const p = a * n * s + i * s + j;
          o.i.push(p, p + 1, p + s, p + 1, p + s + 1, p + s);
        }
    });
    this.v = new Float32Array(plan.arms.length * n * s * 12);
    this.i = o.i;
    const C = (this.C = 9),
      L = (this.L = 4),
      per = C * L;
    this.nc = plan.arms.length * this.cups * 2;
    this.cv = new Float32Array(this.nc * per * 12);
    this.ci = [];
    for (let q = 0; q < this.nc; q++)
      for (let l = 0; l < L - 1; l++)
        for (let c = 0; c < C - 1; c++) {
          const p = q * per + l * C + c;
          this.ci.push(p, p + 1, p + C, p + 1, p + C + 1, p + C);
        }
    this.tips = [];
    this.step(0);
    this.body = this.head(plan);
  }
  step(t, wild = 0) {
    const { R, S, v, plan, cv, C, L, cups } = this,
      k = plan.k;
    let o = 0,
      q = 0;
    plan.arms.forEach((arm, a) => {
      const pts = [],
        ph = a * 1.9;
      for (let i = 0; i <= R; i++) {
        const u = i / R,
          p = cat(arm, u * (arm.length - 1)),
          w = u * u * (7 + wild * 26) * k,
          w2 = u * (4 + wild * 9) * k;
        pts.push([
          p[0] + Math.sin(t * 0.8 + ph - u * 5.5) * w + Math.sin(t * 0.43 + ph * 2 - u * 3) * w2,
          p[1] + Math.cos(t * 0.7 + ph * 1.3 - u * 6) * w + Math.cos(t * 0.37 + ph) * w2,
          p[2],
        ]);
      }
      let up = [0, 0, 1],
        l = 0;
      const r0 = (plan.r0?.[a] || 27) * k,
        B = [],
        M = [],
        Q = [],
        D = [0];
      for (let i = 0; i <= R; i++) {
        const T = unit(sub(pts[Math.min(R, i + 1)], pts[Math.max(0, i - 1)]));
        if (i) l += len(pts[i], pts[i - 1]);
        D[i] = l;
        let b = cross(T, up);
        if (Math.hypot(...b) < 0.05) b = cross(T, [0, 1, 0]);
        b = unit(b);
        const m = cross(b, T);
        up = unit([m[0] * 0.9, m[1] * 0.9, m[2] * 0.9 + 0.1]);
        const u = i / R,
          r = Math.max(1.6 * k, r0 * Math.pow(1 - u, 0.82) * (1 + 0.5 * Math.exp(-u * 16)) + 1.2 * k);
        B[i] = b;
        M[i] = m;
        Q[i] = r;
        for (let j = 0; j <= S; j++) {
          const an = (j / S) * TAU,
            c = Math.cos(an),
            d = Math.sin(an),
            nx = b[0] * c + m[0] * d,
            ny = b[1] * c + m[1] * d,
            nz = b[2] * c + m[2] * d;
          v.set(
            [
              pts[i][0] + nx * r,
              pts[i][1] + ny * r,
              pts[i][2] + nz * r,
              nx,
              ny,
              nz,
              l,
              an * r,
              6,
              0.98,
              0,
              0,
            ],
            o,
          );
          o += 12;
        }
      }
      // two rows of suckers on the inside of the bend
      const side = plan.side[a];
      let at = l * 0.1,
        i = 0;
      for (let c = 0; c < cups; c++) {
        const u = at / l;
        while (i < R - 1 && D[i + 1] < at) i++;
        const f = clamp((at - D[i]) / (D[i + 1] - D[i] || 1)),
          P = [0, 1, 2].map((z) => mix(pts[i][z], pts[i + 1][z], f)),
          r = mix(Q[i], Q[i + 1], f),
          T = unit(sub(pts[i + 1], pts[i]));
        for (let e = 0; e < 2; e++) {
          const an = side > 0 ? 0.55 - e * 0.62 : Math.PI - 0.55 + e * 0.62,
            c0 = Math.cos(an),
            s0 = Math.sin(an),
            n = [0, 1, 2].map((z) => B[i][z] * c0 + M[i][z] * s0),
            g = cross(n, T),
            cr = u < 0.97 ? r * 0.36 * (e ? 0.8 : 1) : 0,
            w = P.map((p, z) => p + n[z] * r * 0.95 + T[z] * (e ? r * 0.34 : 0));
          for (let y = 0; y < L; y++) {
            const [rr, hh, nn] = [
              [1, 0, 0.1],
              [0.96, 0.5, 0.6],
              [0.52, 0.46, 0.9],
              [0, 0.1, 0.4],
            ][y];
            for (let x = 0; x < C; x++) {
              const b = (x / (C - 1)) * TAU,
                X = Math.cos(b),
                Y = Math.sin(b),
                dir = [0, 1, 2].map((z) => T[z] * X + g[z] * Y),
                sg = y > 1 ? -1 : 1;
              cv[q] = w[0] + dir[0] * cr * rr + n[0] * cr * hh;
              cv[q + 1] = w[1] + dir[1] * cr * rr + n[1] * cr * hh;
              cv[q + 2] = w[2] + dir[2] * cr * rr + n[2] * cr * hh;
              const N = unit([0, 1, 2].map((z) => dir[z] * (1 - nn) * sg + n[z] * nn));
              cv[q + 3] = N[0];
              cv[q + 4] = N[1];
              cv[q + 5] = N[2];
              cv[q + 6] = y * cr * 0.6;
              cv[q + 7] = b * cr;
              cv[q + 8] = 0;
              cv[q + 9] = y === 3 ? 0.5 : 1.18;
              cv[q + 10] = cv[q + 11] = 0;
              q += 12;
            }
          }
        }
        at += Math.max(r * 0.84, l * 0.012);
        if (at > l * 0.97) at = l * 0.97;
      }
      this.tips[a] = pts[R];
    });
  }
  head({ at, k, lean }) {
    // mantle, brow and two eyes, in its own space, crown up
    const o = pile(),
      P = smoothPts(
        [
          [0, 2],
          [5, 30],
          [24, 62],
          [60, 88],
          [104, 94],
          [148, 80],
          [182, 60],
          [206, 53],
          [228, 58],
          [254, 54],
          [280, 36],
          [292, 8],
        ],
        5,
      ).map((p) => p.map((x) => x * k));
    const n = P.length - 1;
    skin(
      o,
      (u, v) => {
        const t = u * n,
          i = Math.min(n - 1, t | 0),
          f = t - i,
          h = mix(P[i][0], P[i + 1][0], f),
          r = mix(P[i][1], P[i + 1][1], f),
          a = v * TAU,
          sag = Math.sin(clamp(u * 1.5) * Math.PI) * 13 * k,
          x = Math.cos(a) * r * (1 + 0.05 * Math.cos(a * 3)) + Math.sin(u * 3) * 12 * k,
          z = Math.sin(a) * r * 0.8;
        return [x, 150 * k - h + (Math.sin(a) > 0 ? 0 : sag * 0.3), z];
      },
      n,
      40,
      { kind: 6, tone: 1, flip: true },
    );
    for (const s of [-1, 1]) {
      const c = [s * 41 * k, -68 * k, 40 * k];
      egg(o, c, [27 * k, 24 * k, 22 * k], { kind: 6, tone: 1.1 }, 16, 24);
    }
    return o;
  }
}
export const eye = (k) => {
  const o = pile();
  egg(o, [0, 0, 0], [15 * k, 13 * k, 9 * k], { kind: 4, tone: 1.3 }, 12, 20);
  egg(o, [0, 0, 6 * k], [11 * k, 4.4 * k, 5.4 * k], { kind: 5, tone: 1 }, 8, 18);
  return o;
};

// ---- a scarab in the ink that changes colour
export function scarab() {
  const o = pile(),
    K = { kind: 2, tone: 1 };
  const half = (s) =>
    skin(
      o,
      (u, v) => {
        const a = v * Math.PI,
          y = 26 - u * 74,
          w = 33 * Math.pow(Math.sin(clamp(0.16 + u * 0.84) * Math.PI * 0.93), 0.62);
        return [
          s * (1.2 + w * Math.sin(a * 0.5) * 1),
          y,
          4 + 19 * Math.sin(clamp(0.1 + u * 0.85) * Math.PI) ** 0.6 * Math.cos(a * 0.5),
        ];
      },
      26,
      12,
      { ...K, turned: true, flip: s < 0 },
    );
  half(1);
  half(-1);
  skin(
    o,
    (u, v) => {
      const a = v * Math.PI,
        w = mix(30, 21, u);
      return [Math.cos(a) * w, 28 + u * 20 - Math.cos(a) ** 2 * 5, 4 + Math.sin(a) * 15 * (1 - 0.25 * u)];
    },
    8,
    20,
    { ...K, flip: false },
  );
  egg(o, [0, 52, 4], [15, 10, 9], K, 10, 18);
  for (const s of [-1, 1]) {
    egg(o, [s * 12, 55, 7], 3.4, { kind: 5 }, 6, 10);
    for (const [y, dx, dy, ex, ey] of [
      [34, 40, 52, 47, 70],
      [6, 50, 12, 60, -4],
      [-12, 48, -34, 54, -58],
    ]) {
      rope(
        o,
        [
          [s * 22, y, 2],
          [s * dx * 0.85, mix(y, dy, 0.7), 7],
          [s * dx, dy, 3],
          [s * ex, ey, 0],
        ],
        (t) => mix(4.6, 1.5, t),
        14,
        8,
        { kind: 2, tone: 0.8 },
      );
    }
    rope(
      o,
      [
        [s * 8, 60, 4],
        [s * 18, 69, 5],
        [s * 25, 66, 5],
      ],
      (t) => 1.2 + 2 * smooth(0.6, 1, t),
      10,
      6,
      { kind: 2, tone: 0.8 },
    );
  }
  return o;
}
