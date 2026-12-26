/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name on the back wall: puffed letters, like enamel. The lines on the wallpaper run where these letters send them.
import { clamp } from '../kit/shape.js';
import { geo } from '../kit/geo.js';
import { field, cut } from '../type.js';
import { ZB } from '../light.js';

export function lettering({ tall, plan, add }) {
  // the lettering decides where the lines on the wall run, so it comes first
  const F = field(plan.rows, { x0: -2.9, x1: 2.9, y0: 0.4, y1: 3.1, k: 150 }),
    xs = plan.rows[0][1] - 0.06,
    xe = xs + (tall ? 2.2 : 4.25),
    skin = cut(F, { x0: xs, x1: xe, y0: 1 - (tall ? 0.06 : -0.2), y1: 2.8 }, tall ? 0.0115 : 0.0145);
  {
    // puffed letters, like enamel: the height follows how far in you are
    const { P, I } = skin,
      n = P.length / 3,
      Q = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      U = new Float32Array(n * 2),
      up = (d) => {
        const t = clamp(d / 0.062);
        return 0.01 + 0.034 * Math.sqrt(1 - (1 - t) ** 2);
      },
      e = 0.007,
      S = [],
      SN = [],
      SU = [],
      SI = [];
    for (let i = 0; i < n; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        d = P[i * 3 + 2],
        h = (v) => up(Math.max(0, v));
      Q[i * 3] = x;
      Q[i * 3 + 1] = y;
      Q[i * 3 + 2] = ZB + up(d);
      let gx = (h(F.at(x + e, y)) - h(F.at(x - e, y))) / (2 * e),
        gy = (h(F.at(x, y + e)) - h(F.at(x, y - e))) / (2 * e);
      const l = Math.hypot(gx, gy, 1);
      N[i * 3] = -gx / l;
      N[i * 3 + 1] = -gy / l;
      N[i * 3 + 2] = 1 / l;
      U[i * 2] = x;
      U[i * 2 + 1] = y;
    }
    add('name', 'letter', geo(Q, N, I, U));
    const seen = new Map();
    for (let i = 0; i < I.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const a = I[i + k],
          b = I[i + ((k + 1) % 3)],
          key = Math.min(a, b) * 1e6 + Math.max(a, b);
        seen.has(key) ? seen.set(key, null) : seen.set(key, [a, b]);
      }
    for (const s of seen.values()) {
      if (!s) continue;
      const [a, b] = s,
        ax = P[a * 3],
        ay = P[a * 3 + 1],
        bx = P[b * 3],
        by = P[b * 3 + 1],
        l = Math.hypot(bx - ax, by - ay) || 1,
        nx = (by - ay) / l,
        ny = -(bx - ax) / l,
        o = S.length / 3;
      S.push(ax, ay, ZB, bx, by, ZB, bx, by, ZB + 0.01, ax, ay, ZB + 0.01);
      for (let q = 0; q < 4; q++) SN.push(nx, ny, 0);
      SU.push(ax, ay, bx, by, bx, by, ax, ay);
      SI.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    add('name', 'letter', geo(S, SN, SI, SU));
  }
  return { F };
}
