/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first part of the painting: the name in the evening sky, the sun, and the snow peaks where the river begins.
import words from '../words.js';
import { P, mix } from '../paint/pigments.js';
import { bank } from '../draw/cloud.js';
import { cloudWord, span } from '../draw/letters.js';
import { BLUE, GREEN, SNOW, cones, hill, mountain, stream, tree } from '../draw/land.js';
import { rainbow, sun } from '../draw/fire.js';
import { mount } from '../draw/mount.js';

export function name({ B, F, narrow, w, h }) {
  const W = w + 2;
  const sky = h - (narrow ? 5.6 : 3.2);
  B.next(0, 0, { late: 0 });
  B.flat(
    [
      [-W, 0],
      [W, 0],
      [W, sky],
      [-W, sky],
    ],
    (_, y) => mix(P.deep, P.sky, y < 1 ? 0.04 : 1.05),
  );
  B.flat(
    [
      [-W, sky],
      [W, sky],
      [W, h + 2],
      [-W, h + 2],
    ],
    P.sky,
  );
  const at = narrow ? [0.1, Math.max(7.55, h * 0.47 + 0.35), 1.12] : [5.55, 5.5 + (h - 10) * 0.4, 0.92];
  B.next(at[0], at[1], { late: 0.95, depth: -0.7, reach: 1.2 });
  sun(B, at[0] + 0.1, at[1] - 0.2, narrow ? 1.8 : 1.38);

  // the name, a word to a line, as wide as there is room
  const lines = words.name.split(/\s+/);
  let letter = 0;
  const put = (word, x, y, high) => {
    cloudWord(B, word, {
      x,
      y,
      high,
      gap: 0.3,
      first: letter,
      next: (i, u, v) => B.next(u, v, { depth: 0.55, late: 0.35 + 0.05 * i, sway: 0.05 }),
    });
    letter += word.length;
  };
  const fit = (word, wide, most) => Math.min(most, wide / span(word, 1));
  let y = narrow ? 2.15 : 1.34 + (h - 10) * 0.25;
  lines.forEach((word, i) => {
    const high = narrow ? fit(word, 6.6, 1.95) : fit(word, i ? 8.6 : 13, 1.82);
    put(word, narrow ? 0 : -7.25 + span(word, high) / 2, y + high / 2, high);
    y += high + (narrow ? 0.62 : 0.76);
  });

  const y0 = h - (narrow ? 8.6 : 6.15); // the land is measured from the foot of the picture
  const k = narrow ? 0.72 : 1;
  const x = (v) => v * k;
  B.next(x(-7.2), y0 + 4, { depth: -0.5, late: 0.9 });
  rainbow(B, x(narrow ? -3.6 : -7.3), y0 + 4.6, 2.3 * k, 0.55 * k);
  B.next(x(0.9), y0 + 4, { depth: -0.35, late: 0.1 });
  mountain(B, x(0.9), y0 + 5.1, 5.6 * k, narrow ? 2.5 : 2.6, SNOW, { seed: 3, n: 11 });
  B.next(x(-4), y0 + 4, { depth: -0.15, late: 0.15 });
  cones(
    B,
    [
      { x: x(-3.1), y: y0 + 5, w: 2.4 * k, h: 1.5, look: GREEN },
      { x: x(-5.6), y: y0 + 5, w: 2.8 * k, h: 2.0, look: BLUE },
      { x: x(-4.4), y: y0 + 5.2, w: 2.6 * k, h: 1.7, look: GREEN, lean: 0.05 },
      { x: x(-7.7), y: y0 + 5.2, w: 2.9 * k, h: 1.8, look: GREEN },
      { x: x(-6.5), y: y0 + 5.3, w: 2.2 * k, h: 1.25, look: BLUE },
    ],
    { seed: 3 },
  );
  B.next(x(7), y0 + 4, { depth: -0.1, late: 0.2 });
  cones(
    B,
    [
      { x: x(8.4), y: y0 + 5, w: 3.4 * k, h: 2.5, look: BLUE },
      { x: x(5.2), y: y0 + 5.1, w: 2.6 * k, h: 1.6, look: GREEN },
      { x: x(6.8), y: y0 + 5.2, w: 2.9 * k, h: 1.9, look: GREEN, lean: -0.05 },
      { x: x(10.6), y: y0 + 5.2, w: 3.2 * k, h: 2.1, look: GREEN },
    ],
    { seed: 8 },
  );
  const next = (depth) => (c, i) =>
    B.next(c.x, c.y, { depth: depth + i * 0.06, late: 0.4 + (i % 4) * 0.1, sway: 0.03 });
  bank(
    B,
    [
      { x: x(-9.2), y: y0 + 4.1, r: 1.1 * k, tone: 3 },
      { x: x(-7), y: y0 + 4.4, r: 0.95 * k, tone: 0 },
      { x: x(-2), y: y0 + 4.5, r: 0.8 * k, tone: 1, tails: [[0.4, 0.3, 3.2, 0.4]] },
      { x: x(-5.3), y: y0 + 4.85, r: 0.85 * k, tone: 2, tails: [[-0.4, 0.3, -3, 0.4]] },
      { x: x(3.6), y: y0 + 4.0, r: 1.0 * k, tone: 0, tails: [[-0.4, 0.3, -2.9, 0.42]] },
      { x: x(5.5), y: y0 + 4.35, r: 0.95 * k, tone: 4 },
      { x: x(2.7), y: y0 + 4.7, r: 0.8 * k, tone: 3 },
      { x: x(7.3), y: y0 + 4.5, r: 0.9 * k, tone: 1, tails: [[0.4, 0.3, 3, 0.4]] },
      { x: x(9.3), y: y0 + 4.6, r: 1.0 * k, tone: 2 },
    ],
    { next: next(0) },
  );
  B.next(x(1), y0 + 4.6, { depth: 0, late: 0.3, floor: 0.4 });
  stream(
    B,
    [
      [x(2.1), y0 + 3.75],
      [x(1.85), y0 + 3.86],
      [x(1.7), y0 + 4.2],
      [x(1.72), y0 + 4.7],
      [x(1.35), y0 + 5.4],
      [x(1.15), y0 + 5.8],
      [narrow ? 0.65 : 0.9, h],
      [narrow ? 0.65 : 0.9, h + 1],
    ],
    (q) => (0.02 + 0.09 * Math.min(1, q * 7) + 0.32 * q) * k,
  );
  // on a tall screen the hills go on down beside the water
  const low = Math.max(y0 + 7.25, h + 0.6);
  const [water, tall] = [narrow ? 0.65 : 0.9, low > y0 + 7.8];
  F.next(x(-5), y0 + 5.4, { depth: 0.5, late: 0.45 });
  hill(
    F,
    [
      [-W, y0 + 5.6],
      [W * -0.78, y0 + 5.15],
      [W * -0.5, y0 + 5.35],
      [W * -0.2, y0 + 5.5],
      [x(0.6), y0 + 6.1],
      ...(tall
        ? [
            [water - 0.12 * k, y0 + 7.1],
            [water - 0.26 * k, low],
          ]
        : [[x(1.0), y0 + 7.2]]),
    ],
    low,
    { seed: 4, tufts: 40 },
  );
  F.next(x(6), y0 + 5.4, { depth: 0.5, late: 0.5 });
  hill(
    F,
    [
      ...(tall
        ? [
            [water + 0.32 * k, low],
            [water + 0.42 * k, y0 + 7.1],
          ]
        : [[x(1.9), y0 + 7.2]]),
      [x(2.3), y0 + 6.0],
      [W * 0.4, y0 + 5.45],
      [W * 0.62, y0 + 5.1],
      [W * 0.85, y0 + 5.25],
      [W, y0 + 5.6],
    ],
    low,
    { seed: 8, tufts: 40 },
  );
  F.next(x(-8), y0 + 5, { depth: 0.6, late: 0.7, sway: 0.04 });
  tree(F, x(-8), y0 + 5.35, 1.25 * k, { seed: 2 });
  tree(F, x(-7), y0 + 5.35, 0.95 * k, { seed: 3, dark: P.deep, mid: P.azurite, blossom: P.chalk });
  F.next(x(8), y0 + 5, { depth: 0.6, late: 0.75, sway: 0.04 });
  tree(F, x(7.9), y0 + 5.3, 1.3 * k, { seed: 6 });
  B.next(0, 0, { late: 0 });
  mount(B, W, -3, narrow ? 1.75 : 0.74);
  return { home: [...at, 0.22] };
}
