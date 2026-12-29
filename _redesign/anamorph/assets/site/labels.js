/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Smaller viewing galleries use the same sight lines through the installation.
// Shift the lens until the picture sits beside the label or directly above it.
// [centre x, centre y, width, height] in the coordinates of picture.js.
const areas = {
  wide: [
    [800, 365, 1510, 710],
    [555, 386, 1060, 780],
    [1110, 445, 930, 851],
    [535, 390, 1010, 762],
    [610, 390, 1150, 760],
    [540, 620, 1060, 630],
  ],
  tall: [
    [195, 249, 390, 428],
    [195, 224, 390, 367],
    [195, 202, 390, 365],
    [195, 235, 390, 350],
    [195, 214, 390, 350],
    [195, 325, 390, 403],
  ],
};
export function lenses({ copies, layout, W, H, s }) {
  const tall = layout === 'tall';
  return copies.map((label, i) => {
    const b = label.getBoundingClientRect(),
      [cx, cy, width, height] = areas[layout][i];
    const left = tall || i !== 2 ? 0 : b.right,
      right = tall || i === 2 ? W : b.left,
      top = tall ? 52 : 50,
      bottom = tall ? b.top : H - 47;
    const k = Math.max(0.1, Math.min((right - left - 9) / width, (bottom - top - 4) / height)) / s;
    return {
      k,
      dx: (tall ? 195 : 800) + (left + right - W) / 2 / s - k * cx,
      dy: (tall ? 422 : 450) + (top + bottom - H) / 2 / s - k * cy,
    };
  });
}
export function framePicture(lenses, E, A, B, t) {
  const a = lenses[A],
    b = lenses[B],
    k = a.k + (b.k - a.k) * t;
  E.cx = E.cx * k + a.dx + (b.dx - a.dx) * t;
  E.cy = E.cy * k + a.dy + (b.dy - a.dy) * t;
  E.F *= k;
}
