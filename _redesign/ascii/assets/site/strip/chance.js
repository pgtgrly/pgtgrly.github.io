/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same numbers every time.
export const dice = (p) => {
  const s = Math.sin(p * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
export const ease = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [ease(0, 1, x - i), ease(0, 1, y - j)];
  const at = (a, b) => dice(a + b * 57.3);
  const upper = at(i, j) * (1 - f) + at(i + 1, j) * f;
  const lower = at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f;
  return upper * (1 - g) + lower * g;
};
