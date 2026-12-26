/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Grass seen from above: flat patches of three greens, a bright lip where it breaks off, and the roots hanging under it.
import { P } from './paints.js';
import { clamp, cloudy, dice, hash } from './sheet.js';

// how light the ground is here, in whole steps, in patches that lie along it
const tone = (x, y, t, seed) => {
  const n = cloudy(x / 17, y / 3.1, seed) * 0.72 + cloudy(x / 6, y / 1.7, seed + 5) * 0.28;
  return (n > 0.6 ? 5 : n > 0.36 ? 4 : 3) - (t < 0.16 ? 1 : 0);
};

// from the far edge top(x) to the near edge lip(x)
export function turf(sheet, x0, x1, top, lip, seed) {
  for (let x = x0; x <= x1; x++) {
    const [a, b] = [Math.round(top(x)), Math.round(lip(x))];
    for (let y = a; y <= b; y++) {
      const t = (y - a) / Math.max(1, b - a);
      let light = tone(x, y, t, seed);
      if (y === b) light = 5;
      if (y === b - 1 && hash(x >> 1, 3, seed) > 0.4) light = 5;
      if (y === b && hash(x, 4, seed) > 0.6) light = 6;
      sheet.put(x, y, P.grass, light, 0, -0.8);
    }
  }
  blades(sheet, x0, x1, top, lip, seed);
  fringe(sheet, x0, x1, lip, seed);
}

// small tufts, each three or four pixels: bright tips over a dark foot
function blades(sheet, x0, x1, top, lip, seed) {
  const roll = dice(seed + 41);
  for (let k = 0; k < (x1 - x0) * 0.55; k++) {
    const x = Math.round(x0 + 2 + roll(x1 - x0 - 4));
    const y = Math.round(top(x) + 1 + roll(Math.max(1, lip(x) - top(x) - 1)));
    const light = roll() > 0.72 ? 6 : 5;
    sheet.put(x, y, P.grass, light, 0, -0.8);
    if (roll() > 0.3) sheet.put(x + 1, y - 1, P.grass, light, 0, -0.8);
    if (roll() > 0.6) sheet.put(x - 1, y - 1, P.grass, light, 0, -0.8);
    sheet.put(x + (roll() > 0.5 ? 1 : 0), y + 1, P.grass, 3);
  }
  // blades that stand up against the sky along the far edge
  for (let x = x0 + 2; x < x1 - 2; x++) {
    const h = hash(x, 6, seed);
    if (h > 0.3) continue;
    const high = h < 0.07 ? 3 : h < 0.16 ? 2 : 1;
    for (let j = 1; j <= high; j++) sheet.put(x, Math.round(top(x)) - j, P.grass, 3 + j, 0, -0.6);
  }
}

function fringe(sheet, x0, x1, lip, seed) {
  for (let x = x0; x <= x1; x++) {
    const b = Math.round(lip(x));
    const strand = hash(x, 8, seed);
    const drop = hash(Math.floor(x / 6), 9, seed) > 0.72 ? 4 : 0;
    const long = 2 + Math.floor(strand * 4) + (strand > 0.45 ? drop : 0);
    for (let j = 1; j <= long; j++)
      sheet.put(
        x,
        b + j,
        P.grass,
        clamp((strand > 0.62 ? 3 : 2) - (j > long - 2 ? 1 : 0) + (j === 1 ? 1 : 0), 0, 4),
        0,
        0.1,
      );
  }
}

// a path of beaten earth or a shadow: darkens the ground by whole steps where on(x, y) says so
export function shade(sheet, x0, y0, x1, y1, on, by = -1) {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) if (on(x, y) && sheet.paint(x, y) === P.grass) sheet.shade(x, y, by);
}
