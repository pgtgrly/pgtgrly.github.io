/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Moving pictures out of little blocks: every card has six, in at most two paints.
import { face, groundOf, solid } from './paint.js';

const six = [0, 0, 0, 0, 0, 0];

/* tell(x, y) gives each block's paint, or -1 for nothing. It covers w by h cards from x0, y0 on */
export function film(cards, x0, y0, w, h, tell, put = (n, f) => cards.set(n, f)) {
  const { grid, page } = cards;
  const [top, low] = [Math.max(-grid.MY, y0), Math.min(grid.H + grid.MY, y0 + h)];
  const [left, right] = [Math.max(-grid.MX, x0), Math.min(grid.W + grid.MX, x0 + w)];
  for (let y = top; y < low; y++)
    for (let x = left; x < right; x++) {
      const n = grid.id(x, y);
      for (let k = 0; k < 6; k++) six[k] = tell((x - x0) * 2 + (k % 2), (y - y0) * 3 + Math.floor(k / 2));
      put(n, six.every((v) => v < 0) ? page.f[n] : sixOf(groundOf(page.f[n])));
    }
}
function sixOf(under) {
  let [a, b, mask] = [-1, -1, 0];
  six.forEach((paint, k) => {
    const v = paint < 0 ? under : paint;
    if (a < 0) a = v;
    if (v === a) return;
    if (b < 0) b = v;
    if (v === b || k % 2) mask |= 1 << k;
  });
  return b < 0 ? solid(a) : face(2, mask, a, b);
}

const DIGITS = '755557 262227 717447 717117 557111 747117 747757 711244 757757 757117'.split(' ');
/* digits and colons, two blocks to a line: is there one at that place? */
export const digital = (text) => {
  const starts = [];
  let at = 0;
  for (const c of text) {
    starts.push(at);
    at += c === ':' ? 2 : 4;
  }
  return (x, y) => {
    if (y < 0 || y > 5 || x < 0 || x >= at) return false;
    let k = starts.length - 1;
    while (starts[k] > x) k--;
    const c = text[k];
    x -= starts[k];
    if (c === ':') return x === 0 && y % 3 === 1;
    return x < 3 && ((Number(DIGITS[c][y]) >> (2 - x)) & 1) === 1;
  };
};
