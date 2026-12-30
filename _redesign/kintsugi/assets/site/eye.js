/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera, and turning things in space. y is up. rows: what the shaders multiply a place with. A turn is four numbers.
import { sin, cos, hypot } from './paintbox.js';

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => {
  const l = hypot(...a) || 1;
  return a.map((v) => v / l);
};
export const axis = ([x, y, z], a) => {
  const s = sin(a / 2);
  return [x * s, y * s, z * s, cos(a / 2)];
};
export const times = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const turned = (q, v) => {
  const t = cross(q, v).map((c, i) => c + q[3] * v[i]),
    u = cross(q, t);
  return v.map((c, i) => c + 2 * u[i]);
};
export const back = (q) => [-q[0], -q[1], -q[2], q[3]];
export function between(a, b, k) {
  const side = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1,
    q = a.map((v, i) => v * (1 - k) + side * b[i] * k),
    l = hypot(...q) || 1;
  return q.map((v) => v / l);
}

export function camera() {
  const eye = {
    at: [0, 0, 0],
    near: 1,
    far: 5200,
    // turn: to the right from -z, lift: up. `high` and `across`: how much is seen up and to the side, one step in front
    set(at, turn, lift, high, aspect, roll = 0) {
      const front = [sin(turn) * cos(lift), sin(lift), -cos(turn) * cos(lift)];
      return eye.aim(at, front, [cos(turn), 0, sin(turn)], high, aspect, roll);
    },
    aim(at, front, right, high, aspect, roll = 0) {
      let up = cross(right, front);
      if (roll) {
        const c = cos(roll),
          s = sin(roll);
        [right, up] = [right.map((v, i) => v * c + up[i] * s), up.map((v, i) => v * c - right[i] * s)];
      }
      const { near, far } = eye,
        across = high * aspect,
        a = (far + near) / (near - far),
        b = (2 * far * near) / (near - far);
      const row = (v, k) => [v[0] * k, v[1] * k, v[2] * k, -dot(v, at) * k];
      const deep = row(front, 1);
      Object.assign(eye, { at, front, right, up, high, across });
      eye.rows = [row(right, 1 / across), row(up, 1 / high), [-a * deep[0], -a * deep[1], -a * deep[2], -a * deep[3] + b], deep].flat(); // prettier-ignore
      return eye;
    },
    // where a place is seen: across and up from -1 to 1, and how far in front of the eye
    dot(p) {
      const d = p.map((v, i) => v - eye.at[i]),
        z = dot(d, eye.front);
      return [dot(d, eye.right) / z / eye.across, dot(d, eye.up) / z / eye.high, z];
    },
    // the way of sight through a point of the picture
    ray: (x, y) =>
      unit(eye.front.map((v, i) => v + eye.right[i] * x * eye.across + eye.up[i] * y * eye.high)),
    // the place that is seen there, so far in front of the eye
    place: (x, y, far) =>
      eye.at.map(
        (v, i) => v + far * (eye.front[i] + eye.right[i] * x * eye.across + eye.up[i] * y * eye.high),
      ),
  };
  return eye;
}
