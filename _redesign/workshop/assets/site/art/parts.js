/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The parts a house is dressed with: windows, doors, chimneys, aerials, pots and lines of washing.
import { P } from './paints.js';
import { dice, hash } from './sheet.js';

const FRAMES = [
  [P.cream, 5.4, 3],
  [P.wood, 6, 2.6],
  [P.metal, 5.4, 3],
];

// a window with its own lamp. The panes are uneven, the way lit rooms are.
export function pane(
  sheet,
  lamps,
  x,
  y,
  w,
  h,
  { seed = 1, frame = 0, bars = 1, sill = true, cool = false, on = false } = {},
) {
  const [paint, light, low] = FRAMES[frame % FRAMES.length];
  sheet.box(x - 1, y - 1, w + 2, h + 2, paint, light, 0, 0.2);
  for (let j = 0; j < h + 2; j++) sheet.put(x + w, y - 1 + j, paint, low);
  for (let i = 0; i < w + 2; i++) sheet.put(x - 1 + i, y - 1, paint, light + 0.8, 0, -0.6);
  const lamp = lamps.add('pane', [[x + w / 2, y + h / 2, 26, 1.5, cool ? 1 : 0]], on);
  const roll = dice(seed);
  const [cut, shade] = [roll(w), roll() > 0.55 ? Math.ceil(h * roll(0.55, 0.25)) : 0];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const bar = bars && ((i === w >> 1 && w > 4) || ((j === h * 0.45) | 0 && h > 5));
      if (bar) {
        sheet.put(x + i, y + j, paint, light - 1.4);
        continue;
      }
      const warm = 5.6 - (j < shade ? 2.2 : 0) - (i > cut ? 0.9 : 0) + (hash(i, j, seed) > 0.9 ? 0.6 : 0);
      const sheen = i - j === 1 || i - j === 2 ? 2.6 : 1.4;
      lamps.put(
        lamp,
        x + i,
        y + j,
        [P.ink, sheen + (j === h - 1 ? 0.5 : 0)],
        [cool ? P.glow : P.lamp, cool ? warm - 2 : warm],
      );
    }
  if (sill) {
    sheet.box(x - 2, y + h + 1, w + 4, 1, paint, light + 0.4, 0, -0.8);
    for (let i = -1; i < w + 2; i++) sheet.shade(x + i, y + h + 2, -1.4);
  }
  return lamp;
}

export function door(sheet, x, y, w = 9, h = 15, paint = P.teal) {
  sheet.box(x - 1, y - h - 1, w + 2, h + 1, P.wood, 2.2);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (j === 0 && (i === 0 || i === w - 1)) continue;
      const gap = i % 3 === 2 ? -1.3 : 0;
      sheet.put(x + i, y - h + j, paint, 3.4 + gap + (i === 0 ? 0.7 : 0) - (j === h - 1 ? 0.8 : 0));
    }
  sheet.put(x + w - 2, y - (h >> 1), P.lamp, 5);
  sheet.box(x + 2, y - h + 3, w - 4, 3, P.lamp, 3.4);
  sheet.box(x - 2, y, w + 4, 1, P.metal, 4.6, 0, -0.8);
  sheet.box(x - 3, y + 1, w + 6, 1, P.metal, 3);
}

export function chimney(sheet, x, y, h, w = 6) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const joint = j % 4 === 3 || (i + (j >> 2) * 2) % 4 === 3 ? -1.2 : 0;
      sheet.put(
        x + i,
        y - h + j,
        P.tile,
        3 + joint - (i > w - 3 ? 1 : 0) + (i === 0 ? 0.6 : 0),
        i > w / 2 ? 0.6 : -0.4,
        0,
      );
    }
  sheet.box(x - 1, y - h - 2, w + 2, 2, P.metal, 3.6, 0, -0.5);
  sheet.box(x - 1, y - h - 2, w + 2, 1, P.metal, 5, 0, -0.9);
}

export function aerial(sheet, x, y, h, flip = false) {
  const s = flip ? -1 : 1;
  sheet.line(x, y, x, y - h, P.metal, 4.4);
  for (const [k, from, to] of [
    [0.78, -7, 8],
    [0.56, -5, 6],
  ]) {
    const j = Math.round(y - h * k);
    sheet.line(x + from, j, x + to, j, P.metal, 4.8, 1, 0, -0.5);
    for (let i = from; i <= to; i += 3) sheet.put(x + i * s, j - 1, P.metal, 5.4);
  }
  sheet.box(x - 1, y - h - 2, 2, 3, P.tile, 5.6);
  sheet.put(x - 1, y - h - 2, P.lamp, 7);
}

export function dish(sheet, x, y, r, seed = 0) {
  sheet.line(x, y, x + 1, y - r * 1.2, P.metal, 3);
  sheet.line(x - 2, y, x + 3, y, P.metal, 3.4);
  const [cx, cy] = [x, y - r * 1.7];
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const [u, v] = [(i + j * 0.5) / r, (j - i * 0.35) / (r * 0.86)];
      const d = u * u + v * v;
      if (d > 1) continue;
      sheet.put(
        cx + i,
        cy + j,
        P.cream,
        d > 0.78 ? 5.8 : 3.4 + (u + v) * 1.3 + (hash(i, j, seed) > 0.9 ? -0.7 : 0),
        u,
        v,
      );
    }
  sheet.line(cx, cy, cx - r * 0.7, cy - r * 0.8, P.metal, 5);
  sheet.box(cx - r * 0.7 - 1, cy - r * 0.8 - 1, 2, 2, P.tile, 5.4);
}

// a line with washing on it
export function washing(sheet, x0, y0, x1, y1, seed) {
  sheet.rope(x0, y0, x1, y1, 3, P.cream, 3.4);
  const roll = dice(seed);
  const n = Math.max(2, Math.floor((x1 - x0) / 8));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.7) / (n + 0.4);
    const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 12 * t * (1 - t)];
    const [w, h, paint] = [
      3 + Math.floor(roll(3)),
      5 + Math.floor(roll(4)),
      [P.cream, P.teal, P.rose, P.tile][Math.floor(roll(4))],
    ];
    for (let v = 0; v < h; v++)
      for (let u = 0; u < w; u++)
        sheet.put(
          x + u,
          y + 1 + v,
          paint,
          4.6 - (u === w - 1 ? 1.2 : 0) - (v === h - 1 ? 0.7 : 0) + (v % 3 === 1 ? 0.4 : 0),
        );
  }
}

export function pot(sheet, x, y, seed = 1) {
  sheet.box(x - 2, y - 4, 5, 4, P.tile, 3.6);
  sheet.box(x - 3, y - 5, 7, 1, P.tile, 5);
  for (let j = 0; j < 4; j++) sheet.put(x + 2, y - 4 + j, P.tile, 2.2);
  for (let i = 0; i < 7; i++) sheet.put(x - 3 + i, y - 6 - Math.floor(hash(i, 2, seed) * 5), P.leaf, 5);
  for (let i = 0; i < 9; i++)
    sheet.put(x - 3 + Math.floor(hash(i, 3, seed) * 7), y - 6 - Math.floor(hash(i, 4, seed) * 3), P.leaf, 4);
}

// a lantern on a hook or a post
export function lantern(sheet, lamps, x, y, { post = 0, on = true } = {}) {
  if (post) {
    sheet.line(x, y + 7, x, y + 7 + post, P.wood, 3, 2);
    sheet.line(x, y + 7, x, y + 7 + post, P.wood, 4.6);
  }
  const lamp = lamps.add('lantern', [[x, y + 3, 40, 2.2, 0]], on);
  sheet.box(x - 1, y - 2, 3, 1, P.wood, 5);
  sheet.box(x - 3, y - 1, 7, 1, P.wood, 4.6, 0, -0.8);
  sheet.box(x - 3, y + 7, 7, 1, P.wood, 3);
  for (let j = 0; j < 7; j++) {
    sheet.put(x - 3, y + j, P.wood, 3.6);
    sheet.put(x + 3, y + j, P.wood, 2.6);
    for (let i = -2; i <= 2; i++)
      lamps.put(lamp, x + i, y + j, [P.ink, 2.6], [P.lamp, 7 - Math.abs(i) * 0.9 - Math.abs(j - 3.4) * 0.35]);
  }
  return lamp;
}
