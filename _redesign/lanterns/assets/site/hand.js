/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters that burn through the wall. They are strokes of a flat brush that don't touch each other: a letter cut out of
// paper loses its middle as soon as they do. One letter is 1 high, y goes down, and a stroke is a list of [x, y, half its width].
import { PI, cos, hypot, max, sin, atan2, abs } from './paintbox.js';

const NIB = 0.092, // half the width of the brush
  SLIM = 0.44, // and of that, how much is left where it is drawn along its edge
  HELD = -0.62; // the angle it is held at
const bow = (x, y, w, h, from, to, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (from + ((to - from) * i) / n) * PI;
    return [x + w * cos(a), y + h * sin(a)];
  });
// width, then the strokes
const HAND = {
  ' ': [0.3],
  A: [0.86, [[0.37, 0.06], [0.24, 0.48], [0.05, 0.98]], [[0.44, 0], [0.6, 0.46], [0.8, 1]], [[0.34, 0.69], [0.56, 0.68]]],
  B: [0.72, [[0.1, 0.02], [0.1, 0.98]], [[0.29, 0.04], ...bow(0.36, 0.24, 0.24, 0.2, -0.5, 0.45), [0.29, 0.45]], [[0.29, 0.55], ...bow(0.38, 0.76, 0.28, 0.21, -0.5, 0.45), [0.29, 0.97]]],
  C: [0.8, bow(0.46, 0.5, 0.4, 0.48, -0.26, -1.72, 26)],
  D: [0.84, [[0.1, 0.02], [0.1, 0.98]], [[0.3, 0.04], ...bow(0.32, 0.5, 0.46, 0.46, -0.45, 0.45, 20), [0.3, 0.96]]],
  E: [0.66, [[0.1, 0.02], [0.1, 0.98]], [[0.3, 0.06], [0.62, 0.05]], [[0.3, 0.49], [0.54, 0.48]], [[0.3, 0.95], [0.64, 0.94]]],
  F: [0.62, [[0.1, 0.02], [0.1, 0.98]], [[0.3, 0.06], [0.62, 0.05]], [[0.3, 0.5], [0.53, 0.49]]],
  G: [0.88, bow(0.46, 0.5, 0.4, 0.48, -0.24, -1.68, 26), [[0.76, 0.56], [0.77, 0.97]], [[0.5, 0.56], [0.58, 0.555]]],
  H: [0.84, [[0.1, 0.02], [0.1, 0.98]], [[0.74, 0], [0.74, 0.98]], [[0.3, 0.49], [0.55, 0.48]]],
  I: [0.24, [[0.12, 0.02], [0.12, 0.98]]],
  J: [0.52, [[0.4, 0.02], [0.4, 0.68], ...bow(0.2, 0.74, 0.2, 0.22, 0.1, 0.7, 8)]],
  K: [0.78, [[0.1, 0.02], [0.1, 0.98]], [[0.66, 0.02], [0.3, 0.46]], [[0.38, 0.54], [0.74, 1]]],
  L: [0.62, [[0.1, 0.02], [0.1, 0.98]], [[0.3, 0.95], [0.62, 0.93]]],
  M: [1.06, [[0.14, 0.02], [0.08, 0.98]], [[0.31, 0.03], [0.5, 0.74]], [[0.76, 0.02], [0.6, 0.62]], [[0.92, 0], [0.98, 0.98]]],
  N: [0.86, [[0.1, 0.05], [0.1, 0.98]], [[0.25, 0], [0.42, 0.4], [0.62, 0.92]], [[0.76, 0], [0.76, 0.96]]],
  O: [0.96, bow(0.46, 0.5, 0.38, 0.48, -0.56, -1.42, 18), bow(0.5, 0.5, 0.38, 0.48, -0.42, 0.43, 18)],
  P: [0.72, [[0.1, 0.02], [0.1, 1]], [[0.29, 0.05], ...bow(0.36, 0.3, 0.29, 0.25, -0.5, 0.45), [0.29, 0.58]]],
  Q: [0.98, bow(0.46, 0.48, 0.38, 0.46, -0.56, -1.42, 18), bow(0.5, 0.48, 0.38, 0.46, -0.42, 0.34, 18), [[0.58, 0.74], [0.86, 1.08]]],
  R: [0.78, [[0.1, 0.02], [0.1, 1]], [[0.29, 0.05], ...bow(0.36, 0.27, 0.27, 0.22, -0.5, 0.45), [0.29, 0.52]], [[0.36, 0.62], [0.52, 0.8], [0.74, 1.02]]],
  S: [0.66, [...bow(0.35, 0.27, 0.25, 0.24, -0.2, -1.2, 14), [0.4, 0.5], ...bow(0.33, 0.73, 0.27, 0.24, -0.25, 0.8, 14)]],
  T: [0.78, [[0.02, 0.06], [0.76, 0.05]], [[0.39, 0.24], [0.39, 0.98]]],
  U: [0.84, [[0.1, 0.02], [0.1, 0.6], ...bow(0.38, 0.66, 0.28, 0.31, 1, 0.3, 12)], [[0.74, 0], [0.74, 0.98]]],
  V: [0.84, [[0.04, 0], [0.2, 0.44], [0.4, 1]], [[0.76, 0], [0.66, 0.36], [0.5, 0.86]]],
  W: [1.16, [[0.04, 0], [0.28, 0.98]], [[0.5, 0.1], [0.38, 0.8]], [[0.62, 0.02], [0.84, 1]], [[1.1, 0], [0.92, 0.82]]],
  X: [0.8, [[0.06, 0], [0.74, 1]], [[0.72, 0.02], [0.5, 0.36]], [[0.3, 0.64], [0.06, 0.98]]],
  Y: [0.78, [[0.04, 0], [0.32, 0.48]], [[0.72, 0], [0.5, 0.42]], [[0.39, 0.66], [0.39, 0.98]]],
  Z: [0.74, [[0.05, 0.05], [0.7, 0.05]], [[0.6, 0.22], [0.12, 0.8]], [[0.05, 0.95], [0.72, 0.94]]],
  0: [0.76, bow(0.36, 0.5, 0.29, 0.46, -0.56, -1.42, 16), bow(0.4, 0.5, 0.29, 0.46, -0.42, 0.43, 16)],
  1: [0.4, [[0.02, 0.24], [0.13, 0.13]], [[0.28, 0], [0.28, 0.98]]],
  2: [0.68, [...bow(0.32, 0.28, 0.27, 0.27, -0.95, 0.15, 14), [0.3, 0.64], [0.06, 0.94]], [[0.24, 0.95], [0.66, 0.94]]],
  3: [0.64, [...bow(0.28, 0.26, 0.26, 0.23, -0.9, 0.42, 14)], [...bow(0.28, 0.73, 0.3, 0.25, -0.42, 0.85, 16)]],
  4: [0.76, [[0.46, 0], [0.04, 0.66]], [[0.16, 0.7], [0.4, 0.7]], [[0.6, 0.3], [0.6, 0.98]]],
  5: [0.66, [[0.14, 0.04], [0.1, 0.42]], [[0.32, 0.05], [0.6, 0.04]], [...bow(0.28, 0.7, 0.31, 0.28, -0.52, 0.8, 16)]],
  6: [0.7, [[0.5, 0.02], [0.16, 0.4], [0.07, 0.7]], bow(0.36, 0.7, 0.28, 0.27, -0.7, 0.95, 20)],
  7: [0.64, [[0.03, 0.05], [0.6, 0.05]], [[0.54, 0.22], [0.24, 0.98]]],
  8: [0.7, bow(0.34, 0.25, 0.23, 0.22, -0.4, 1.35, 18), bow(0.34, 0.74, 0.28, 0.25, -0.42, 1.36, 20)],
  9: [0.7, bow(0.34, 0.3, 0.28, 0.28, 0.05, 1.7, 20), [[0.63, 0.34], [0.55, 0.66], [0.26, 0.98]]],
  '+': [0.7, [[0.05, 0.54], [0.25, 0.54]], [[0.44, 0.54], [0.64, 0.54]], [[0.345, 0.24], [0.345, 0.84]]],
  '−': [0.6, [[0.06, 0.54], [0.56, 0.54]]],
  '×': [0.66, [[0.08, 0.28], [0.58, 0.82]], [[0.56, 0.28], [0.38, 0.48]], [[0.26, 0.62], [0.1, 0.82]]],
}; // prettier-ignore
HAND['-'] = HAND['−'];
const NONE = [0.5, bow(0.25, 0.5, 0.2, 0.3, 0, 2)];
const LOOSE = 0.17; // between two letters

// the widths come from the way the brush goes, and it is pressed in the middle of a stroke
function pressed(points) {
  const far = [0];
  for (let i = 1; i < points.length; i++)
    far.push(far[i - 1] + hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const long = far[far.length - 1] || 1;
  return points.map(([x, y], i) => {
    const a = points[max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      way = atan2(b[1] - a[1], b[0] - a[0]),
      t = far[i] / long;
    return [
      x,
      y,
      NIB * (SLIM + (1 - SLIM) * abs(sin(way - HELD)) ** 1.4) * (0.82 + 0.3 * sin(PI * t) + 0.12 * (1 - t)),
    ];
  });
}
// a line that bends seldom gets a few more places, so that it can swell
const finer = (points) =>
  points.length > 6
    ? points
    : points.flatMap((p, i) => {
        const q = points[i + 1];
        return q
          ? [0, 1, 2, 3].map((k) => [p[0] + ((q[0] - p[0]) * k) / 4, p[1] + ((q[1] - p[1]) * k) / 4])
          : [p];
      });

// One row: { w, strokes }, from 0, 0
export function write(row) {
  const strokes = [];
  let x = 0;
  for (const letter of row) {
    const [w, ...lines] = HAND[letter] ?? NONE;
    for (const line of lines) strokes.push(pressed(finer(line)).map(([a, b, c]) => [a + x, b, c]));
    x += w + LOOSE;
  }
  return { w: max(0.1, x - LOOSE), strokes };
}

// the same letters as holes for a pair of scissors: one row on a canvas, with its middle at x, y
export function letters(c, text, x, y, high, wide = Infinity) {
  const row = write([...String(text).replace(/x/, '×').toUpperCase()]),
    size = Math.min(high, wide / row.w);
  c.save();
  c.translate(x - (row.w * size) / 2, y - size / 2);
  c.scale(size, size);
  c.lineCap = 'round';
  for (const line of row.strokes)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      c.lineWidth = a[2] + b[2];
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
  c.restore();
}
