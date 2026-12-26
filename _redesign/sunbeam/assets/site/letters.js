/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name's letters as lines, one high, with y going down. Drawn thick they are round and heavy: they belong to this world only.
import { TAU, mix } from './draw.js';

const FINE = 16; // points to a half circle
const curve = (x, y, rx, ry, from, to) => {
  const n = Math.max(3, Math.round((Math.abs(to - from) / Math.PI) * FINE));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n);
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
};
const Q = TAU / 4;

// width, then the strokes
const SHAPES = {
  P: [0.6, [[[0, 1], [0, 0], [0.31, 0], ...curve(0.31, 0.29, 0.29, 0.29, -Q, Q), [0, 0.58]]]],
  R: [
    0.62,
    [
      [[0, 1], [0, 0], [0.31, 0], ...curve(0.31, 0.27, 0.29, 0.27, -Q, Q), [0, 0.54]],
      [
        [0.27, 0.54],
        [0.62, 1],
      ],
    ],
  ],
  A: [
    0.72,
    [
      [[0, 1], [0, 0.36], ...curve(0.36, 0.36, 0.36, 0.36, -2 * Q, 0), [0.72, 1]],
      [
        [0, 0.62],
        [0.72, 0.62],
      ],
    ],
  ],
  N: [
    0.68,
    [
      [
        [0, 1],
        [0, 0],
        [0.68, 1],
        [0.68, 0],
      ],
    ],
  ],
  V: [
    0.74,
    [
      [
        [0, 0],
        [0.37, 1],
        [0.74, 0],
      ],
    ],
  ],
  G: [0.8, [[...curve(0.42, 0.5, 0.42, 0.5, -0.86, -TAU + 0.5), [0.8, 0.56], [0.46, 0.56]]]],
};
const GAP = 0.46; // between two letters, middle of the line to middle of the line
const LEAD = 1.5; // from one line of letters to the next

// Lines of words to { letters: [{ x, y, w, strokes }], w, h }, centred on 0, 0
export function write(lines) {
  const letters = [],
    h = 1 + (lines.length - 1) * LEAD;
  let w = 0;
  lines.forEach((text, row) => {
    const drawn = [...text].map((k) => SHAPES[k] ?? [0.4, []]),
      long = drawn.reduce((sum, [wide]) => sum + wide, 0) + GAP * (drawn.length - 1);
    let x = -long / 2;
    w = Math.max(w, long);
    for (const [wide, strokes] of drawn) {
      const y = row * LEAD - h / 2;
      if (strokes.length)
        letters.push({
          x: x + wide / 2,
          y: y + 0.5,
          w: wide,
          strokes: strokes.map((s) => s.map(([a, b]) => [a + x, b + y])),
        });
      x += wide + GAP;
    }
  });
  return { letters, w, h };
}

// places along the strokes, `gap` apart: [x, y, the way the line runs]
export function along(strokes, gap) {
  const out = [];
  for (const s of strokes)
    for (let i = 1; i < s.length; i++) {
      const [ax, ay] = s[i - 1],
        [bx, by] = s[i],
        long = Math.hypot(bx - ax, by - ay),
        n = Math.max(1, Math.round(long / gap)),
        way = Math.atan2(by - ay, bx - ax);
      for (let k = 0; k < n; k++) out.push([mix(ax, bx, k / n), mix(ay, by, k / n), way]);
    }
  return out;
}
