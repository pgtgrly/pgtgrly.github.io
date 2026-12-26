/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plain place where the real words go: deep colour, a worn sheen, a fine double line, and corners of leaves.
import * as A from '../paint.js';

export function plank(x, y, w, h, col, edge = A.YEL, R = 5) {
  A.fill(A.rp(x - 2.4, y - 2.4, w + 4.8, h + 4.8, R + 2), A.K);
  A.fill(A.rp(x - 1.7, y - 1.7, w + 3.4, h + 3.4, R + 1.4), edge);
  A.fill(A.rp(x, y, w, h, R), A.K);
  const c = A.ctx();
  c.fillStyle = A.grad.down(y, h, [0, A.tone(col, 0.12)], [0.5, col], [1, A.tone(col, -0.18)]);
  c.fill(A.rp(x + 0.5, y + 0.5, w - 1, h - 1, R - 0.5));
  A.line(A.rp(x + 2, y + 2, w - 4, h - 4, R - 1.4), edge, 0.35);
}

export function corners(x, y, w, h, s, col = A.RED) {
  for (const [X, Y, a] of [
    [x, y, 0.78],
    [x + w, y, Math.PI - 0.78],
    [x, y + h, -0.78],
    [x + w, y + h, Math.PI + 0.78],
  ]) {
    for (const q of [-0.62, 0, 0.62]) A.leaf(X, Y, a + q, s * (q ? 1.25 : 1.05), q ? A.GRN : A.LIM, 0.26);
    A.rose(X + Math.cos(a) * s * 0.3, Y + Math.sin(a) * s * 0.3, s * 0.42, col, 0, 0.3);
  }
}
