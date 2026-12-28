/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours the stones come in, and how a drawing becomes a field of them.
/* The colours that dominoes come in */
export const INK = {
  ivory: '#f1e7d0',
  white: '#f6f4ee',
  red: '#d42a20',
  dark: '#8e1518',
  navy: '#14284f',
  blue: '#1c5cb0',
  sky: '#74b4dc',
  pale: '#bfe0ec',
  yellow: '#f6bf26',
  orange: '#ef7a1c',
  green: '#1c8a55',
  mint: '#8fd0ae',
  pink: '#f0a0a4',
  black: '#1b1c20',
};
export const NAMES = Object.keys(INK);
export const RGB = NAMES.map((n) => [1, 3, 5].map((i) => parseInt(INK[n].slice(i, i + 2), 16)));
export const code = (n) => NAMES.indexOf(n);
export const near = (r, g, b) => {
  let best = 0;
  let least = 1e9;
  for (let i = 0; i < RGB.length; i++) {
    const c = RGB[i];
    const d = 2 * (c[0] - r) ** 2 + 4 * (c[1] - g) ** 2 + 3 * (c[2] - b) ** 2;
    if (d < least) {
      least = d;
      best = i;
      if (d === 0) break;
    }
  }
  return best;
};

export const sheet = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true });
};
// a drawing made BIG times too large, back down to dominoes: most of a cell decides its colour
export const BIG = 8;
export function read(c) {
  const cols = c.canvas.width / BIG;
  const { data } = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
  return (x, y) => {
    const votes = {};
    for (let j = 1; j < BIG; j += 2)
      for (let i = 1; i < BIG; i += 2) {
        const q = ((y * BIG + j) * cols * BIG + x * BIG + i) * 4;
        const k = near(data[q], data[q + 1], data[q + 2]);
        votes[k] = (votes[k] ?? 0) + 1;
      }
    return +Object.keys(votes).reduce((a, b) => (votes[a] >= votes[b] ? a : b));
  };
}
