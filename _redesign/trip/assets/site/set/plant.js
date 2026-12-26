/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few stems in a pot, and every vine it could ever grow.
import * as T from '../kit/three.min.js';
import { mix, rng } from '../kit/shape.js';
import { V, turn, pipe, sheet, paint } from '../kit/geo.js';
import { HW, HT, ZB } from '../light.js';

export function plant({ tall, plan, add }) {
  const [px, pz] = plan.pot,
    r = rng(11),
    leaves = [],
    stems = [],
    LF = (p, d, up, s, birth) => leaves.push({ p, d, up, s, birth, seed: r() });
  {
    add(
      'pot',
      'gloss',
      paint(
        turn(
          [
            [0, 0],
            [0.11, 0],
            [0.125, 0.01],
            [0.15, 0.16],
            [0.172, 0.27],
            [0.176, 0.3],
            [0.168, 0.305],
            [0.158, 0.3],
            [0.15, 0.275],
            [0, 0.27],
          ],
          56,
        ).translate(px, 0, pz),
        '#b5512a',
        0.62,
      ),
    );
    add(
      'pot',
      'gloss',
      paint(
        turn(
          [
            [0, 0.275],
            [0.08, 0.278],
            [0.152, 0.27],
          ],
          30,
        ).translate(px, 0, pz),
        '#2a1c13',
        0.95,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.4,
        h = 0.72 + (i % 4) * 0.13 - (tall ? 0.16 : 0),
        o = 0.1 + 0.2 * r(),
        P = [
          V(px + Math.cos(a) * 0.04, 0.26, pz + Math.sin(a) * 0.04),
          V(px + Math.cos(a) * o * 0.45, 0.26 + h * 0.5, pz + Math.sin(a) * o * 0.4),
          V(px + Math.cos(a) * o, 0.26 + h * 0.86, pz + Math.sin(a) * o * 0.7),
        ];
      stems.push([P, 0.008, 0]);
      LF(P[2], V(Math.cos(a) * 0.9, 0.25, Math.sin(a) * 0.7 + 0.35), V(0, 1, 0.1), 0.3 + 0.08 * r(), -1);
      if (i % 2 === 0)
        LF(
          P[1].clone().lerp(P[2], 0.45),
          V(Math.cos(a + 2) * 0.9, 0.3, Math.sin(a + 2) * 0.6 + 0.4),
          V(0, 1, 0.1),
          0.24,
          -1,
        );
    }
  }
  const vine = (pts, b0, b1, side, gap = 0.105, size = 0.19) => {
    const P = pts.map((p) => V(...p)),
      c = new T.CatmullRomCurve3(P, false, 'centripetal'),
      n = Math.max(3, Math.floor(c.getLength() / gap));
    stems.push([P, 0.0075, b0, b1]);
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        q = c.getPointAt(t),
        d = c.getTangentAt(t),
        s = i % 2 ? 1 : -1,
        x = V().crossVectors(side, d).multiplyScalar(s),
        dir = d
          .clone()
          .multiplyScalar(0.55)
          .add(x)
          .addScaledVector(side, 0.28 + 0.2 * r());
      LF(
        q.addScaledVector(side, 0.012),
        dir,
        side,
        size * (0.75 + 0.5 * r()) * (1 - 0.35 * t),
        mix(b0, b1, t),
      );
    }
  };
  {
    const B = V(0, 0, 1),
      Rw = V(-1, 0, 0),
      C = V(0, -1, 0),
      z = ZB + 0.03,
      xr = tall ? 1.25 : 2.12,
      x0 = tall ? -1.15 : -2.2,
      by = tall ? 0.92 : 1.16;
    const Rx = HW - 0.03;
    vine(
      [
        [px, 0.35, pz],
        [px + 0.1, 0.9, z + 0.08],
        [xr, 1.5, z],
        [xr - 0.05, 2.2, z],
        [xr - 0.3, 2.72, z],
        [mix(xr, x0, 0.35), 2.77, z],
        [mix(xr, x0, 0.7), 2.76, z],
        [x0, 2.72, z],
      ],
      0.28,
      0.8,
      B,
    );
    vine(
      [
        [px, 0.35, pz],
        [px - 0.15, 0.9, z + 0.07],
        [mix(xr, x0, 0.22), by + 0.1, z],
        [mix(xr, x0, 0.42), by + 0.12, z],
        [mix(xr, x0, 0.62), by + 0.1, z],
        [mix(xr, x0, 0.8), by + 0.14, z],
        [x0 + 0.05, by + 0.2, z],
        [x0, 1.9, z],
      ],
      0.34,
      0.86,
      B,
      0.12,
      0.15,
    );
    vine(
      [
        [px, 0.35, pz],
        [Rx, 0.9, pz + 0.1],
        [Rx, 1.1, pz + 0.7],
        [Rx, 1.0, pz + 1.3],
        [Rx, 1.25, pz + 1.9],
        [Rx, 1.0, pz + 2.5],
        [Rx, 1.3, pz + 3.2],
      ],
      0.3,
      0.86,
      Rw,
      0.1,
      0.24,
    );
    vine(
      [
        [xr, 1.6, z],
        [Rx, 2.0, ZB + 0.3],
        [Rx, 2.4, ZB + 0.9],
        [Rx, 2.3, ZB + 1.6],
        [Rx, 2.5, ZB + 2.3],
        [Rx, 2.2, ZB + 3],
      ],
      0.42,
      0.92,
      Rw,
      0.11,
      0.24,
    );
    vine(
      [
        [xr - 0.3, 2.72, z + 0.02],
        [xr - 0.5, HT - 0.02, ZB + 0.4],
        [xr - 0.9, HT - 0.02, ZB + 0.9],
        [xr - 1.2, HT - 0.02, ZB + 1.6],
        [xr - 1.0, HT - 0.02, ZB + 2.3],
        [xr - 1.6, HT - 0.02, ZB + 3.0],
      ],
      0.5,
      0.95,
      C,
      0.1,
      0.26,
    );
    vine(
      [
        [x0, 2.72, z + 0.02],
        [-HW + 0.3, HT - 0.02, ZB + 0.5],
        [-HW + 0.8, HT - 0.02, ZB + 1.1],
        [-HW + 0.5, HT - 0.02, ZB + 1.9],
        [-HW + 1.1, HT - 0.02, ZB + 2.7],
      ],
      0.62,
      0.98,
      C,
      0.1,
      0.26,
    );
    vine(
      [
        [px, 0.3, pz],
        [px - 0.2, 0.03, pz + 0.35],
        [px - 0.55, 0.03, pz + 0.75],
        [px - 0.5, 0.03, pz + 1.3],
        [px - 1.0, 0.03, pz + 1.75],
        [px - 0.9, 0.03, pz + 2.4],
      ],
      0.36,
      0.92,
      V(0, 1, 0),
      0.1,
      0.2,
    );
  }
  for (const [P, w, b0, b1] of stems) {
    const g = pipe(P, (t) => w * (1 - 0.5 * t), 7, Math.max(10, P.length * 9));
    if (b1 === undefined) {
      const a = g.attributes.uv;
      for (let i = 0; i < a.count; i++) a.setY(i, -1);
    } else {
      const a = g.attributes.uv;
      for (let i = 0; i < a.count; i++) a.setY(i, mix(b0, b1, a.getY(i)));
    }
    add('plant', 'stem', g);
  }
  // one leaf, a metre long: broad, pointed, folded a little along the middle, and drooping
  const leaf = sheet(8, 13, (u, v) => {
    const x = u * 2 - 1,
      w = 0.36 * Math.sin(Math.PI * Math.pow(v, 0.62)) * (1 - 0.25 * v) + 0.004,
      d = x * w;
    return [d, -0.18 * v * v + 0.1 * Math.abs(d) * 2 + 0.02 * Math.sin(v * 17) * x * x, v];
  });
  {
    const a = leaf.attributes.uv;
    for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * 2 - 1);
  }
  return { px, pz, leaves, leaf };
}
