/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The low table, with tea on it.
import { TAU } from '../kit/shape.js';
import { V, turn, pipe, sheet, paint } from '../kit/geo.js';
import { flat } from './blocks.js';

export function table({ plan, add }) {
  const [tx, tz] = plan.table,
    TH = 0.43;
  {
    const top = turn(
        [
          [0, TH],
          [0.12, TH],
          [0.24, TH],
          [0.36, TH],
          [0.445, TH],
          [0.458, TH - 0.008],
          [0.46, TH - 0.02],
          [0.45, TH - 0.036],
          [0.42, TH - 0.042],
          [0.2, TH - 0.042],
          [0, TH - 0.042],
        ],
        72,
      ),
      p = top.attributes.position,
      uv = top.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
    add('table', 'wood', top.translate(tx, 0, tz));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      add(
        'table',
        'wood',
        pipe(
          [
            V(tx + Math.cos(a) * 0.22, TH - 0.04, tz + Math.sin(a) * 0.22),
            V(tx + Math.cos(a) * 0.3, 0.2, tz + Math.sin(a) * 0.3),
            V(tx + Math.cos(a) * 0.37, 0, tz + Math.sin(a) * 0.37),
          ],
          (t) => 0.024 - 0.009 * t,
          12,
          10,
        ),
      );
    }
    const cx = tx + 0.24,
      cz = tz + 0.1,
      C = (g, c, r = 0.16) => add('cup', 'gloss', paint(g.translate(cx, TH, cz), c, r));
    C(
      turn(
        [
          [0, 0.004],
          [0.04, 0.004],
          [0.066, 0.011],
          [0.078, 0.018],
          [0.079, 0.021],
          [0.066, 0.015],
          [0.04, 0.009],
          [0, 0.009],
        ],
        48,
      ),
      '#e7ddc6',
    );
    C(
      turn(
        [
          [0, 0.012],
          [0.02, 0.012],
          [0.024, 0.016],
          [0.036, 0.03],
          [0.044, 0.052],
          [0.046, 0.072],
          [0.0445, 0.073],
          [0.042, 0.052],
          [0.034, 0.032],
          [0.02, 0.02],
          [0, 0.019],
        ],
        48,
      ),
      '#e7ddc6',
    );
    C(
      turn(
        [
          [0.0472, 0.06],
          [0.0476, 0.064],
          [0.0466, 0.0675],
        ],
        48,
      ),
      '#c2591c',
    );
    C(
      pipe(
        [V(0.044, 0.061, 0), V(0.066, 0.062, 0), V(0.07, 0.046, 0), V(0.056, 0.033, 0), V(0.038, 0.034, 0)],
        0.0045,
        8,
        24,
      ),
      '#e7ddc6',
    );
    add(
      'cup',
      'tea',
      flat(
        sheet(12, 12, (u, v) => {
          const r = u * 0.0436,
            a = v * TAU;
          return [cx + Math.cos(a) * r, TH + 0.061, cz + Math.sin(a) * r];
        }),
        [0, 1, 0],
      ),
    );
  }
  return { tx, tz, TH };
}
