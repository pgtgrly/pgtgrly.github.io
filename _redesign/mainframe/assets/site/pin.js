/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Between the city and the page: where a point of the city is in the window, and a piece of the page laid on a surface in the city.

// a point in dots of the page, or null when it is behind us
// Only the city pane of a short windscreen receives paint.
export const pane = { width: innerWidth, height: innerHeight, split: false };
export function spot(view, [x, y, z]) {
  const { uEye: e, uAxes: a, uLens: l } = view;
  const [dx, dy, dz] = [x - e[0], y - e[1], z - e[2]];
  const far = a[6] * dx + a[7] * dy + a[8] * dz;
  if (far < 0.3) return null;
  const u = ((a[0] * dx + a[1] * dy + a[2] * dz) / far) * l[0] + l[2];
  const v = ((a[3] * dx + a[4] * dy + a[5] * dz) / far) * l[1] + l[3];
  return [(u * 0.5 + 0.5) * pane.width, (0.5 - v * 0.5) * pane.height, far];
}

// whether a dot of the page lies on a ball of size r round the point p. `on` says where a point is in the window
export function touches(on, x, y, p, r) {
  const q = on(p);
  const edge = on([p[0], p[1] + r, p[2]]);
  return q && edge && Math.hypot(q[0] - x, q[1] - y) < Math.max(22, Math.abs(q[1] - edge[1]));
}

// where a line of sight through a dot of the page meets the street, or null
export function street(view, px, py) {
  const { uEye: e, uAxes: a, uLens: l } = view;
  const [u, v] = [((px / pane.width) * 2 - 1 - l[2]) / l[0], (1 - (py / pane.height) * 2 - l[3]) / l[1]];
  const way = [0, 1, 2].map((i) => a[i] * u + a[3 + i] * v + a[6 + i]);
  if (way[1] > -0.01) return null;
  const k = -e[1] / way[1];
  return [e[0] + way[0] * k, e[2] + way[2] * k];
}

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
