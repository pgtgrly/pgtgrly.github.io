/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rug and the armchair.
import * as T from '../kit/three.min.js';
import { smooth } from '../kit/shape.js';
import { at, ball, can, sheet, blob, paint } from '../kit/geo.js';

export function seat({ plan, add }) {
  {
    const [cx, cz, a, b] = plan.rug,
      g = sheet(90, 64, (u, v) => {
        const x = (u - 0.5) * 2,
          z = (v - 0.5) * 2,
          e = Math.max(Math.abs(x), Math.abs(z));
        return [cx + x * a, 0.013 * (1 - smooth(0.985, 1, e)) + 0.001, cz + z * b];
      });
    add('rug', 'rug', g);
  }

  /* the armchair */
  {
    const [cx, cz, yaw] = plan.chair,
      rb = (x, y, z, a, b, c, r) => {
        const X = Math.abs(x) - a + r,
          Y = Math.abs(y) - b + r,
          Z = Math.abs(z) - c + r;
        return (
          Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r
        );
      },
      sm = (a, b, k) => {
        const h = Math.max(k - Math.abs(a - b), 0) / k;
        return Math.min(a, b) - h * h * k * 0.25;
      };
    const f = (x, y, z) => {
      const zb = z + (y - 0.4) * 0.2 + x * x * -0.1;
      let d = rb(x, y - 0.27, z - 0.02, 0.4, 0.1, 0.37, 0.09);
      d = sm(
        d,
        rb(x, y - 0.43 + (x * x + (z - 0.08) ** 2) * 0.16, z - 0.09, 0.295, 0.085, 0.335, 0.08),
        0.012,
      );
      d = sm(d, rb(x, y - 0.64, zb + 0.3, 0.41, 0.33, 0.115, 0.112), 0.02);
      d = sm(
        d,
        rb(Math.abs(x) - 0.395, y - 0.42 + Math.max(0, z) * 0.1, z - 0.03, 0.108, 0.205, 0.385, 0.105),
        0.02,
      );
      for (const s of [-0.17, 0.17]) {
        const b = Math.hypot(x - s, y - 0.7, zb + 0.175);
        d += 0.028 * Math.exp(-b * b * 420);
      }
      return d;
    };
    const g = blob(f, [-0.54, 0.13, -0.58], [0.54, 1.02, 0.47], 0.024),
      p = g.attributes.position,
      uv = new Float32Array(p.count * 2);
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const mat = new T.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i);
      uv[i * 2 + 1] = p.getY(i) - p.getZ(i);
    }
    add('chair', 'cloth', g.applyMatrix4(mat));
    for (const x of [-0.33, 0.33])
      for (const z of [-0.28, 0.33])
        add('chair', 'wood', at(can(0.026, 0.015, 0.2, 14), x * 1.03, 0.1, z * 1.03).applyMatrix4(mat));
    for (const s of [-0.17, 0.17])
      add(
        'chair',
        'gloss',
        paint(
          at(ball(0.02, 14, 10), s, 0.7, -0.178 + 0.0, 0, 0, 0, [1, 1, 0.6]),
          '#a4571c',
          0.6,
        ).applyMatrix4(mat),
      );
    plan.chairM = mat;
  }
}
