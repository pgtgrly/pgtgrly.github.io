/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture on the right wall, and plain shapes that stand in for the furniture: for the light, and for finding what someone points at.
import { sheet } from '../kit/geo.js';
import { HW, ZB, WIN } from '../light.js';
import { between, flat } from './blocks.js';

// the television and the footstool
const friends = (plan, S) => {
  const [bx, bz, , b] = plan.botch,
    [fx, fz, , f] = plan.fetch;
  return [
    S(
      'botch',
      [bx - 0.26 * b, 0.23 * b, bz - 0.16 * b],
      [bx + 0.26 * b, 0.68 * b, bz + 0.18 * b],
      [0.66, 0.26, 0.1],
    ),
    S(
      'fetch',
      [fx - 0.22 * f, 0.18 * f, fz - 0.22 * f],
      [fx + 0.22 * f, 0.4 * f, fz + 0.26 * f],
      [0.62, 0.33, 0.08],
    ),
  ];
};

export function solids({ plan, add, cloth, tx, tz, TH, SH, px, pz }) {
  {
    const zc = -1.52,
      y = 1.62,
      w = 0.96,
      h = 0.66,
      X = HW,
      k = 0.045,
      f = (g) => add('picture', 'wood', g);
    f(between(X - 0.035, X, y - h / 2 - k, y - h / 2, zc - w / 2 - k, zc + w / 2 + k, 0.006, 0.1));
    f(between(X - 0.035, X, y + h / 2, y + h / 2 + k, zc - w / 2 - k, zc + w / 2 + k, 0.006, 0.1));
    for (const s of [-1, 1])
      f(
        between(
          X - 0.035,
          X,
          y - h / 2,
          y + h / 2,
          zc + s * (w / 2 + k / 2) - k / 2,
          zc + s * (w / 2 + k / 2) + k / 2,
          0.006,
          0.1,
        ),
      );
    const g = flat(
      sheet(20, 14, (u, v) => [X - 0.012, y + (v - 0.5) * h, zc - w / 2 + u * w]),
      [-1, 0, 0],
    );
    add('picture', 'art', g);
    plan.picture = [HW + zc - ZB, y, w / 2, h / 2];
  }

  /* solid shapes that stand in for the furniture, for the light and for finding what someone points at */
  const [cx, cz] = plan.chair,
    S = (name, min, max, c, t) => ({ name, min, max, c, t }),
    boxes = [
      S('chair', [cx - 0.42, 0.14, cz - 0.38], [cx + 0.42, 0.48, cz + 0.42], [0.62, 0.33, 0.08]),
      S('chair', [cx - 0.3, 0.48, cz - 0.46], [cx + 0.52, 0.97, cz - 0.12], [0.62, 0.33, 0.08]),
      S('table', [tx - 0.4, TH - 0.04, tz - 0.4], [tx + 0.4, TH, tz + 0.4], [0.3, 0.15, 0.07]),
      S(
        'bomb',
        [plan.bomb[0] - 0.11, TH, plan.bomb[2] - 0.11],
        [plan.bomb[0] + 0.12, TH + 0.24, plan.bomb[2] + 0.11],
        [0.05, 0.05, 0.06],
      ),
      S('cup', [tx + 0.16, TH, tz + 0.02], [tx + 0.32, TH + 0.08, tz + 0.18], [0.8, 0.75, 0.65]),
      ...friends(plan, S),
      S('pot', [px - 0.15, 0, pz - 0.15], [px + 0.15, 0.3, pz + 0.15], [0.5, 0.2, 0.1]),
      S(
        'plant',
        [px - 0.24, 0.55, pz - 0.2],
        [Math.min(HW - 0.02, px + 0.24), 1.12, pz + 0.24],
        [0.12, 0.24, 0.07],
        0.4,
      ),
      S('shelf', [plan.sx[0], SH - 0.03, ZB], [plan.sx[1], SH, ZB + 0.26], [0.3, 0.15, 0.07]),
      S(
        'radio',
        [plan.radio - 0.15, SH, ZB + 0.06],
        [plan.radio + 0.15, SH + 0.2, ZB + 0.19],
        [0.4, 0.25, 0.12],
      ),
      S(
        'tiles',
        [plan.letters[0], SH, ZB + 0.07],
        [plan.letters[1], SH + (plan.tile ?? 0), ZB + 0.22],
        [0.8, 0.6, 0.25],
      ),
      S(
        'lamp',
        [plan.lamp - 0.1, SH + 0.18, ZB + 0.05],
        [plan.lamp + 0.1, SH + 0.35, ZB + 0.23],
        [0.9, 0.7, 0.4],
        0.5,
      ),
      S(
        'rug',
        [plan.rug[0] - plan.rug[2], 0, plan.rug[1] - plan.rug[3]],
        [plan.rug[0] + plan.rug[2], 0.012, plan.rug[1] + plan.rug[3]],
        [0.55, 0.25, 0.1],
      ),
    ].concat(
      [...cloth, [-0.02, 0.52], [1.18, 1.8]].map(([a, b]) =>
        S('curtain', [-HW + 0.06, 0.03, a], [-HW + 0.13, WIN[0].y1 + 0.15, b], [0.72, 0.48, 0.24], 0.32),
      ),
    );
  return { boxes };
}
