/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture of an app, for the mould to grow into: the same kind of shape as a word, but of one piece, and made of dabs.
import { dots, loops } from '../../marks.js';
import { NEVER } from '../mould/grid.js';

const DABS = 300;
// The colony moves in from the two poles, coils out of the centre, or runs down the glass.
const seed = (motion, x, y) => {
  if (motion === 'attract') return [Math.sign(x) * 0.65 - x, -0.3 * y, 0.25 * (0.5 - Math.abs(x))];
  if (motion === 'pour') return [Math.sin(x * 23) * 0.15, -0.45 - y, 0.42 * (0.5 + y)];
  if (motion === 'orbit') return [y * 0.95 - x, -x * 0.95 - y, 0.22 * (1 + Math.atan2(y, x) / Math.PI)];
  return [-x, -y, 0.62 * Math.hypot(x, y)];
};

export function mark(app, r) {
  const size = Math.min(r.h * 1.34, r.w * 0.83),
    cx = r.x + r.w / 2,
    cy = r.y + r.h / 2,
    // A raised rim keeps the holes open while the smaller grains fill in.
    grains = dots(app, DABS).concat(loops(app, 3).flat()),
    points = grains.map(([x, y]) => [cx + x * size, cy - y * size]),
    w = size * 0.022,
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
  home.bars = points.map((p, i) => {
    const [x, y] = grains[i],
      [dx, dy, delay] = seed(app.motion, x, -y);
    return {
      a: p,
      b: p,
      w: i < DABS ? w : 0.78 * w,
      n: 0,
      home,
      seen: NEVER,
      dx: dx * size,
      dy: dy * size,
      delay,
      tint:
        (app.motion === 'attract' && y > 0.17) ||
        (app.motion === 'orbit' && Math.hypot(x, y) < 0.2) ||
        (app.motion === 'pour' && y < -0.18)
          ? 0.86
          : 0,
    };
  });
  return { app, bars: home.bars, homes: [home], many: 1, on: true, rect: r };
}
