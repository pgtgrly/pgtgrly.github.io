/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera. Metres, y is up, the lake lies at y = 0. rows: what the shaders multiply a place with.
import { sin, cos, hypot } from './paintbox.js';

const NEAR = 0.25,
  FAR = 3200;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = hypot(...a) || 1;
  return a.map((v) => v / l);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function camera() {
  const eye = {
    at: [0, 0, 0],
    // `high` and `across`: how much is seen up and to the side, one metre in front
    set(at, look, high, aspect, roll = 0) {
      const front = unit(look.map((v, i) => v - at[i]));
      let right = unit(cross(front, [0, 1, 0])),
        up = cross(right, front);
      if (roll) {
        const c = cos(roll),
          s = sin(roll);
        [right, up] = [right.map((v, i) => v * c + up[i] * s), up.map((v, i) => v * c - right[i] * s)];
      }
      const across = high * aspect,
        a = (FAR + NEAR) / (NEAR - FAR),
        b = (2 * FAR * NEAR) / (NEAR - FAR);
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
    // where the line of sight through a point of the picture meets the water
    water(x, y) {
      const d = eye.front.map((v, i) => v + eye.right[i] * x * eye.across + eye.up[i] * y * eye.high);
      if (d[1] > -0.004) return null;
      const k = -eye.at[1] / d[1];
      return [eye.at[0] + d[0] * k, 0, eye.at[2] + d[2] * k, k];
    },
    // the place that is seen there, so far in front of the eye
    place: (x, y, far) =>
      eye.at.map(
        (v, i) => v + far * (eye.front[i] + eye.right[i] * x * eye.across + eye.up[i] * y * eye.high),
      ),
  };
  return eye;
}
