/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The speaker, on the left half of the stage. When the curtains open, a hand goes up.
import { join } from './kit/geo.js';
import { clamp } from './kit/shape.js';
import { put, sp, spring } from './pop.js';
import { arc, card, circle, rect, round, smoothed, star, strip } from './paper.js';

export function speaker(p) {
  const me = p.v(-2.35, 81, [[rect(-7.4, 0, 14.8, 0.55), '#7a4526']]),
    hand = sp(),
    sk = '#b9774a',
    shirt = '#ff5a1f',
    body = join([
      card(
        smoothed(
          [
            [-0.62, 0],
            [-0.72, 1.5],
            [-0.9, 2.15],
            [-0.4, 2.45],
            [0.4, 2.45],
            [0.9, 2.15],
            [0.72, 1.5],
            [0.62, 0],
          ],
          5,
        ),
        shirt,
      ),
      card(rect(-0.2, 2.3, 0.4, 0.5), sk, { z: 0.03 }),
      card(circle(0, 3.12, 0.56, 26, 0.64), sk, { z: 0.08 }),
      card(
        smoothed(
          [
            [-0.6, 3.1],
            [-0.62, 3.6],
            [-0.2, 3.92],
            [0.35, 3.85],
            [0.64, 3.45],
            [0.58, 3.1],
            [0.44, 3.42],
            [-0.2, 3.5],
          ],
          5,
        ),
        '#1c1512',
        { z: 0.15 },
      ),
      card(circle(-0.2, 3.1, 0.055, 10), '#1c1512', { z: 0.16 }),
      card(circle(0.2, 3.1, 0.055, 10), '#1c1512', { z: 0.16 }),
      card(arc(0, 2.93, 0.17, 200, 340, 8).concat(arc(0, 2.93, 0.11, 340, 200, 8)), '#1c1512', { z: 0.16 }),
    ]);
  p.on(me, body, -1, () => put(-3.1, 0.5, 0.15, 0, 0, Math.sin(p.t * 1.1) * 0.015));
  const armG = join([
    card(
      smoothed(
        [
          [-0.2, 0.1],
          [0.2, 0.1],
          [0.17, -1.2],
          [-0.17, -1.2],
        ],
        4,
      ),
      '#e64a12',
    ),
    card(circle(0, -1.35, 0.24, 16), sk, { z: 0.02 }),
    ...[-0.14, -0.05, 0.04, 0.13].map((x, i) =>
      card(round(x - 0.045, -1.86 + (i % 3 ? 0 : 0.07), 0.09, 0.4, 0.04, 3), sk, { z: 0.02 }),
    ),
  ]);
  p.on(me, armG, -1, (dt) => {
    spring(hand, clamp((p.pull - 0.55) / 0.4), dt, 70, 6);
    return put(-3.82, 2.5, 0.3, 0, 0, -0.18 - hand.x * 2.75 + hand.x * Math.sin(p.t * 6) * 0.13, 1.02);
  });
  p.on(me, armG.clone(), -1, () => put(-2.38, 2.5, 0.3, 0, 0, 0.22 + Math.sin(p.t * 1.3) * 0.05, 1.02));
  p.on(
    me,
    join([
      card(
        [
          [-1.05, 0],
          [1.05, 0],
          [1.25, 1.75],
          [-1.25, 1.75],
        ],
        '#d99a4e',
      ),
      card(rect(-1.4, 1.7, 2.8, 0.25), '#a96a2c', { z: 0.06 }),
      card(star(0, 0.95, 0.42, 0.16, 6), '#fbe6bb', { z: 0.06 }),
      card(
        strip(
          [
            [0.5, 1.9],
            [0.62, 2.35],
            [0.4, 2.62],
          ],
          0.07,
        ),
        '#1c1512',
        { z: 0.1 },
      ),
      card(circle(0.36, 2.68, 0.13, 12), '#1c1512', { z: 0.1 }),
    ]),
    -1,
    () => put(-3.1, 0, 0.75),
  );
}
