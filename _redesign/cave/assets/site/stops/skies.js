/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Calendar marks, points flaked from stone and paths scratched into the ochre.
// The animal painters use the same four pigments as the rest of the wall.
import { curve } from '../hand/sheet.js';
const { PI, cos, sin } = Math;
const ring = (x, y, a, b, from = 0, to = PI * 2, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const q = from + ((to - from) * i) / n;
    return [x + a * cos(q), y + b * sin(q)];
  });

export function skies({ red, coal, gold, pale }, motion, x, y, size) {
  const { r } = red;
  const map = ([a, b]) => [x + a * size, y + b * size];
  const line = (pigment, pts, w, power = 1) => {
    pigment.line(
      pts.map(map),
      size * w,
      (t) => power * (0.85 + 0.23 * sin(12 * t) + 0.1 * sin(25 * t)),
      0.91,
    );
  };
  const spot = (pigment, a, b, h) => {
    pigment.fill(ring(a, b, h, h * (0.88 + 0.3 * r()), 0, PI * 2, 12).map(map), 0.93, 0.002);
  };
  const pearl = (a, b, h) => {
    spot(gold, a, b, h);
    line(coal, ring(a, b, h, h, 0.62, 5.6, 20), 0.023);
    spot(pale, a - 0.18 * h, b + 0.2 * h, h * 0.41);
  };
  if (motion === 'orbit') {
    const orbit = (a, b, tilt) => {
      const path = ring(0, -0.018, a, b).map(([q, v]) => [q, v + tilt * q]);
      for (const part of [path.slice(0, 8), path.slice(14, 28), path.slice(33)]) line(coal, part, 0.018);
      for (let i = 0; i < path.length; i += 2) spot(gold, path[i][0], path[i][1], 0.019);
      return path;
    };
    const near = orbit(1.01, 0.25, 0.23),
      far = orbit(0.83, 0.33, -0.24);
    pearl(...near[20], 0.109);
    pearl(...near[4], 0.092);
    pearl(...far[36], 0.068);
    for (const [a, b, k] of [
      [-0.64, 0.31, 0.111],
      [0.62, -0.18, 0.074],
      [-0.53, -0.46, 0.068],
      [0.96, -0.125, 0.056],
    ]) {
      line(
        pale,
        [
          [a - k, b],
          [a + k, b],
        ],
        0.028,
      );
      line(
        gold,
        [
          [a, b - k],
          [a, b + k],
        ],
        0.036,
      );
      spot(coal, a, b, 0.032);
    }
  } else if (motion === 'pour') {
    // Rain travels through two layers of cloud to the river below.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = (0.4 + 0.25 * i) * side,
          b = 0.23 - 0.08 * i;
        line(coal, ring(a, b, 0.14, 0.106, 0, PI), 0.044);
        line(gold, ring(a, b + 0.052, 0.16, 0.119, 0, PI), 0.043);
      }
      for (let i = 0; i < 16; i++) {
        const d = 0.4 + r() * 0.66,
          b = 0.1 - r() * 0.4;
        line(
          i % 3 ? gold : pale,
          [
            [side * d, b],
            [side * d - 0.08, b - 0.11],
          ],
          0.028 + r() * 0.025,
        );
      }
      for (let i = 0; i < 2; i++) {
        line(
          i ? gold : coal,
          Array.from({ length: 28 }, (_, j) => [
            side * (0.31 + j * 0.025),
            -0.375 + 0.055 * sin(j * 0.65) - 0.093 * i,
          ]),
          0.039,
        );
      }
    }
    for (let i = 0; i < 3; i++) spot(gold, -0.04, -0.57 - 0.1 * i, 0.038 - 0.007 * i);
  } else if (motion === 'attract') {
    // A ribbon of stone points bends toward each pole.
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const h = 0.5 + 0.14 * i;
        const thread = curve(
          [
            [sign * 0.35, 0.31],
            [sign * h, 0.38],
            [sign * (h + 0.22), 0.09],
            [sign * (h + 0.12), -0.23],
            [sign * 0.33, -0.65],
          ],
          22,
        );
        line(i === 1 ? coal : gold, thread, 0.024);
      }
      for (let i = 0; i < 7; i++) {
        const x = sign * (0.51 + 0.51 * r()),
          y = 0.29 - 0.112 * i;
        const tilt = sign * (0.6 - 0.2 * i);
        const outline = [
          [0, 0.091],
          [0.068, 0.003],
          [0.049, -0.081],
          [0, -0.048],
          [-0.049, -0.081],
          [-0.068, 0.003],
          [0, 0.091],
        ].map(([a, b]) => [x + a * cos(tilt) - b * sin(tilt), y + a * sin(tilt) + b * cos(tilt)]);
        (i % 2 ? pale : gold).fill(outline.map(map), 0.9, 0.002);
        line(coal, outline, 0.015);
      }
    }
  }
}
// On the raised boss where the fuse belongs, a palm-sized carving tells
// a second part of the story: the bird, the night sky or a pair of fish.
export function carving({ coal, red, gold, pale }, motion, [x, y, r]) {
  const on = ([a, b]) => [x + a * r, y + (b + 0.21) * r];
  const cut = (pigment, points, width = 0.083) => {
    pigment.line(points.map(on), width * r, (t) => 0.84 + 0.16 * sin(11 * t), 0.96);
  };
  const shape = (points, pigment = red) => {
    pigment.fill(points.map(on), 0.93, 0.0023);
    cut(coal, [...points, points[0]], 0.075);
  };
  const eye = (a, b, d) => coal.fill(ring(a, b, d, d, 0, 2 * PI, 10).map(on), 1, 0.001);
  if (motion === 'pour') {
    for (const sign of [-1, 1]) {
      const point = ([a, b]) => [a * sign, (b + 0.29) * sign];
      shape(
        [
          [-0.62, 0.21],
          [-0.32, 0.04],
          [-0.04, 0.19],
          [0.31, 0.16],
          [0.59, 0.02],
          [0.31, -0.16],
          [-0.06, -0.2],
          [-0.32, -0.04],
          [-0.62, -0.2],
        ].map(point),
        sign === 1 ? red : gold,
      );
      cut(
        pale,
        [
          [0.15, 0.13],
          [0.093, 0],
          [0.15, -0.13],
        ].map(point),
      );
      eye(...point([0.31, 0.02]), 0.05);
      for (let i = 0; i < 3; i++)
        cut(
          coal,
          [
            [0.02 - 0.09 * i, 0.071],
            [-0.05 - 0.09 * i, -0.08],
          ].map(point),
          0.05,
        );
    }
  } else if (motion === 'orbit') {
    shape(
      [...ring(-0.13, 0.02, 0.57, 0.58, 1.13, 5.38, 24), ...ring(0.16, 0.065, 0.52, 0.48, 4.83, 1.66, 19)],
      gold,
    );
    for (const [a, b, d] of [
      [0.26, 0.03, 0.2],
      [0.58, 0.34, 0.11],
      [0.53, -0.27, 0.087],
    ]) {
      cut(
        red,
        [
          [a - d, b],
          [a + d, b],
        ],
        0.086,
      );
      cut(
        red,
        [
          [a, b - d],
          [a, b + d],
        ],
        0.093,
      );
      eye(a, b, d * 0.32);
    }
  } else if (motion === 'attract') {
    // A bird in flight follows the winding line of flint.
    shape([
      [-0.7, 0.42],
      [-0.35, 0.37],
      [-0.06, 0.18],
      [0.17, 0.06],
      [0.31, 0.29],
      [0.54, 0.28],
      [0.77, 0.15],
      [0.53, 0.11],
      [0.28, -0.14],
      [0.014, -0.18],
      [-0.37, -0.5],
      [-0.62, -0.46],
      [-0.31, -0.22],
      [-0.64, -0.23],
      [-0.17, -0.02],
    ]);
    for (let i = 0; i < 4; i++)
      cut(coal, [
        [-0.52 + i * 0.15, 0.59],
        [-0.16 + i * 0.08, 0.13],
      ]);
    cut(gold, [
      [-0.19, 0.09],
      [0.04, -0.09],
      [0.26, -0.02],
    ]);
    eye(0.43, 0.21, 0.057);
  }
}
