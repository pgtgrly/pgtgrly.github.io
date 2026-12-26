/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lays a piece of the page over four points of the picture.
// lay an element over four points of the page (top left, top right, bottom right, bottom left): the one flat picture that has its corners there
export function lay(el, corners, w, h) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners;
  const [dx1, dx2, sx] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3];
  const [dy1, dy2, sy] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const k = (dx1 * sy - sx * dy1) / d;
  const m = [x1 - x0 + g * x1, x3 - x0 + k * x3, x0, y1 - y0 + g * y1, y3 - y0 + k * y3, y0];
  const n = (v) => v.toFixed(7);
  el.style.transform = `matrix3d(${n(m[0] / w)},${n(m[3] / w)},0,${n(g / w)},${n(m[1] / h)},${n(m[4] / h)},0,${n(k / h)},0,0,1,0,${n(m[2])},${n(m[5])},0,1)`;
}
