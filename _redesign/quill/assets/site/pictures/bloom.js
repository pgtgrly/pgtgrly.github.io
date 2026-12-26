/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flowers: five ways to put petals round a heart, in six colours, so that a good many are different.
import { shelf } from '../ink.js';
import { clamp, TAU } from '../kit/shape.js';

const { cos, sin, PI, min } = Math;
export const LEAF = shelf(['#0f4a3a', '#1a6b45', '#3b8f45', '#74b043', '#b6cc55'], 40);
const BLOOMS = [
  ['#ffd3dc', '#ff7d9c', '#e0315f', '#a3154a'],
  ['#fff3c4', '#ffd34d', '#f79a1f', '#d95f12'],
  ['#e9dcff', '#b394f0', '#7647cc', '#43218f'],
  ['#ffe3cc', '#ff9d73', '#f0553a', '#b32a26'],
  ['#d6f0ff', '#7cc0f5', '#3a7fdc', '#1d469e'],
  ['#ffffff', '#f7e9ee', '#f2b8cf', '#d9709c'],
].map((c) => shelf(c, 30));
const [HEART, SEED] = ['#f7b51e', '#7a3a12'];

/* puts flower number i on the sheet, R large, and gives back its coils */
export function bloom(sheet, x, y, R, i) {
  const { u, h, random } = sheet;
  const ink = BLOOMS[i % BLOOMS.length];
  const from = sheet.list.length;
  const tall = h * 1.25;
  // n petals from near to far, t: how dark
  const petals = (n, near, far, wide, t, o = {}) => {
    const r = (far - near) / 2;
    const first = random() * TAU;
    for (let k = 0; k < n; k++) {
      const a = first + (k / n) * TAU;
      const d = near + r;
      const w = min(wide, (sin(PI / n) * (d + r * 0.32)) / r);
      const tone = (random() - 0.5) * 0.05;
      sheet.drop(x + cos(a) * d, y + sin(a) * d, r * 0.985, a + PI, w * 1.32, {
        a: ink(t, tone),
        b: ink(t + 0.35, tone),
        split: 0.42,
        h: tall,
        sharp: 1,
        ...o,
      });
    }
  };
  const heart = (r, a = HEART, b = SEED) =>
    sheet.round(x, y, r, { tight: true, a, b, split: 0.6, h: tall * 1.25 });
  const kind = i % 5;
  if (kind === 0) {
    petals(7, R * 0.2, R * 0.54, 1, 0.75, { h: tall * 1.2 });
    petals(11, R * 0.55, R, 0.9, 0.3);
    heart(R * 0.19);
  } else if (kind === 1) {
    petals(13, R * 0.3, R, 0.6, 0.35, { sharp2: 0.5 });
    heart(R * 0.28, SEED, HEART);
  } else if (kind === 2) {
    petals(6, R * 0.12, R * 0.4, 1, 0.9, { h: tall * 1.3 });
    petals(9, R * 0.41, R * 0.7, 1, 0.5, { h: tall * 1.12 });
    petals(14, R * 0.71, R, 1, 0.12);
    heart(R * 0.115);
  } else if (kind === 3) {
    petals(5, R * 0.16, R, 1.25, 0.45, { turns: clamp((R * 0.8) / (5 * u), 4, 12) });
    heart(R * 0.15);
  } else {
    petals(8, R * 0.24, R * 0.72, 0.95, 0.55, { h: tall * 1.15 });
    petals(8, R * 0.62, R, 0.6, 0.15, { sharp2: 0.9, turns: 4 });
    heart(R * 0.22, '#fff0c8', HEART);
  }
  return sheet.list.slice(from);
}
