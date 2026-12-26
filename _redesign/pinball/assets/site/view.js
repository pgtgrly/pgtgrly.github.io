/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands, and the sums that turn a place on the table into a place on the screen.
const { tan, hypot } = Math;
export const times = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
};
const unit = (v) => {
  const l = hypot(...v);
  return v.map((n) => n / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// eye and what it looks at; tall: the angle from the top of the picture to its bottom; shift: moves the picture, in halves of its size
export function camera(eye, at, tall, aspect, { near = 1, far = 200, up = [0, 1, 0], shift = [0, 0] } = {}) {
  const back = unit(eye.map((v, i) => v - at[i]));
  const right = unit(cross(up, back));
  const top = cross(back, right);
  const f = 1 / tan(tall / 2);
  const look = new Float32Array([
    right[0],
    top[0],
    back[0],
    0,
    right[1],
    top[1],
    back[1],
    0,
    right[2],
    top[2],
    back[2],
    0,
    -dot(right, eye),
    -dot(top, eye),
    -dot(back, eye),
    1,
  ]);
  const lens = new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    -shift[0],
    -shift[1],
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ]);
  const matrix = times(lens, look);
  // a place on the table, as [0 to 1 from the left, 0 to 1 from the top]
  const spot = ([x, y, z]) => {
    const [a, b, , w] = [0, 1, 2, 3].map(
      (r) => matrix[r] * x + matrix[4 + r] * y + matrix[8 + r] * z + matrix[12 + r],
    );
    return [0.5 + (0.5 * a) / w, 0.5 - (0.5 * b) / w];
  };
  // which way a place on the screen looks, [0 to 1 from the left, 0 to 1 from the top]
  const ray = (u, v) => {
    const [a, b] = [((2 * u - 1 - shift[0]) * aspect) / f, (1 - 2 * v - shift[1]) / f];
    return unit([0, 1, 2].map((i) => right[i] * a + top[i] * b - back[i]));
  };
  return { eye, at, matrix, spot, ray, right, top, back };
}
// the same scene with everything under the floor
export const flipped = (m) => {
  const o = new Float32Array(m);
  for (let r = 0; r < 4; r++) o[4 + r] = -m[4 + r];
  return o;
};
// a moving part: where, and turned first sideways (lean), then forwards (nod), then about the upright (turn)
export const place = (x = 0, y = 0, z = 0, turn = 0, nod = 0, lean = 0) => {
  const [c, s, nc, ns, lc, ls] = [turn, nod, lean].flatMap((a) => [Math.cos(a), Math.sin(a)]);
  const col = (vx, vy, vz) => {
    const [ax, ay] = [vx * lc - vy * ls, vx * ls + vy * lc];
    const [by, bz] = [ay * nc - vz * ns, ay * ns + vz * nc];
    return [ax * c + bz * s, by, bz * c - ax * s, 0];
  };
  return new Float32Array([...col(1, 0, 0), ...col(0, 1, 0), ...col(0, 0, 1), x, y, z, 1]);
};
