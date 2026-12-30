/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Capitals as a cloth would fold them: each is one or two lines, and one long hem runs through all of them. Where it goes
// from one line to the next it still hangs there, only nearly dark.
const LETTERS = {
  A: ['0 0 36 100 72 0', '14 35 58 35'],
  B: ['0 0 0 100 40 100 58 88 58 65 40 53 4 53', '40 53 64 40 64 14 42 0 4 0'],
  C: ['70 80 54 97 32 100 9 82 0 50 9 18 32 0 54 3 70 20'],
  D: ['0 0 0 100 32 100 60 80 68 50 60 20 32 0 4 0'],
  E: ['58 100 0 100 0 0 58 0', '4 52 48 52'],
  F: ['58 100 0 100 0 0', '4 52 48 52'],
  G: ['68 82 52 98 32 100 9 82 0 50 9 18 32 0 54 3 70 20 70 46 42 46'],
  H: ['0 100 0 0', '4 50 60 50', '64 100 64 0'],
  I: ['10 0 10 100'],
  J: ['50 100 50 24 36 2 16 2 2 20'],
  K: ['0 100 0 0', '60 100 6 44', '20 58 64 0'],
  L: ['0 100 0 0 54 0'],
  M: ['0 0 6 100 42 26 78 100 84 0'],
  N: ['0 0 0 100 66 0 66 100'],
  O: ['34 100 9 82 0 50 9 18 34 0 60 18 69 50 60 82 36 100'],
  P: ['0 0 0 100 40 100 61 88 64 73 58 58 40 48 4 48'],
  Q: ['34 100 9 82 0 50 9 18 34 0 60 18 69 50 60 82 36 100', '42 28 74 -6'],
  R: ['0 0 0 100 40 100 60 88 63 74 58 60 40 50 4 50', '32 50 68 0'],
  S: ['60 84 44 99 20 98 4 80 12 60 50 44 62 24 46 2 18 0 2 16'],
  T: ['0 100 70 100', '35 97 35 0'],
  U: ['0 100 0 28 14 4 34 0 54 4 66 28 66 100'],
  V: ['0 100 34 0 68 100'],
  W: ['0 100 22 0 45 72 68 0 90 100'],
  X: ['0 100 66 0', '66 100 0 0'],
  Y: ['0 100 34 48 68 100', '34 48 34 0'],
  Z: ['0 100 62 100 0 0 64 0'],
  0: ['34 100 9 82 0 50 9 18 34 0 60 18 69 50 60 82 36 100'],
  1: ['8 80 32 100 32 0'],
  2: ['2 78 18 98 44 98 60 78 52 52 0 0 62 0'],
  3: ['4 98 58 98 26 58 50 52 62 28 44 2 18 0 2 14'],
  4: ['48 0 48 100 0 32 66 32'],
  5: ['58 100 8 100 4 56 36 60 60 42 58 14 36 0 12 0 0 12'],
  6: ['54 96 24 88 4 54 2 24 22 2 46 4 62 26 52 50 28 56 6 40'],
  7: ['0 100 62 100 22 0'],
  8: ['30 54 8 72 14 94 34 100 54 92 58 72 34 54 6 32 8 10 32 0 58 10 62 30 30 54'],
  9: ['60 60 38 46 12 54 4 76 18 98 44 98 60 78 58 40 40 0'],
  '+': ['6 50 62 50', '34 78 34 22'],
  '−': ['6 50 62 50'],
  '-': ['6 50 62 50'],
  x: ['8 78 58 22', '58 78 8 22'],
  '×': ['8 78 58 22', '58 78 8 22'],
};
const GAP = 0.2; // between two letters, of their height

const lines = (letter) =>
  (LETTERS[letter] ?? LETTERS.I).map((line) => {
    const n = line.split(' ').map((v) => v / 100),
      out = [];
    for (let i = 0; i < n.length; i += 2) out.push([n[i], n[i + 1]]);
    return out;
  });
const width = (letter) => Math.max(...lines(letter).flatMap((l) => l.map((p) => p[0])));

// corners a little rounder: cloth doesn't break
function round(line, share) {
  const out = [line[0]];
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      ka = Math.min(0.45, share / la),
      kc = Math.min(0.45, share / lc);
    const p = [b[0] + (a[0] - b[0]) * ka, b[1] + (a[1] - b[1]) * ka],
      q = [b[0] + (c[0] - b[0]) * kc, b[1] + (c[1] - b[1]) * kc];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4,
        s = 1 - t;
      out.push([0, 1].map((j) => s * s * p[j] + 2 * s * t * b[j] + t * t * q[j]));
    }
  }
  out.push(line.at(-1));
  return out;
}

// One word as strokes in its own box: { strokes: [[[x, y], …], …], w }, letters 1 high
export function word(text) {
  const strokes = [];
  let x = 0;
  for (const letter of text) {
    for (const line of lines(letter)) strokes.push(round(line, 0.13).map(([a, b]) => [a + x, b]));
    x += width(letter) + GAP;
  }
  return { strokes, w: Math.max(0.1, x - GAP) };
}

// All rows as one hem of `n` places: [x, y, how bright, row], where x and y are px. `rows`: [{ text, x, y, w, h }]
export function hem(rows, n) {
  const path = [];
  rows.forEach(({ text, x, y, w, h }, row) => {
    const { strokes, w: wide } = word(text);
    strokes.forEach((line, i) => {
      line.forEach(([a, b], k) => path.push([x + (a / wide) * w, y + h * (1 - b), k ? 1 : 0, row]));
      if (i === strokes.length - 1) path.at(-1)[3] = row;
    });
  });
  const far = [0];
  for (let i = 1; i < path.length; i++) {
    // the dark ways between two lines get fewer places
    const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    far.push(far[i - 1] + l * (path[i][2] ? 1 : 0.45));
  }
  const out = [];
  let i = 1;
  for (let k = 0; k < n; k++) {
    const d = (far.at(-1) * k) / (n - 1);
    while (i < path.length - 1 && far[i] < d) i++;
    const [a, b] = [path[i - 1], path[i]],
      t = Math.min(1, Math.max(0, (d - far[i - 1]) / (far[i] - far[i - 1] || 1)));
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[2], t < 0.5 ? a[3] : b[3]]);
  }
  return out;
}
