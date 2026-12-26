/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The old computer the size of a house: a front that leans up to the right, a side that goes back, and the big picture tube.
import { P } from '../art/paints.js';
import { aerial, dish } from '../art/parts.js';
import { clamp, hash } from '../art/sheet.js';

export const SCREEN = { x: 9, y: 11, w: 62, h: 42 }; // the tube, measured from the front's upper left before it leans
export const SLOPE = -0.17;
const [W, H, DEEP] = [80, 68, 40];

// the corner cut round, so that the case looks poured, not built
const cut = (i, j) => {
  const [u, v] = [Math.min(i, W - 1 - i), Math.min(j, H - 1 - j)];
  return u + v < 3;
};

function front(sheet, x, y) {
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (cut(i, j)) continue;
      const [l, r, u, d] = [i, W - 1 - i, j, H - 1 - j];
      let [paint, light] = [P.cream, 5];
      if (l < 2 || u < 2) light = 6;
      if (r < 6) light = 4;
      if (r < 2 || d < 2) light = 3;
      if (d > 1 && d < 13 && hash(i >> 2, j >> 1, 6) > 0.9) light -= 1;
      if (u > 1 && u < 7 && i % 23 === 11) light = 4;
      if (l > 1 && l < 6 && hash(1, j >> 3, 6) > 0.66) light -= 1;
      sheet.put(x + i, y + j, paint, light, l < 2 ? -0.7 : r < 3 ? 0.8 : 0, u < 2 ? -0.8 : 0);
    }
  // the lower strip: a slot for discs, a small lamp, two knobs, a grille
  sheet.box(x + 10, y + 59, 24, 2, P.ink, 1);
  sheet.box(x + 10, y + 61, 24, 1, P.cream, 7);
  sheet.box(x + 18, y + 59, 8, 1, P.ink, 3);
  sheet.box(x + 38, y + 60, 3, 2, P.glow, 3);
  for (let i = 0; i < 5; i++) sheet.box(x + 45 + i * 2, y + 58, 1, 5, P.cream, 2);
  for (const [i, paint] of [
    [62, P.tile],
    [70, P.metal],
  ]) {
    sheet.box(x + i - 2, y + 58, 5, 5, P.cream, 3);
    sheet.box(x + i - 1, y + 58, 4, 4, paint, 4);
    sheet.box(x + i - 1, y + 58, 2, 2, paint, 6);
  }
}

// the tube: a dark frame, then glass. Every pixel of the glass remembers where on the picture it is.
function tube(sheet, lamps, x, y) {
  const lamp = lamps.add('screen', [[x + W / 2, y + H / 2 - 8, 92, 1.5, 1]], true);
  lamp.glass = new Map();
  const { w, h } = SCREEN;
  for (let j = -4; j < h + 4; j++)
    for (let i = -4; i < w + 4; i++) {
      const [u, v] = [((i + 0.5) / w) * 2 - 1, ((j + 0.5) / h) * 2 - 1];
      const [px, py] = [x + SCREEN.x + i, y + SCREEN.y + j];
      if (Math.abs(u) ** 8 + Math.abs(v) ** 8 > 1) {
        const out = Math.min(i + 4, w + 3 - i) + Math.min(j + 4, h + 3 - j);
        if (out > 1) sheet.put(px, py, P.metal, j > h || i > w ? 2 : j < -2 || i < -2 ? 0 : 1);
        continue;
      }
      const sheen = i - j * 0.6 > 30 && i - j * 0.6 < 39 ? 1 : 0;
      lamps.put(lamp, px, py, [P.ink, 2 + sheen], [P.teal, 1]);
      lamp.glass.set(sheet.at(px, py), [i, j]);
    }
  return lamp;
}

// the side: grey, panelled, with slots, an orange stripe and a meter
function side(sheet, lamps, x, y) {
  const rise = Math.round(W * SLOPE);
  for (let k = 0; k < DEEP; k++) {
    const a = y + rise + 1 + Math.round(k * 0.42);
    const b = y + rise + H - 2 + Math.round(k * 0.1);
    for (let v = a; v <= b; v++) {
      const [up, down] = [v - a, b - v];
      let [paint, light] = [P.metal, 4];
      if (k > DEEP - 11 && k < DEEP - 3) [paint, light] = [P.tile, k < DEEP - 9 ? 5 : 3];
      if (k > DEEP - 4) light = 2;
      if (up < 2) light = paint === P.metal ? 5 : 6;
      else if (down < 3) light = 2;
      else if (paint === P.metal && (up === 14 || k === 1)) light = 3;
      const slot = k > 7 && k < 24 && down > 14 && down < 30 && (down + ((k - 7) >> 3)) % 4 < 2;
      if (slot)
        [paint, light] = down % 4 === 0 || (down + ((k - 7) >> 3)) % 4 === 0 ? [P.ink, 0] : [P.metal, 6];
      if (hash((x + k) >> 1, v >> 2, 9) > 0.95) light -= 1;
      sheet.put(x + W + k, v, paint, light, 0.8, up < 2 ? -0.6 : 0);
    }
  }
  const [mx, my] = [x + W + DEEP - 14, y + rise + H - 15];
  sheet.box(mx - 1, my - 1, 11, 11, P.tile, 2);
  sheet.box(mx, my, 9, 9, P.tile, 5);
  const meter = lamps.add('meter', [[mx + 4, my + 4, 26, 0.9, 1]], true);
  lamps.box(meter, mx + 2, my + 2, 5, 5, [P.ink, 1], [P.teal, 2]);
  lamps.box(meter, mx + 3, my + 3, 2, 2, [P.ink, 2], [P.glow, 5]);
}

// x, y: the upper left corner of its front. below(i) says how far down the front reaches at pixel i.
export function shell(sheet, lamps, x, y) {
  const { ox } = sheet;
  side(sheet, lamps, x, y);
  let lamp;
  sheet.slant(SLOPE, x, () => {
    front(sheet, x, y);
    lamp = tube(sheet, lamps, x, y);
    // the shadow of the frame on the case
    for (let i = 4; i < W - 6; i++) sheet.shade(x + i, y + SCREEN.y + SCREEN.h + 4, -1);
  });
  dish(sheet, x + 5, y - 1, 8, 3);
  aerial(sheet, x + 40, y + Math.round(40 * SLOPE) + 1, 27);
  return { lamp, foot: (i) => y + H - 1 + Math.round(clamp(i, 0, W) * SLOPE), wide: W, deep: DEEP, ox };
}
