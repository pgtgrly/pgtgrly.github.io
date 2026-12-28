/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At the finish line three flares salute the last two yachts.
import { sin, cos, TAU, min, max, ease, oval } from './paintbox.js';
import { lemon, sail, sun, gold, dash, gleam } from './ink.js';

// A red and two gold signal rockets rise from the ends of the pier.
// The echo on the sea narrows as the spent light falls back into it.
const flares = [
  [-0.277, 0.26, 0, 1, lemon],
  [0.286, 0.309, 0.32, 0.91, '#ffc685'],
  [0.139, 0.16, 0.58, 0.67, sail],
];
export function show(s, x, y, w, h, horizon, age) {
  if (age < 0 || age > 3.4) return;
  const c = s.c;
  for (const [side, rise, delay, k, ink] of flares) {
    const a = age - delay;
    if (a < 0 || a >= 2.79) continue;
    const cx = x + side * w;
    const cy = y + (0.5 - rise) * -h;
    const R = k * min(w * 0.145, h * 0.189);
    const hot = 1 - ease((a - 1.48) / 1.3);
    const size = min(1.42, max(0.66, w / 1010));
    c.save();
    if (a < 0.61) {
      const start = x + 1.26 * w * side;
      const dx = cx - start,
        dy = cy - horizon;
      const t = a / 0.61;
      const v = max(0, t - 0.37);
      const tx = start + t * dx,
        ty = horizon + (2 * t - t * t) * dy;
      dash(c, start + v * dx, horizon + (2 * v - v * v) * dy, tx, ty, '#ffc576', 4.2 * size);
      oval(c, tx, ty, 4.8 * size, 4.8 * size, sail);
      gleam(c, tx, ty, 16 * size, sail);
    } else {
      const b = (a - 0.61) * 0.45;
      const reach = R * (1 - (1 - b) ** 3);
      const falling = R * b * b * 0.86;
      const bend = 2.68 + b;
      for (let j = 0; j < 22; j++) {
        const theta = (TAU * j) / 22 + 0.11 * side;
        const speed = j % 2 === 0 ? 0.68 : 1;
        const u = cos(theta) * reach * speed;
        const v = sin(theta) * reach * speed;
        const X = cx + u + falling * side;
        const Y = cy + v + falling;
        const tail = 1 - 0.72 * (1 - b);
        const col = j % 2 ? ink : sun;
        c.globalAlpha = hot * (0.53 + 0.24 * cos(j + b * 12));
        dash(c, cx + u * tail + falling * side * 0.6, cy + v * tail + falling * 0.6, X, Y, col, 3.1 * size);
        c.globalAlpha = hot;
        oval(c, X, Y, bend * size, bend * size, col);
        if (j % 3 === 0) gleam(c, X, Y, (3.5 + 3.4 * sin(11 * b + j) ** 2) * size, sail);
      }
      c.globalAlpha = hot;
      gleam(c, cx, cy, 17 * size * (1 - b), lemon);
    }
    c.globalAlpha = 0.62 * hot;
    for (let j = 0; j < 8; j++) {
      const u = R * (0.061 + 0.21 * sin(a * 8 + 12 * j) ** 2);
      const yy = horizon + (j + 1) * h * 0.019;
      dash(c, cx - u, yy, cx + u * 0.88, yy, j % 3 ? ink : gold, 3.6 * size);
    }
    c.restore();
  }
}
