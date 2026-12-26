/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums for laying a flat sheet on something seen at a slant.

/* a sheet of W by H on four corners, clockwise from the top left, as a CSS matrix */
export function bent([a, b, c, d], W, H) {
  const [dx1, dx2, sx] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]];
  const [dy1, dy2, sy] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]];
  const D = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / D;
  const h = (dx1 * sy - sx * dy1) / D;
  const m = [
    [(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W],
    [(d[0] - a[0] + h * d[0]) / H, (d[1] - a[1] + h * d[1]) / H, 0, h / H],
    [0, 0, 1, 0],
    [a[0], a[1], 0, 1],
  ];
  return `matrix3d(${m.flat().map((v) => v.toFixed(7))})`;
}

/* a point of the screen, back on a sheet that stands on those four corners */
export function flat([a, b, c, d], W, H, [x, y]) {
  // the same eight numbers, turned round by hand: solve for u and v
  const [dx1, dx2, sx] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]];
  const [dy1, dy2, sy] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]];
  const D = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / D;
  const h = (dx1 * sy - sx * dy1) / D;
  const [m11, m12] = [b[0] - a[0] + g * b[0] - g * x, d[0] - a[0] + h * d[0] - h * x];
  const [m21, m22] = [b[1] - a[1] + g * b[1] - g * y, d[1] - a[1] + h * d[1] - h * y];
  const det = m11 * m22 - m12 * m21;
  const [px, py] = [x - a[0], y - a[1]];
  return [((px * m22 - m12 * py) / det) * W, ((m11 * py - px * m21) / det) * H];
}
