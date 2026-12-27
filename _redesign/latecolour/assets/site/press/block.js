/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A new printing block for the train. The little roundel follows the cat
// across the rooftops, carrying exactly the same inks as the roof sign.
import { Pen, ring } from './pen.js';
import { I } from './inks.js';
import { loops } from '../marks.js';

const colours = {
  attract: [I.blue, I.red, I.sun],
  orbit: [I.violet, I.amber, I.pink],
  pour: [I.leaf, I.blue, I.sun],
};

export function block(app) {
  const [ink, second, third] = colours[app.motion] || colours.pour;
  const path = loops(app, 2.35);
  const rubber = (p, warp, R) => {
    const disc = warp(ring(0, 0, 1.17, 1.17, 44));
    p.fill(disc, I.paper, { loose: 0.28, z: 0.018 });
    p.line(disc, 0.052 * R, { z: 0.03 });
    for (const loop of path) {
      const cut = warp(loop.map(([x, y]) => [x * 2.24, y * 2.24]));
      p.fill(cut, loop === path[0] ? ink : second, { z: 0.062, strings: 7, loose: 0.77 });
      p.outline(cut, 0.057 * R, { z: 0.073 });
    }
  };
  // The cat becomes a line drawing of the new shape when it catches up.
  const longest = path.reduce((best, line) => (line.length > best.length ? line : best), []);
  const trace = [...longest, longest[0]].map(([x, y]) => [x * 2.8, y * 2.8 + 0.75]);

  // Paint three little weather vanes. Each face has a different job:
  // attract the filings, plot the orbit or catch the falling rain.
  const roof = (town, tall) => {
    const p = new Pen(173),
      k = tall ? 0.83 : 1.2;
    p.o = town.train.id;
    p.front(0.36, town.mark.x + (tall ? -0.57 : -10.65), town.deck + 0.018);
    const spot = (x, y, r, ink, z = 0.08) => {
      const shape = ring(x, y, r, r, 24);
      p.fill(shape, ink, { loose: 0.62, z });
      p.outline(shape, 0.045 * k, { z: z + 0.01 });
    };
    for (let j = -1; j < 2; j++) {
      const x = k * j * 2.04,
        y = k * (j ? 1 : 1.32);
      p.line(
        [
          [x, 0.02],
          [x, y],
        ],
        0.085 * k,
      );
      p.line(
        [
          [x - 0.39 * k, 0.02],
          [x + 0.39 * k, 0.02],
        ],
        0.09 * k,
      );
      const a = [second, ink, third][j + 1];
      if (app.motion === 'attract') {
        const sign = j === 0 ? 1 : -1;
        const pole = (dir) => [
          [x + dir * 0.47 * k, y + 0.67 * k],
          [x + dir * 0.47 * k, y + 0.28 * k],
          [x + dir * 0.13 * k, y + 0.28 * k],
          [x + dir * 0.13 * k, y + 0.67 * k],
        ];
        const arc = [
          [-0.47, 0.26],
          [-0.47, -0.14],
          [-0.35, -0.45],
          [-0.19, -0.54],
          [0.19, -0.54],
          [0.35, -0.45],
          [0.47, -0.14],
          [0.47, 0.26],
          [0.13, 0.26],
          [0.13, -0.13],
          [0, -0.23],
          [-0.13, -0.13],
          [-0.13, 0.26],
        ].map(([u, v]) => [x + u * k, y + v * k]);
        p.fill(arc, sign > 0 ? ink : second, { z: 0.05 });
        p.outline(arc, 0.058 * k, { z: 0.06 });
        for (const dir of [-1, 1]) {
          p.fill(pole(dir), I.paper, { z: 0.074 });
          p.outline(pole(dir), 0.054 * k, { z: 0.08 });
          spot(x + dir * 0.62 * k, y + (0.83 + 0.12 * dir * j) * k, 0.12 * k, dir === 1 ? third : ink, 0.11);
          p.line(
            [
              [x + dir * 0.64 * k, y + 0.25 * k],
              [x + dir * 0.88 * k, y + 0.54 * k],
            ],
            0.06 * k,
          );
        }
      } else if (app.motion === 'orbit') {
        const angle = j * 1.04 - 0.38;
        spot(x, y, 0.53 * k, a, 0.08);
        const s = ring(0, 0, k * 0.91, k * 0.24, 30).map(([u, v]) => [
          x + u * Math.cos(angle) - v * Math.sin(angle),
          y + u * Math.sin(angle) + v * Math.cos(angle),
        ]);
        p.line(s, 0.072 * k, { z: 0.12 });
        spot(
          x + k * 0.84 * Math.cos(angle),
          y + k * 0.84 * Math.sin(angle),
          k * 0.16,
          j === 0 ? third : ink,
          0.16,
        );
        spot(x - k * 0.68, y + k * 0.62, 0.09 * k, second, 0.1);
      } else {
        const drop = [
          [-0.5, -0.02],
          [-0.34, 0.44],
          [0, 1.02],
          [0.33, 0.45],
          [0.52, 0.12],
          [0.48, -0.18],
          [0.31, -0.42],
          [0, -0.5],
          [-0.34, -0.37],
        ].map(([u, v]) => [x + k * u, y + k * v]);
        p.fill(drop, a, { z: 0.08, loose: 0.3 });
        p.outline(drop, 0.048 * k, { z: 0.1 });
        p.line(
          [
            [x - 0.34 * k, y],
            [x - 0.26 * k, y + 0.16 * k],
          ],
          0.085 * k,
          { z: 0.13 },
        );
        for (const dir of [-1, 1])
          spot(x + dir * 0.69 * k, y + dir * 0.35 * k, 0.115 * k, dir > 0 ? third : second, 0.13);
      }
    }
    return p;
  };
  return { rubber, trace, roof };
}
