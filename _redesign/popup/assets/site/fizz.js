/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The penguin, who comes with the featured app and goes with it.
import * as T from './kit/three.min.js';
import { join } from './kit/geo.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { M, put, sp, spring } from './pop.js';
import { card, circle, smoothed } from './paper.js';

const shape = () => {
  const body = smoothed(
      [
        [-1.75, 0],
        [-2.0, 1.4],
        [-1.75, 3.2],
        [-1.25, 4.5],
        [0, 5.15],
        [1.25, 4.5],
        [1.75, 3.2],
        [2.0, 1.4],
        [1.75, 0],
        [0, -0.12],
      ],
      6,
    ),
    belly = smoothed(
      [
        [-1.25, 0.3],
        [-1.4, 1.5],
        [-1.2, 2.7],
        [-0.75, 3.3],
        [-1.0, 3.9],
        [-0.55, 4.4],
        [0, 4.05],
        [0.55, 4.4],
        [1.0, 3.9],
        [0.75, 3.3],
        [1.2, 2.7],
        [1.4, 1.5],
        [1.25, 0.3],
        [0, 0.1],
      ],
      6,
    ),
    eye = (s) => [
      [circle(s * 0.5, 3.85, 0.17, 18, 0.22), '#132347', { z: 0.3 }],
      [circle(s * 0.5 + 0.05, 3.93, 0.06, 10), '#fff', { z: 0.36 }],
      [circle(s * 0.86, 3.4, 0.2, 16, 0.13), '#ffb1a1', { z: 0.24 }],
    ];
  return join(
    [
      [body, '#2f7fe0', {}],
      [belly, '#fdfdfa', { z: 0.16 }],
      ...eye(-1),
      ...eye(1),
      [
        smoothed(
          [
            [-0.36, 3.62],
            [0, 3.82],
            [0.36, 3.62],
            [0, 3.2],
          ],
          5,
        ),
        '#ffb62e',
        { z: 0.42 },
      ],
      [
        smoothed(
          [
            [-1.5, 0],
            [-0.7, 0.32],
            [-0.25, 0.02],
            [-0.9, -0.14],
          ],
          5,
        ),
        '#ffb62e',
        { z: 0.46 },
      ],
      [
        smoothed(
          [
            [1.5, 0],
            [0.7, 0.32],
            [0.25, 0.02],
            [0.9, -0.14],
          ],
          5,
        ),
        '#ffb62e',
        { z: 0.46 },
      ],
    ].map(([q, c, o]) => card(q, c, o)),
  );
};
const flip = smoothed(
  [
    [0, 0.2],
    [0.42, -0.2],
    [0.62, -1.2],
    [0.3, -2.0],
    [-0.12, -1.2],
    [-0.25, -0.2],
  ],
  6,
);

// v: the fold he stands on. at: { x, z, s }. low(): how far he has gone into his slit, 0 to 1
export function fizz(p, v, { x, z, s }, low) {
  const arm = sp(),
    hop = sp(),
    hide = sp(),
    where = new T.Matrix4();
  const o = {
    dizzy: 0,
    hop: () => {
      hop.v = 10;
    },
    finish: () => {
      arm.x = 1;
    },
  };
  const body = p.on(v, shape(), x, (dt, m) => {
    spring(hop, 0, dt, 120, 7);
    spring(arm, p.wait, dt, 70, 6);
    o.dizzy = Math.max(0, o.dizzy - dt * 0.45);
    const k = p.state === 'gone' ? clamp(p.when / 1.25) : 1,
      e = k * k * (3 - 2 * k),
      down = low();
    m.visible = down < 0.99;
    spring(hide, p.state === 'lit' || (p.state === 'gone' && p.when < 0.25) ? 1 : 0, dt, 130, 15);
    return where.copy(
      put(
        x,
        Math.abs(hop.x) + 4 * k * (1 - k) * 2.6 - down * 5.6 * s,
        z,
        0,
        e * TAU * 2,
        Math.sin(p.t * 1.6) * 0.02 + (k < 1 ? 0 : o.dizzy * Math.sin(p.t * 7) * 0.12),
        s,
      ),
    );
  });
  p.handle(body, { kind: 'press', tile: 'fizz' });
  for (const side of [-1, 1])
    p.on(v, card(flip, '#2468c4', { t: 0.06 }), x, (_, m) => {
      m.visible = body.visible;
      return M.multiplyMatrices(
        where,
        put(
          side * mix(1.62, 1.35, hide.x),
          3.05,
          mix(-0.12, 0.55, clamp(hide.x * 1.5)),
          0,
          0,
          side * mix(0.32 + arm.x * 1.9 + 0.06 * Math.sin(p.t * 2 + side), -2.25, hide.x),
          [side, 1, 1],
        ),
      );
    });
  return o;
}
