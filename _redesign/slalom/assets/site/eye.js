/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera. It always looks straight up the slope, and what others do by tipping it, this one does by moving its lens: the
// line where the snow ends can be put on any row of the picture, and letters stay upright.
import { cos, sin, abs } from './paintbox.js';

// x, y, z in metres. long: how far the lens draws things near. row, column: where in the picture (0 to 1, from the top left)
// the point straight ahead is. roll: leaning into a turn
export function eyeFrom({ x = 0, y, z, long, row, column = 0.5, roll = 0 }, W, H) {
  const f = long,
    fx = (long * H) / W,
    ox = column * 2 - 1,
    oy = 1 - row * 2,
    c = cos(roll),
    s = sin(roll),
    n = 0.35,
    far = 1200,
    A = (far + n) / (far - n),
    B = (-2 * far * n) / (far - n);
  const rows = [
    [fx * c, -fx * s, -ox, -(fx * c * x - fx * s * y) + ox * z],
    [f * s, f * c, -oy, -(f * s * x + f * c * y) + oy * z],
    [0, 0, -A, A * z + B],
    [0, 0, -1, z],
  ];
  const X0 = -ox / fx,
    Y0 = -oy / f;
  const rays = [
    [X0 * c + Y0 * s, -X0 * s + Y0 * c, -1],
    [c / fx, -s / fx, 0],
    [s / f, c / f, 0],
  ];
  const me = {
    at: [x, y, z],
    rows,
    rays,
    W,
    H,
    across: (1 + abs(ox)) / fx,
    aside: 0,
    // px for one metre, so far away
    big: (d) => (f * H) / 2 / d,
    // where a place is in the picture, in px from the top left, and how far away
    dot(p) {
      const q = rows.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3]);
      return [((q[0] / q[3]) * 0.5 + 0.5) * W, (0.5 - (q[1] / q[3]) * 0.5) * H, q[3]];
    },
    ray(px, py) {
      const a = (px / W) * 2 - 1,
        b = 1 - (py / H) * 2;
      return [0, 1, 2].map((i) => rays[0][i] + a * rays[1][i] + b * rays[2][i]);
    },
    // the place under a dot of the picture, `d` metres away
    meets(px, py, d) {
      const r = me.ray(px, py);
      return [x + r[0] * d, y + r[1] * d, z - d];
    },
    // is a ball in the picture?
    sees(p, r, y1 = p[1], z1 = p[2]) {
      const px = typeof p === 'number' ? p : p[0],
        w = z - z1;
      if (w < -r) return false;
      const m = r * 1.5,
        a = rows[0][0] * px + rows[0][1] * y1 + rows[0][2] * z1 + rows[0][3],
        b = rows[1][0] * px + rows[1][1] * y1 + rows[1][2] * z1 + rows[1][3],
        v = w < 0.1 ? 0.1 : w;
      return abs(a) < v + m * fx && abs(b) < v + m * f;
    },
  };
  return me;
}
