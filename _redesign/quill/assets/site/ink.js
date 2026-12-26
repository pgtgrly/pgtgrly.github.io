/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Colours of paper. A row of papers goes from one to the next in close shades, the way they lie in a shop.
import { clamp } from './kit/shape.js';

const line = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const back = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
function lab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => line(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function hex([L, a, b]) {
  const [l, m, s] = [
    (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (L - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ];
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${rgb
    .map((v) =>
      Math.round(clamp(back(Math.max(0, v))) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}
/* a shelf of papers: shelf(t) is the one at t from 0 to 1, taken from `steps` close shades. light: how much paler or darker */
export function shelf(names, steps = 40) {
  const at = names.map(lab);
  const kept = new Map();
  return (t, light = 0) => {
    const k = Math.round(clamp(t) * steps);
    const key = k * 100 + Math.round(light * 40);
    if (!kept.has(key)) {
      const f = (k / steps) * (at.length - 1);
      const i = Math.min(at.length - 2, Math.floor(f));
      const [a, b] = [at[i], at[i + 1]];
      const c = a.map((v, q) => v + (b[q] - v) * (f - i));
      kept.set(key, hex([clamp(c[0] + light, 0.12, 0.97), c[1], c[2]]));
    }
    return kept.get(key);
  };
}
