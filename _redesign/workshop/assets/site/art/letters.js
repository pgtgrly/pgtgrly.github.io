/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters, as the ground plans of houses: thick strokes with their corners cut off. Every other letter is built from the kit's own strokes.
import { GLYPH } from '../kit/strokes.js';

export const WIDE = 48;
export const HIGH = 88;
const T = 15; // how thick a wall-to-wall is

const [W, H] = [WIDE, HIGH];
const PLAN = {
  P: [
    [0, 0, W - 9, 0, W, 9, W, 44, W - 9, 53, T, 53, T, H, 0, H],
    [T, 14, W - T - 3, 14, W - T, 17, W - T, 36, W - T - 3, 39, T, 39],
  ],
  R: [
    [
      0,
      0,
      W - 9,
      0,
      W,
      9,
      W,
      40,
      W - 7,
      49,
      W,
      60,
      W,
      H,
      W - T,
      H,
      W - T,
      62,
      W - T - 9,
      53,
      T,
      53,
      T,
      H,
      0,
      H,
    ],
    [T, 14, W - T - 3, 14, W - T, 17, W - T, 36, W - T - 3, 39, T, 39],
  ],
  A: [
    [W / 2, -10, W, 16, W, H, W - T, H, W - T, 64, T, 64, T, H, 0, H, 0, 16],
    [T, 26, W / 2, 14, W - T, 26, W - T, 50, T, 50],
  ],
  N: [[0, 0, T + 1, 0, W - T, 46, W - T, 0, W, 0, W, H, W - T - 1, H, T, 42, T, H, 0, H]],
  V: [[0, 0, T + 1, 0, W / 2, 62, W - T - 1, 0, W, 0, W, 8, W / 2 + 11, H, W / 2 - 11, H, 0, 8]],
  G: [
    [
      9,
      0,
      W - 9,
      0,
      W,
      9,
      W,
      26,
      W - T,
      26,
      W - T,
      17,
      W - T - 3,
      14,
      T + 3,
      14,
      T,
      17,
      T,
      H - 17,
      T + 3,
      H - 14,
      W - T - 3,
      H - 14,
      W - T,
      H - 17,
      W - T,
      55,
      W - 23,
      55,
      W - 23,
      42,
      W,
      42,
      W,
      H - 9,
      W - 9,
      H,
      9,
      H,
      0,
      H - 9,
      0,
      9,
    ],
  ],
};

const inside = (ring, x, y) => {
  let on = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [ax, ay, bx, by] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) on = !on;
  }
  return on;
};

const near = (lines, x, y) => {
  let best = 1e9;
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const [ax, ay, bx, by] = [...line[i - 1], ...line[i]];
      const [dx, dy] = [bx - ax, by - ay];
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
  return best;
};

// is this pixel of the letter's box wall (1), a room you can see into (2), or outside (0)?
export function plan(letter) {
  const rings = PLAN[letter];
  if (rings) {
    const [outer, ...rooms] = rings;
    return (x, y) =>
      inside(outer, x + 0.5, y + 0.5) ? (rooms.some((r) => inside(r, x + 0.5, y + 0.5)) ? 2 : 1) : 0;
  }
  const [wide, strokes] = GLYPH[letter] || GLYPH.O;
  const lines = strokes.map((s) =>
    s.map(([x, y]) => [T / 2 + (x / wide) * (W - T), H - T / 2 - y * (H - T)]),
  );
  return (x, y) => (near(lines, x + 0.5, y + 0.5) < T / 2 ? 1 : 0);
}
