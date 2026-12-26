/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The audience: two rows of heads, and hands that go up when there is something to ask.
import { join } from './kit/geo.js';
import { mix, rng, smooth } from './kit/shape.js';
import { PI, put, wavy } from './pop.js';
import { card, circle, rect, round, smoothed } from './paper.js';

const row = (n, seed, y, hues) => {
  const q = rng(seed),
    out = [[wavy(-8, 8, 0.3 + y, 0.05, 10, seed), hues[0]]];
  for (let i = 0; i < n; i++) {
    const x = mix(-7.6, 7.6, (i + 0.5) / n) + (q() - 0.5) * 0.3,
      h = 0.72 + y + q() * 0.25;
    if (Math.abs(x) < 0.55) continue;
    out.push(
      [
        smoothed(
          [
            [x - 0.62, 0],
            [x - 0.55, h - 0.32],
            [x, h - 0.1],
            [x + 0.55, h - 0.32],
            [x + 0.62, 0],
          ],
          4,
        ),
        hues[i % hues.length],
        { z: 0.04 + (i % 3) * 0.05 },
      ],
      [
        circle(x, h + 0.22, 0.36, 20, 0.42),
        ['#2b1a14', '#4a2c1c', '#1c1512', '#7a4a2c'][i % 4],
        { z: 0.1 + (i % 3) * 0.05 },
      ],
    );
  }
  return out;
};

export function crowd(p) {
  p.v(0.1, 81, row(11, 7, 0.1, ['#2a3a5e', '#1f7a5c', '#8c2f39']));
  p.v(1.1, 81, row(9, 3, 0, ['#1a2440', '#5b2a4a', '#24506e']));
  const fans = [
    [-5.2, 0.2],
    [2.1, 0.5],
    [6.1, 0.35],
    [-1.9, 0.65],
  ];
  const ups = p.v(0.6, 81, [[rect(-0.3, 0, 0.6, 0.05), '#1a2440']]);
  const sleeve = (c) =>
    join([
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
        c,
      ),
      card(circle(0, -1.35, 0.24, 16), '#7a4a2c', { z: 0.02 }),
      ...[-0.14, -0.05, 0.04, 0.13].map((x, i) =>
        card(round(x - 0.045, -1.86 + (i % 3 ? 0 : 0.07), 0.09, 0.4, 0.04, 3), '#7a4a2c', { z: 0.02 }),
      ),
    ]);
  fans.forEach(([x, k], i) =>
    p.on(ups, sleeve(['#1f7a5c', '#f0b43c', '#24506e', '#8c2f39'][i]), x, () =>
      put(
        x,
        1.0 + Math.sin(p.t * 5 + i) * 0.05 - (1 - smooth(k, k + 0.3, p.pull)) * 1.9,
        0.05,
        0,
        0,
        PI + 0.12 * Math.sin(p.t * 4 + i * 2),
        0.8,
      ),
    ),
  );
}
