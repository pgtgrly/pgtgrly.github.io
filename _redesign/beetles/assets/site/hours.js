/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One day, from the blue hour to the next sunrise. An hour is a number: 0 before sunrise, 1 a bright morning, 2 the garden at dusk,
// 3 the night, 4 the sun comes up. Between two of them everything is mixed.
import { clip, ease, mix } from './paintbox.js';
import { way } from './way.js';

const HOURS = [
  { sun: [-0.12, 0.2, -0.97], hot: [1.5, 0.72, 0.42], air: [0.17, 0.235, 0.33], lamp: 2.3, bright: 1, pitch: 0.17, light: 1 },
  { sun: [-0.42, 0.72, -0.55], hot: [3.6, 3.1, 1.9], air: [0.62, 0.78, 0.34], lamp: 0.7, bright: 1.05, pitch: -0.1, light: 0.95 },
  { sun: [0.55, 0.16, -0.8], hot: [2.6, 0.95, 0.34], air: [0.10, 0.045, 0.075], lamp: 2.4, bright: 1.1, pitch: 0, light: 1.05 },
  { sun: [0.42, 0.62, -0.66], hot: [0.36, 0.46, 0.8], air: [0.012, 0.02, 0.06], lamp: 3, bright: 1, pitch: -0.1, light: 1.1 },
  { sun: [-0.1, 0.16, -0.98], hot: [4.2, 2.5, 1.15], air: [0.95, 0.52, 0.36], lamp: 1.1, bright: 0.9, pitch: 0.17, light: 0.95 },
]; // prettier-ignore
const clock = way([
  [0, [0], true],
  [0.26, [0], true],
  [0.6, [1], true],
  [1.12, [1], true],
  [1.4, [2], true],
  [3.03, [2], true],
  [3.24, [3], true],
  [3.6, [3], true],
  [3.86, [4], true],
]);
export function hour(u) {
  const h = clock.at(u)[0],
    i = Math.min(3, Math.floor(h)),
    k = ease(h - i),
    [a, b] = [HOURS[i], HOURS[i + 1]],
    o = { from: i, k };
  for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((v, q) => mix(v, b[n][q], k)) : mix(a[n], b[n], k);
  return o;
}
// 0 before a, 1 after b
export const step = (u, a, b) => ease(clip((u - a) / (b - a)));
