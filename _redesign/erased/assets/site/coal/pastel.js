/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { loops } from '../marks.js';
import { rng } from './gl.js';

// The sheet is turned under the stick. Pairing intersections leaves the holes in the drawing open.
export function hatch(app, at, z, put, turn) {
  const paths = loops(app, 1.4);
  const random = rng(62 + turn);
  const tilt = turn % 2 ? -0.51 : 0.43;
  const paper = ([x, y]) => [at[0] + z * x, at[1] - z * y];
  const rough = (path, w = 0.009) =>
    path.map(([x, y]) => paper([x + (random() - 0.5) * w, y + (random() - 0.5) * w]));
  const trace = (path, t = 0.1, pen = 0.009, pigment = 'r', weight = 0.9, d = 0.5) => {
    put(rough(path), t, d, z * pen, weight, pigment);
  };
  // Construction lines, then a broad sweep of pastel across the charcoal edge.
  for (const path of paths) {
    const loop = [...path, path[0]];
    trace(
      loop.map(([x, y]) => [x + 0.018, y - 0.03]),
      0,
      0.044,
      'r',
      0.68,
    );
    trace(loop, 0.04, 0.026, 'r');
    trace(loop, 0.34, 0.016, 'b');
  }
  for (let row = -32; row <= 32; row++) {
    const y = row * 0.02;
    const ends = [];
    for (const path of paths) {
      let p = path.at(-1);
      for (const q of path) {
        const a = p[1] + tilt * p[0],
          b = q[1] + tilt * q[0];
        if (a > y !== b > y) ends.push(p[0] + ((y - a) * (q[0] - p[0])) / (b - a));
        p = q;
      }
    }
    ends.sort((a, b) => a - b);
    for (let k = 1; k < ends.length; k += 2) {
      const a = ends[k - 1],
        b = ends[k];
      const path = Array.from({ length: 9 }, (_, i) => {
        const x = a + ((b - a) * i) / 8;
        return [x, y - x * tilt];
      });
      if (row % 2) path.reverse();
      trace(path, 0.63 - row * 0.009, 0.035, 'b', 0.82 + 0.18 * random(), 0.14);
      if (row % 4 === 0) trace(path, 0.68 - row * 0.009, 0.009, 'r', 0.56, 0.13);
    }
  }
  const { sin, cos, PI } = Math;
  const arc = (x, y, rx, ry, skew, phase = 0, sweep = 2 * PI) =>
    Array.from({ length: 68 }, (_, i) => {
      const a = phase + (sweep * i) / 67;
      return [x + rx * cos(a), y + ry * sin(a) + skew * cos(a)];
    });
  if (app.motion === 'attract') {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const x = side * (0.12 + 0.052 * k);
        trace(
          [
            [x, 0.38],
            [x, 0.49],
            [x * 1.22, 0.615],
            [x * 1.63, 0.69],
            [x * 1.84, 0.61],
          ],
          0.37 + k * 0.07,
          0.01,
          k % 2 ? 'r' : 'b',
        );
        for (let n = 0; n < 5; n++) {
          const x = side * (0.46 + random() * 0.15),
            y = 0.41 - random() * 0.58;
          trace(
            [
              [x + 0.02 * side, y + 0.029],
              [x, y],
            ],
            0.12 + 0.6 * random(),
            0.014,
          );
        }
      }
    }
  } else if (app.motion === 'orbit') {
    for (const sign of [-1, 1]) {
      trace(arc(0, -0.027, 0.64, 0.165, sign * 0.26, -0.5, 0.87 * PI), 0.25, 0.009, 'r', 0.75);
      trace(arc(0, -0.027, 0.64, 0.165, sign * 0.26, 2.4, 0.8 * PI), 0.55, 0.015, 'r', 0.6);
      trace(arc(0.61 * sign, 0.26, 0.028, 0.028, 0), 0.6, 0.035, 'b', 1, 0.12);
    }
    for (let i = 0; i < 10; i++) {
      const x = (random() - 0.5) * 1.24,
        y = 0.46 + random() * 0.2,
        w = 0.015 + random() * 0.03;
      trace(
        [
          [x - w, y],
          [x + w, y],
        ],
        0.54 + i * 0.021,
        0.013,
      );
      trace(
        [
          [x, y - w],
          [x, y + w],
        ],
        0.54 + i * 0.021,
        0.013,
      );
    }
  } else if (app.motion === 'pour') {
    for (let i = 0; i < 23; i++) {
      const x = (random() - 0.5) * 1.18,
        y = 0.57 - random() * 0.71;
      if (Math.abs(x) < 0.26) continue;
      trace(
        [
          [x + 0.04, y + 0.095],
          [x, y],
        ],
        0.29 + random() * 0.42,
        0.012,
        i % 2 ? 'r' : 'b',
        0.8,
        0.15,
      );
    }
    for (let i = 0; i < 3; i++)
      trace(
        arc(0, -0.445, 0.37 + 0.106 * i, 0.043 + i * 0.017, 0),
        0.33 + i * 0.08,
        0.011,
        i % 2 ? 'r' : 'b',
      );
  } else {
    trace(arc(0, 0, 0.57, 0.57, 0, 1.4, 4.85), 0.5, 0.009);
  }
}
