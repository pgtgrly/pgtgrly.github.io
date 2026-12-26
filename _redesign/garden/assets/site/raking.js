/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Words to rake: the kit's capitals, and the small letters the studio's name needs.
import { GLYPH } from './kit/strokes.js';

const arc = (x, y, rx, ry, a, b, n = 16) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      return [x + rx * Math.cos(t), y + ry * Math.sin(t)];
    }),
  O = () => arc(0.31, 0.31, 0.31, 0.31, 90, 450, 26);
const SMALL = {
  a: [
    0.62,
    [
      O(),
      [
        [0.62, 0.62],
        [0.62, 0],
      ],
    ],
  ],
  b: [
    0.62,
    [
      [
        [0, 1],
        [0, 0],
      ],
      O(),
    ],
  ],
  d: [
    0.62,
    [
      O(),
      [
        [0.62, 1],
        [0.62, 0],
      ],
    ],
  ],
  e: [0.62, [[[0.02, 0.31], [0.62, 0.31], ...arc(0.31, 0.31, 0.31, 0.31, 8, 312, 22)]]],
  g: [0.62, [O(), [[0.62, 0.62], [0.62, 0], ...arc(0.31, 0, 0.31, 0.3, 0, -150, 14)]]],
  i: [
    0.04,
    [
      [
        [0.02, 0.62],
        [0.02, 0],
      ],
      [
        [0.02, 0.92],
        [0.03, 0.92],
      ],
    ],
  ],
  m: [
    0.88,
    [
      [
        [0, 0.62],
        [0, 0],
      ],
      [[0, 0.36], ...arc(0.22, 0.4, 0.22, 0.22, 180, 0, 12), [0.44, 0]],
      [[0.44, 0.36], ...arc(0.66, 0.4, 0.22, 0.22, 180, 0, 12), [0.88, 0]],
    ],
  ],
  n: [
    0.54,
    [
      [
        [0, 0.62],
        [0, 0],
      ],
      [[0, 0.32], ...arc(0.27, 0.35, 0.27, 0.27, 180, 0, 14), [0.54, 0]],
    ],
  ],
  o: [0.62, [O()]],
  r: [
    0.42,
    [
      [
        [0, 0.62],
        [0, 0],
      ],
      [[0, 0.32], ...arc(0.27, 0.35, 0.27, 0.27, 180, 55, 12)],
    ],
  ],
  s: [0.44, [[...arc(0.22, 0.465, 0.2, 0.155, 25, 270, 14), ...arc(0.22, 0.155, 0.22, 0.155, 90, -155, 14)]]],
  t: [
    0.42,
    [
      [[0.19, 0.95], [0.19, 0.18], ...arc(0.36, 0.18, 0.17, 0.18, 180, 280, 8)],
      [
        [0, 0.62],
        [0.4, 0.62],
      ],
    ],
  ],
  u: [
    0.54,
    [
      [[0, 0.62], [0, 0.27], ...arc(0.27, 0.27, 0.27, 0.27, 180, 360, 14), [0.54, 0.62]],
      [
        [0.54, 0.62],
        [0.54, 0],
      ],
    ],
  ],
};
const of = (c) => SMALL[c] || GLYPH[c] || GLYPH[c.toUpperCase()] || GLYPH[' '];

/* lines of text -> strokes in letter heights, x to the right, y down from the top of the first line. "low" is how far a tail hangs under the last line */
export function letter(lines, { gap = 0.22, lead = 1.32 } = {}) {
  const strokes = [],
    wide = lines.map((s) => [...s].reduce((a, c) => a + of(c)[0], 0) + (s.length - 1) * gap);
  lines.forEach((s, li) => {
    let x = 0;
    for (const c of s) {
      const [w, st] = of(c);
      for (const t of st) strokes.push(t.map((p) => [x + p[0], li * lead + 1 - p[1]]));
      x += w + gap;
    }
  });
  return {
    strokes,
    w: Math.max(...wide),
    wide,
    h: 1 + (lines.length - 1) * lead,
    low: /[gjpqy]/.test(lines.at(-1)) ? 0.3 : 0,
  };
}

/* a name as so many lines of about the same length: cut at a space if it can be, or else where a small letter meets a capital */
export function fold(text, lines) {
  const bits = text.split(/(?<=[a-z])(?=[A-Z])|(?<= )/),
    n = bits.length,
    k = Math.min(lines, n);
  let best = null;
  const go = (i, left, got, cost) => {
    if (left === 1) {
      const all = [...got, bits.slice(i).join('').trim()],
        w = Math.max(...all.map((s) => s.length)) + cost;
      if (!best || w < best.w) best = { w, all };
      return;
    }
    for (let j = i + 1; j <= n - left + 1; j++)
      go(j, left - 1, [...got, bits.slice(i, j).join('').trim()], cost + (bits[j - 1].endsWith(' ') ? 0 : 4));
  };
  go(0, k, [], 0);
  return best.all;
}
