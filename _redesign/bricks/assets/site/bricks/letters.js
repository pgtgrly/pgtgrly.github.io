/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the name as shapes: x to the right and y up, in a box w wide and h high with strokes t thick.
import { H, fill, rbox } from './pieces.js';

// a slanted stroke from one point to another: how far off, measured sideways
const band = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax,
    dy = by - ay;
  return Math.abs((x - ax) * dy - (y - ay) * dx) / Math.abs(dy);
};
const LETTER = {
  // P, R and G keep their holes open however thick the strokes are
  P: (x, y, w, h, t, m = h * 0.42) =>
    x < t ||
    (rbox(x, y, -t, m, w, h, t * 1.5) < 0 &&
      rbox(x, y, -t, m + t, w - t, h - t, t * 0.5) > 0 &&
      !(x < w - t && Math.abs(y - (m + h) / 2) < 1.5)),
  R: (x, y, w, h, t, m = h * 0.44) =>
    LETTER.P(x, y, w, h, t, m) ||
    (y < m + t * 0.6 && band(x, y, w * 0.5, m + t * 0.4, w - t * 0.56, 0) < t * 0.56 && x < w),
  A: (x, y, w, h, t) =>
    rbox(x, y, 0, -h, w, h, t * 1.6) < 0 &&
    (rbox(x, y, t, -h, w - t, h - t, t * 0.5) > 0 || (y > h * 0.28 && y < h * 0.28 + t)),
  N: (x, y, w, h, t) => x < t || x > w - t || band(x, y, t * 0.55, h, w - t * 0.55, 0) < t * 0.62,
  V: (x, y, w, h, t) =>
    (band(x, y, t * 0.56, h, w / 2, t * 0.1) < t * 0.56 && x < w / 2 + 0.1) ||
    (band(x, y, w - t * 0.56, h, w / 2, t * 0.1) < t * 0.56 && x >= w / 2 - 0.1),
  G: (x, y, w, h, t, m = Math.min(h * 0.54, h - t - 4.6)) =>
    (rbox(x, y, 0, 0, w, h, t * 1.6) < 0 &&
      rbox(x, y, t, t, w - t, h - t, t * 0.6) > 0 &&
      !(x > w * 0.6 && y > m && y < h - t)) ||
    (x > w * 0.52 && x < w && y > m - t && y <= m && y > 0 && rbox(x, y, 0, 0, w, h, t * 1.6) < 0),
};

// a word that stands up by itself, one colour for each letter. `open` says where no brick may go
export function word(out, text, x, layer, z, w, h, d, t, gaps, colours, seed, open = () => false) {
  [...text].forEach((l, i) => {
    const at = x;
    fill(
      out,
      [at, at + w],
      [0, h],
      [z, z + d],
      (X, Y, Z, level) => (!open(X, level) && LETTER[l]?.(X - at, Y, w, h * H, t) ? colours[i] : 0),
      { base: layer * H, seed: seed + i, odd: 0.012, cut: 0.78 },
    );
    x += w + gaps[i];
  });
}
