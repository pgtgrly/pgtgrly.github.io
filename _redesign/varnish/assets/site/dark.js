/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is behind the things on the ledge: a warm wall, machines standing in the dark, a curtain.
import * as T from './kit/three.min.js';
import { at, box, ball, turn, join, mesh, Many, pipe, paint, painted, sheet } from './kit/geo.js';
import { clamp, mix, noise, fbm, smooth } from './kit/shape.js';
import { colours, lerp } from './paints.js';

export function* dark({ tall, first, S, r, plain }) {
  const wall = sheet(60, 40, (u, v) => [(u - 0.5) * 60, v * 34 - 6, -24]);
  const gx = tall ? 3 : 4,
    gy = tall ? 8 : 5;
  S.add(
    mesh(
      colours(wall, (x, y) => {
        const g = Math.exp(-(((x - gx) / 9) ** 2 + ((y - gy) / 6) ** 2)),
          n = 1 + fbm(x * 0.3, y * 0.3, 3) * 0.6;
        return lerp([0.012, 0.01, 0.007], [0.21, 0.155, 0.078], g)
          .map((v) => v * n)
          .concat(0.95);
      }),
      plain,
      { cast: false },
    ),
  );

  yield;
  if (!first) {
    /* towers of machines standing in the dark like the piers of a church, their lamps for candles */
    const steel = [],
      dots = [],
      X0 = tall ? -5.2 : -8.6;
    for (let k = 0; k < 6; k++)
      for (const s of [0, 1]) {
        const z = -11.5 - k * 2.4,
          x = X0 + (s ? 7.4 - k * 0.18 : 0.4 + k * 0.3),
          H = 15;
        steel.push(paint(at(box(1.9, H, 1.7, 0.03), x, H / 2 - 2, z), '#1a1c1e', 0.45, 0.6));
        for (let j = 0; j < 26; j++) {
          steel.push(
            paint(
              at(box(1.62, 0.3, 0.06), x, -1.4 + j * 0.5, z + 0.88),
              j % 4 ? '#0b0c0d' : '#26292b',
              0.35,
              0.7,
            ),
          );
          const n = 2 + ((r() * 5) | 0);
          for (let i = 0; i < n; i++) dots.push([x - 0.7 + i * 0.13, -1.4 + j * 0.5, z + 0.93, r()]);
        }
      }
    S.add(mesh(join(steel), plain));
    const D = new Many(ball(0.045, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), dots.length, {
      shadow: false,
      receive: false,
      colours: true,
    });
    dots.forEach(([x, y, z, k], i) => {
      D.put(x, y, z, 0, 0, 0, k > 0.9 ? 1.7 : 1);
      const c = k < 0.55 ? [1.0, 0.62, 0.18] : k < 0.9 ? [0.25, 1.0, 0.5] : [0.4, 0.75, 1];
      D.mesh.instanceColor.setXYZ(i, ...c.map((v) => v * (0.5 + 2.2 * k * k)));
    });
    S.add(D.done().mesh);
    const ribs = [];
    for (let k = 0; k < 6; k++) {
      const z = -11.5 - k * 2.4,
        a = X0 + 0.4 + k * 0.3,
        b = X0 + 7.4 - k * 0.18,
        m = (a + b) / 2;
      ribs.push(
        pipe(
          [
            [a, 6.4, z],
            [a + 0.25, 8.4, z],
            [m - 0.9, 10.6, z],
            [m, 11.6, z],
          ],
          0.22,
          7,
          16,
        ),
        pipe(
          [
            [b, 6.4, z],
            [b - 0.25, 8.4, z],
            [m + 0.9, 10.6, z],
            [m, 11.6, z],
          ],
          0.22,
          7,
          16,
        ),
      );
    }
    S.add(mesh(paint(join(ribs), '#2b2a26', 0.7), plain));
  }
  yield;
  /* a curtain, because there is always a curtain */
  {
    const cx = tall ? 4.6 : 8.3,
      W = tall ? 5.6 : 6.6,
      y1 = tall ? 13 : 9.6,
      y0 = tall ? 4.2 : 1.2,
      g = sheet(150, 90, (u, v) => {
        const y = mix(y1, y0 - 4, v),
          k = (y - y0) / (y1 - y0),
          tie = Math.exp(-(((y - y0) / 1.25) ** 2)),
          wide = W * mix(0.4 + 0.6 * smooth(-0.1, 1, k), 0.3, tie * 0.8),
          sag = Math.sin(clamp(k) * Math.PI) * 0.9 * (1 - u),
          x = cx - wide * (1 - u) + 1.2,
          f = Math.sin(u * 30 + Math.sin(v * 5) * 1.1 + noise(u * 5, v * 3, 2) * 2.2);
        return [
          x - sag * 0.5,
          y - (1 - u) * 1.2 * smooth(0.2, 1, k),
          -5.8 + f * 0.3 * (1 - tie * 0.5) + noise(u * 9, v * 4, 5) * 0.22 - tie * 0.2,
        ];
      });
    S.add(
      mesh(
        colours(g, (x, y, z) => {
          const n = noise(x * 2, y * 2, z * 2) * 0.16;
          return [0.52 + n, 0.022, 0.028, 0.62];
        }),
        painted({ side: T.DoubleSide, key: 'cl' }),
      ),
    );
    S.add(
      mesh(
        join([
          paint(
            pipe(
              [
                [cx - W * 0.25, y0 + 0.25, -4.9],
                [cx - 0.4, y0 - 0.1, -4.7],
                [cx + 1.4, y0 + 0.3, -5],
              ],
              0.12,
              8,
              20,
            ),
            '#d69a24',
            0.35,
            0.7,
          ),
          paint(
            at(
              turn(
                [
                  [0, 0],
                  [0.16, -0.1],
                  [0.2, -0.3],
                  [0.12, -0.4],
                  [0.24, -0.6],
                  [0.3, -1.4],
                  [0, -1.4],
                ],
                20,
              ),
              cx - W * 0.22,
              y0 + 0.1,
              -4.75,
            ),
            '#cf8f1e',
            0.5,
            0.4,
          ),
        ]),
        plain,
      ),
    );
  }
}
