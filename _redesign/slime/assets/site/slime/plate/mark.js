/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture of an app, for the mould to grow into: the same kind of shape as a word, but of one piece, and made of dabs.
import { dots } from '../../marks.js';
import { NEVER } from '../mould/grid.js';

const DABS = 230;

export function mark(app, r) {
  const size = Math.min(r.h * 1.5, r.w * 0.8),
    cx = r.x + r.w / 2,
    cy = r.y + r.h / 2,
    points = dots(app, DABS).map(([x, y]) => [cx + x * size, cy - y * size]),
    w = (size / Math.sqrt(DABS)) * 0.62,
    home = {
      n: 0,
      from: null,
      line: w,
      x0: Math.min(...points.map((p) => p[0])) - w,
      x1: Math.max(...points.map((p) => p[0])) + w,
      y0: Math.min(...points.map((p) => p[1])) - w,
      y1: Math.max(...points.map((p) => p[1])) + w,
      head: points.reduce((a, b) => (b[1] < a[1] ? b : a)),
      foot: points.reduce((a, b) => (b[1] > a[1] ? b : a)),
    };
  home.bars = points.map((p) => ({ a: p, b: p, w, n: 0, home, seen: NEVER }));
  return { app, bars: home.bars, homes: [home], many: 1, on: true, rect: r };
}
