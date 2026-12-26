/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters as strokes, for stars and for lances: the toolbox’s capitals, a few signs more, and small ones.
import { GLYPH } from './kit/strokes.js';
import { clamp, mix, TAU } from './kit/shape.js';

export const len = (s) => {
  let l = 0;
  for (let i = 1; i < s.length; i++) l += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  return l;
};
// n points spread evenly along some strokes
export function along(strokes, gap) {
  const out = [];
  for (const s of strokes) {
    const L = len(s),
      n = Math.max(1, Math.round(L / gap));
    let j = 1,
      d0 = 0;
    for (let i = 0; i <= n; i++) {
      const d = (L * i) / n;
      for (;;) {
        const l = Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]);
        if (d0 + l >= d - 1e-6 || j === s.length - 1) {
          const t = l ? clamp((d - d0) / l) : 0;
          out.push([mix(s[j - 1][0], s[j][0], t), mix(s[j - 1][1], s[j][1], t)]);
          break;
        }
        d0 += l;
        j++;
      }
    }
  }
  return out;
}
export const ring = (x, y, r, a = 0, b = TAU, n = 40, ry = r) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos(a + ((b - a) * i) / n),
    y + ry * Math.sin(a + ((b - a) * i) / n),
  ]);
export const OTHER = {
  '?': [
    0.42,
    [
      [...ring(0.21, 0.77, 0.21, 2.9, -1.05, 12, 0.23), [0.2, 0.42], [0.2, 0.3]],
      [
        [0.2, 0.02],
        [0.21, 0.03],
      ],
    ],
  ],
  ',': [
    0.06,
    [
      [
        [0.05, 0.05],
        [0, -0.13],
      ],
    ],
  ],
  '#': [
    0.6,
    [
      [
        [0.1, 0.1],
        [0.26, 0.9],
      ],
      [
        [0.36, 0.1],
        [0.52, 0.9],
      ],
      [
        [0, 0.34],
        [0.58, 0.34],
      ],
      [
        [0.03, 0.66],
        [0.6, 0.66],
      ],
    ],
  ],
  '*': [
    0.6,
    [0, 1, 2].map((i) => {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      return [
        [0.3 - 0.3 * Math.cos(a), 0.5 - 0.3 * Math.sin(a)],
        [0.3 + 0.3 * Math.cos(a), 0.5 + 0.3 * Math.sin(a)],
      ];
    }),
  ],
};
// small letters, for a sign that keeps the studio's own spelling
const X = 0.66,
  o = (x = 0.32) => ring(x, 0.33, 0.32, 0, TAU, 26, 0.33),
  c = (a, b, x = 0.32) => ring(x, 0.33, 0.32, a, b, 20, 0.33),
  hook = (x, w, h = X) => [
    [x, 0],
    [x, h - w / 2],
    ...ring(x + w / 2, h - w / 2, w / 2, Math.PI, 0, 12),
    [x + w, 0],
  ];
export const SMALL = {
  a: [
    0.64,
    [
      o(),
      [
        [0.64, X],
        [0.64, 0],
      ],
    ],
  ],
  b: [
    0.64,
    [
      [
        [0, 1],
        [0, 0],
      ],
      o(),
    ],
  ],
  c: [0.6, [c(0.75, TAU - 0.75)]],
  d: [
    0.64,
    [
      o(),
      [
        [0.64, 1],
        [0.64, 0],
      ],
    ],
  ],
  e: [0.64, [[[0.02, 0.35], [0.63, 0.35], ...c(0.1, TAU - 0.7)]]],
  f: [
    0.4,
    [
      [
        [0.4, 1],
        [0.3, 1],
        [0.16, 0.86],
        [0.16, 0],
      ],
      [
        [0, X],
        [0.36, X],
      ],
    ],
  ],
  g: [0.64, [o(), [[0.64, X], [0.64, -0.08], ...ring(0.32, -0.04, 0.32, 0, -2.5, 14, 0.26)]]],
  h: [
    0.56,
    [
      [
        [0, 1],
        [0, 0],
      ],
      hook(0, 0.56),
    ],
  ],
  i: [
    0.03,
    [
      [
        [0, X],
        [0, 0],
      ],
      [
        [0, 0.9],
        [0.01, 0.91],
      ],
    ],
  ],
  j: [
    0.2,
    [
      [
        [0.2, X],
        [0.2, -0.1],
        [0.06, -0.28],
        [0, -0.28],
      ],
      [
        [0.2, 0.9],
        [0.21, 0.91],
      ],
    ],
  ],
  k: [
    0.5,
    [
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0.46, X],
        [0, 0.24],
      ],
      [
        [0.16, 0.38],
        [0.5, 0],
      ],
    ],
  ],
  l: [
    0.03,
    [
      [
        [0, 1],
        [0, 0],
      ],
    ],
  ],
  m: [
    0.96,
    [
      [
        [0, X],
        [0, 0],
      ],
      hook(0, 0.48),
      hook(0.48, 0.48),
    ],
  ],
  n: [
    0.56,
    [
      [
        [0, X],
        [0, 0],
      ],
      hook(0, 0.56),
    ],
  ],
  o: [0.64, [o()]],
  p: [
    0.64,
    [
      [
        [0, X],
        [0, -0.3],
      ],
      o(),
    ],
  ],
  q: [
    0.64,
    [
      [
        [0.64, X],
        [0.64, -0.3],
      ],
      o(),
    ],
  ],
  r: [
    0.36,
    [
      [
        [0, X],
        [0, 0],
      ],
      [
        [0, 0.42],
        [0.14, 0.62],
        [0.36, X],
      ],
    ],
  ],
  s: [
    0.46,
    [
      [
        ...ring(0.23, 0.49, 0.2, 0.5, Math.PI * 1.5, 12, 0.165),
        ...ring(0.23, 0.165, 0.23, Math.PI / 2, -2.6, 12, 0.165),
      ],
    ],
  ],
  t: [
    0.36,
    [
      [
        [0.14, 0.92],
        [0.14, 0.12],
        [0.22, 0],
        [0.36, 0],
      ],
      [
        [0, X],
        [0.34, X],
      ],
    ],
  ],
  u: [
    0.56,
    [
      [[0, X], [0, 0.28], ...ring(0.28, 0.28, 0.28, Math.PI, TAU, 14), [0.56, X]],
      [
        [0.56, 0.3],
        [0.56, 0],
      ],
    ],
  ],
  v: [
    0.56,
    [
      [
        [0, X],
        [0.28, 0],
        [0.56, X],
      ],
    ],
  ],
  w: [
    0.88,
    [
      [
        [0, X],
        [0.22, 0],
        [0.44, 0.56],
        [0.66, 0],
        [0.88, X],
      ],
    ],
  ],
  x: [
    0.52,
    [
      [
        [0, X],
        [0.52, 0],
      ],
      [
        [0.52, X],
        [0, 0],
      ],
    ],
  ],
  y: [
    0.56,
    [
      [
        [0, X],
        [0.28, 0],
      ],
      [
        [0.56, X],
        [0.16, -0.3],
      ],
    ],
  ],
  z: [
    0.5,
    [
      [
        [0, X],
        [0.5, X],
        [0, 0],
        [0.5, 0],
      ],
    ],
  ],
};
export const letter = (c) => GLYPH[c] || OTHER[c],
  wide = (s, gap = 0.28, sx = 1) =>
    [...s].reduce((a, c) => a + (c === ' ' ? 0.06 : (letter(c) || GLYPH[' '])[0]) * sx + gap, -gap);
