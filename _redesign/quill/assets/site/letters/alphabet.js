/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of this world, A to Z: the way a broad pen would go, on a square from 0 to 1. The pen makes them thick and thin.
const arc = (cx, cy, rx, ry, from, to, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const line = (...p) => p;
const stem = (x = 0) => line([x, 0], [x, 1]);
const bowl = (x, right, low, high) => [
  [0.14, high],
  ...arc(x, (low + high) / 2, right - x, (high - low) / 2, 90, -90),
  [0.14, low],
];

/* wide: how wide the letter is next to the others; go: its strokes */
export const LETTERS = {
  A: { wide: 1.14, go: [line([0, 0], [0.5, 1]), line([0.5, 1], [1, 0]), line([0.15, 0.2], [0.86, 0.2])] },
  B: { wide: 0.9, go: [stem(), bowl(0.46, 0.88, 0.54, 1), bowl(0.48, 1, 0, 0.54)] },
  C: { wide: 0.96, go: [arc(0.55, 0.5, 0.55, 0.5, 48, 312)] },
  D: { wide: 1, go: [stem(), bowl(0.42, 1, 0, 1)] },
  E: {
    wide: 0.8,
    go: [stem(), line([0, 1], [1, 1]), line([0, 0.52], [0.82, 0.52]), line([0, 0], [1, 0])],
  },
  F: { wide: 0.78, go: [stem(), line([0, 1], [1, 1]), line([0, 0.5], [0.82, 0.5])] },
  G: { wide: 1.02, go: [arc(0.53, 0.5, 0.53, 0.5, 46, 322), line([0.62, 0.45], [1, 0.45], [0.95, 0.17])] },
  H: { wide: 0.98, go: [stem(), stem(1), line([0, 0.5], [1, 0.5])] },
  I: { wide: 0.3, go: [stem(0.5)] },
  J: { wide: 0.66, go: [[[1, 1], [1, 0.34], ...arc(0.5, 0.32, 0.5, 0.32, 0, -165)]] },
  K: { wide: 0.98, go: [stem(), line([1, 1], [0.1, 0.42]), line([0.34, 0.6], [1, 0])] },
  L: { wide: 0.76, go: [stem(), line([0, 0], [1, 0])] },
  M: { wide: 1.26, go: [stem(), line([0, 1], [0.5, 0.18]), line([0.5, 0.18], [1, 1]), stem(1)] },
  N: { wide: 1, go: [stem(), line([0, 1], [1, 0]), stem(1)] },
  O: { wide: 1.08, go: [arc(0.5, 0.5, 0.5, 0.5, 90, 450)] },
  P: { wide: 0.88, go: [stem(), bowl(0.46, 1, 0.42, 1)] },
  Q: { wide: 1.08, go: [arc(0.5, 0.5, 0.5, 0.5, 90, 450), line([0.55, 0.3], [1.04, -0.06])] },
  R: { wide: 0.94, go: [stem(), bowl(0.45, 0.94, 0.46, 1), line([0.42, 0.46], [1, 0])] },
  S: {
    wide: 0.82,
    go: [[...arc(0.5, 0.755, 0.46, 0.245, 38, 250), ...arc(0.5, 0.265, 0.5, 0.265, 75, -148)]],
  },
  T: { wide: 0.92, go: [line([0, 1], [1, 1]), stem(0.5)] },
  U: { wide: 0.96, go: [[[0, 1], [0, 0.4], ...arc(0.5, 0.38, 0.5, 0.38, 180, 360), [1, 0.4], [1, 1]]] },
  V: { wide: 1.04, go: [line([0, 1], [0.5, 0]), line([0.5, 0], [1, 1])] },
  W: {
    wide: 1.42,
    go: [
      line([0, 1], [0.27, 0]),
      line([0.27, 0], [0.5, 0.82]),
      line([0.5, 0.82], [0.73, 0]),
      line([0.73, 0], [1, 1]),
    ],
  },
  X: { wide: 0.98, go: [line([0, 1], [1, 0]), line([1, 1], [0, 0])] },
  Y: { wide: 0.96, go: [line([0, 1], [0.5, 0.46]), line([1, 1], [0.5, 0.46]), line([0.5, 0.46], [0.5, 0])] },
  Z: { wide: 0.88, go: [line([0, 1], [1, 1]), line([1, 1], [0, 0]), line([0, 0], [1, 0])] },
};
const NIB = (14 * Math.PI) / 180; // how the pen is held

/* A letter as strokes in pixels: [[x, y, half width]…] for each, inside a box w wide and h high, the thickest part 2 × r wide */
export function strokes(letter, w, h, r, contrast = 0.52) {
  const form = LETTERS[letter] ?? LETTERS.I;
  const thin = r * contrast; // how much thinner than thick
  return form.go.map((stroke) => {
    const p = stroke.map(([x, y]) => [r + x * (w - 2 * r), r + y * (h - 2 * r)]);
    return p.map((_, i) => {
      const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const half = thin + (r - thin) * (0.5 - 0.5 * Math.cos(2 * (way - NIB)));
      // thin or thick, every stroke reaches the edge of the box and no further
      return [half + stroke[i][0] * (w - 2 * half), half + stroke[i][1] * (h - 2 * half), half];
    });
  });
}
