/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Block capitals: an outline and its holes. w, h, how thick upright and flat strokes are, and how much corner is cut off.
export const BLOCK = {
  P: (w, h, t, b, c) => {
    const m = h * 0.4;
    return [
      [
        [0, 0],
        [t, 0],
        [t, m],
        [w - c, m],
        [w, m + c],
        [w, h - c],
        [w - c, h],
        [0, h],
      ],
      [
        [t, m + b],
        [w - t - c * 0.4, m + b],
        [w - t, m + b + c * 0.4],
        [w - t, h - b - c * 0.4],
        [w - t - c * 0.4, h - b],
        [t, h - b],
      ],
    ];
  },
  R: (w, h, t, b, c) => {
    const m = h * 0.42;
    return [
      [
        [0, 0],
        [t, 0],
        [t, m],
        [w * 0.4, m],
        [w - t * 1.12, 0],
        [w, 0],
        [w * 0.4 + t * 1.16, m],
        [w - c, m],
        [w, m + c],
        [w, h - c],
        [w - c, h],
        [0, h],
      ],
      [
        [t, m + b],
        [w - t - c * 0.4, m + b],
        [w - t, m + b + c * 0.4],
        [w - t, h - b - c * 0.4],
        [w - t - c * 0.4, h - b],
        [t, h - b],
      ],
    ];
  },
  A: (w, h, t, b, c) => {
    const a = t * 0.62,
      q = h * 0.22,
      s = (y) => ((w / 2 - a) * y) / h,
      i = t * 1.04;
    return [
      [
        [0, 0],
        [w / 2 - a, h],
        [w / 2 + a, h],
        [w, 0],
        [w - i, 0],
        [w - i - s(q), q],
        [i + s(q), q],
        [i, 0],
      ],
      [
        [i + s(q + b), q + b],
        [w - i - s(q + b), q + b],
        [w / 2 + a * 0.12, h - b * 1.5],
        [w / 2 - a * 0.12, h - b * 1.5],
      ],
    ];
  },
  N: (w, h, t, b) => {
    const d = h * 0.42;
    return [
      [
        [0, 0],
        [t, 0],
        [t, h - d],
        [w - t, 0],
        [w, 0],
        [w, h],
        [w - t, h],
        [w - t, d],
        [t, h],
        [0, h],
      ],
    ];
  },
  V: (w, h, t, b) => {
    const a = t * 0.6,
      i = t * 1.06;
    return [
      [
        [0, h],
        [w / 2 - a, 0],
        [w / 2 + a, 0],
        [w, h],
        [w - i, h],
        [w / 2, b * 1.7],
        [i, h],
      ].reverse(),
    ];
  },
  G: (w, h, t, b, c) => {
    const k = c * 0.45,
      m = h * 0.47;
    return [
      [
        [c, 0],
        [w - c, 0],
        [w, c],
        [w, m],
        [w * 0.5, m],
        [w * 0.5, m - b],
        [w - t, m - b],
        [w - t, b + k],
        [w - t - k, b],
        [t + k, b],
        [t, b + k],
        [t, h - b - k],
        [t + k, h - b],
        [w - t - k, h - b],
        [w - t, h - b - k],
        [w - t, h * 0.68],
        [w, h * 0.68],
        [w, h - c],
        [w - c, h],
        [c, h],
        [0, h - c],
        [0, c],
      ],
    ];
  },
};

export const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
};
