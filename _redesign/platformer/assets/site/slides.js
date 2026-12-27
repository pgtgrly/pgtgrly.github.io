/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the talks lie: a slide on the light box for every one, and its words beside or under it. One talk or six, the box is always full.
const COLOURS = { card: [0.95, 0.94, 0.9] };
export const count = (what) => document.querySelectorAll(`[class*="${what}"]`).length;

// x0, y0, x1, y1: the box itself. S, SH: a slide at its full size
export function slides({ P, cx }) {
  const n = Math.max(1, count('b-talk')),
    box = P([cx - 7.05, 1.45, cx + 13.3, 7.7], [cx - 6.75, -6.35, cx + 6.75, 8.4]),
    [S, SH] = P([6.0, 5.5], [4.9, 4.3]);
  return {
    n,
    box,
    S,
    SH,
    list: P(
      () => across(n, box, S),
      () => down(n, box, S, SH),
    )(),
  };
}
// side by side, each with an index card below. From the fourth on there is only the card
const across = (n, [x0, , x1], S) => {
  const m = Math.min(3, n),
    each = (x1 - x0) / m,
    two = n > 3,
    [top, low] = [0.95, -3.15],
    h = two ? 1.98 : top - low;
  return Array.from({ length: n }, (_, i) => {
    const col = i % 3,
      X = x0 + (col + 0.5) * each,
      w = Math.min(each - 0.4, m > 1 ? 8.6 : 11),
      y = i < 3 ? top : top - h - 0.14;
    return {
      slide: i < 3 && { X, Y: 4.55, k: 1 },
      card: { x: X, y: y - h / 2, w, h, colour: COLOURS.card, corner: [col === 1 ? 1 : -1, -1] },
      text: {
        x: X - w / 2 + 0.28,
        y: y - (two ? 0.16 : 0.23),
        w: w - 0.5,
        h: h - 0.3,
        fs: two ? 21 : m > 1 ? 25 : 33,
        on: 0.055,
      },
      side: S,
    };
  });
};
// one under the other, left and right in turn, the words in the space that is left
const down = (n, [x0, y0, x1, y1], S, SH) => {
  if (n === 1)
    return [
      {
        slide: { X: (x0 + x1) / 2, Y: 3.5, k: 1.85 },
        text: { x: x0 + 1, y: -1.5, w: x1 - x0 - 2, h: 4.4, fs: 42 },
      },
    ];
  const each = (y1 - y0) / n,
    k = Math.min(0.96, (each - 0.22) / SH);
  return Array.from({ length: n }, (_, i) => {
    const Y = y1 - (i + 0.5) * each,
      left = i % 2 === 0,
      w = S * k,
      X = left ? x0 + 0.45 + w / 2 : x1 - 0.45 - w / 2,
      x = left ? x0 + w + 0.7 : x0 + 0.45,
      h = Math.min(each - 0.12, 4.4);
    return {
      slide: { X, Y, k },
      text: { x, y: Y + h / 2 - 0.1, w: x1 - x0 - w - 1.15, h, fs: n > 4 ? 29 : 36 },
    };
  });
};
