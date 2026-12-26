/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// White roofs on white card: only light and shadow. A few cities are known by what stands there; any other gets houses.
import { rng, clamp } from '../kit/shape.js';
import { ring } from './sheet.js';

const WHITE = '#f6f1e6';
/* each is drawn from its left foot, w wide and h high, as one line of points; more: what stands in it or on it */
const KINDS = {
  steps(w, h) {
    const n = 4;
    const p = [[0, 0], [0, h * 0.6]];
    for (let i = 1; i <= n; i++) p.push([(w * 0.42 * i) / n, h * (0.6 + (0.3 * (i - 1)) / n)], [(w * 0.42 * i) / n, h * (0.6 + (0.3 * i) / n)]);
    p.push([w * 0.44, h], [w * 0.56, h]);
    return [...p, ...p.slice(0, -2).reverse().map(([x, y]) => [w - x, y])];
  },
  bell(w, h) {
    const p = [[0, 0], [0, h * 0.62], [w * 0.1, h * 0.66], [w * 0.2, h * 0.74], [w * 0.25, h * 0.86], [w * 0.32, h * 0.95], [w * 0.5, h]];
    return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [w - x, y])];
  },
  house: (w, h) => [[0, 0], [0, h * 0.62], [w / 2, h * 0.95], [w, h * 0.62], [w, 0]],
  flat: (w, h) => [[0, 0], [0, h * 0.8], [w * 0.12, h * 0.8], [w * 0.12, h * 0.88], [w * 0.88, h * 0.88], [w * 0.88, h * 0.8], [w, h * 0.8], [w, 0]],
  tower: (w, h) => [[0, 0], [0, h * 0.9], [w * 0.2, h], [w * 0.2, h * 1.08], [w * 0.8, h * 1.08], [w * 0.8, h], [w, h * 0.9], [w, 0]],
  dome(w, h) {
    const r = w * 0.34;
    return [[0, 0], [0, h * 0.5], [w * 0.16, h * 0.5], [w * 0.16, h * 0.62], ...ring(w / 2, h * 0.62, r, Math.PI, 0, 14), [w * 0.84, h * 0.62], [w * 0.84, h * 0.5], [w, h * 0.5], [w, 0]];
  },
}; // prettier-ignore
const CITIES = {
  amsterdam: ['steps', 'bell', 'house', 'bell', 'steps', 'bell'],
  'los angeles': ['palm', 'flat', 'tower', 'palm', 'flat', 'palm'],
  'san jose': ['flat', 'dome', 'tower', 'flat', 'palm', 'house'],
};
const OTHER = ['house', 'flat', 'tower', 'house', 'bell'];

function palm(sheet, x, y, h, o, random) {
  const { u } = sheet;
  const lean = (random() - 0.5) * h * 0.16;
  sheet.bend(
    [
      [x, y],
      [x + lean * 0.3, y + h * 0.4],
      [x + lean, y + h * 0.82],
    ],
    o,
  );
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (-0.12 + (1.24 * i) / 6);
    const l = h * 0.115;
    sheet.drop(x + lean + Math.cos(a) * l * 1.1, y + h * 0.83 + Math.sin(a) * l * 1.02, l, a, 0.3, {
      ...o,
      sharp2: 1.1,
      sharp: 1.1,
      bend: (Math.cos(a) > 0 ? -1 : 1) * 0.28,
      turns: Math.max(2, l / (6 * u)),
    });
  }
}
/* the roofs of one place, from x0 to x1, standing on y */
export function skyline(sheet, place, x0, x1, y, high, seed) {
  const { u, h } = sheet;
  const random = rng(40 + seed * 17 + place.length);
  const kinds = CITIES[place.toLowerCase().split(',')[0].trim()] ?? OTHER;
  const o = { a: WHITE, h: h * 0.8, gap: 7 * u };
  const n = clamp(Math.round((x1 - x0) / (high * 0.5)), 2, 7);
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length];
    const tall = high * (0.62 + 0.38 * random());
    const x = x0 + w * i;
    if (kind === 'palm') {
      palm(sheet, x + w / 2, y, tall * 1.05, o, random);
      sheet.round(x + w * 0.25, y + w * 0.14, w * 0.13, o);
      sheet.round(x + w * 0.74, y + w * 0.17, w * 0.16, o);
      continue;
    }
    const wide = w * 0.86;
    const line = KINDS[kind](wide, tall).map(([a, b]) => [x + w * 0.07 + a, y + b]);
    sheet.strip(line, o);
    // windows, a door, and a small round one under the roof
    const r = clamp(wide * 0.075, 2.6 * u, 7 * u);
    const cols = Math.max(2, Math.floor(wide / (r * 4.4)));
    const rows = Math.max(1, Math.floor((tall * 0.5) / (r * 4)));
    for (let j = 0; j < rows; j++)
      for (let k = 0; k < cols; k++)
        sheet.round(
          x + w * 0.07 + (wide * (k + 0.5)) / cols,
          y + tall * 0.17 + (tall * 0.42 * (j + 0.4)) / rows,
          r,
          { ...o, h: h * 0.55, tight: (j + k) % 3 === 0 },
        );
    if (kind === 'steps' || kind === 'bell' || kind === 'house')
      sheet.round(x + w * 0.07 + wide / 2, y + tall * 0.76, r * 1.25, { ...o, h: h * 0.6 });
  }
}
