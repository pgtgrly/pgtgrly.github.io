/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera, as numbers. One unit of the world is one px of the page on the back wall of the house (z = 0), as long as the
// camera stands `far` before it: so words that lie on the page lie on the wall. y goes up, z comes towards you.
//
// `shift` moves the picture without turning the eye: the wall can stay where it is while the eye looks from the side.
//
//   const eye = lens({ at: [x, y, z], yaw, pitch, roll, far, shift: [x, y], near }, W, H);
//   eye.rows          three rows and a fourth, for a shader: gl_Position = vec4(dot(rows[0], p), …)
//   eye.seen(x, y, z) where a point is seen: [x, y, how many px a unit is there]. Below zero is behind the eye
//   eye.ray(x, y)     the way through a dot of the window, y down
//   eye.meets(x, y, z) where that ray goes through the plane z
const FAR = 9000;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a) => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

export function lens({ at, yaw = 0, pitch = 0, roll = 0, far, shift: [sx, sy] = [0, 0], near = 150 }, W, H) {
  const front = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  let right = [Math.cos(yaw), 0, Math.sin(yaw)],
    up = cross(right, front);
  if (roll) {
    const [c, s] = [Math.cos(roll), Math.sin(roll)];
    [right, up] = [right.map((r, i) => c * r + s * up[i]), up.map((u, i) => c * u - s * right[i])];
  }
  const row = (a, k, plus = 0, by = 0) => {
    const r = a.map((v, i) => v * k + front[i] * by);
    return [...r, -dot(r, at) + plus];
  };
  const rows = [
    row(right, (2 * far) / W, 0, (2 * sx) / W),
    row(up, (2 * far) / H, 0, (2 * sy) / H),
    row(front, (FAR + near) / (FAR - near), (-2 * FAR * near) / (FAR - near)),
    row(front, 1),
  ];
  const ray = (x, y) => {
    const [a, b] = [(x - W / 2 - sx) / far, (H / 2 - y - sy) / far];
    return [0, 1, 2].map((i) => front[i] + a * right[i] + b * up[i]);
  };
  return {
    at,
    front,
    right,
    up,
    far,
    rows,
    ray,
    seen(x, y, z) {
      const d = [x - at[0], y - at[1], z - at[2]],
        k = far / dot(front, d);
      return [W / 2 + sx + dot(right, d) * k, H / 2 - sy - dot(up, d) * k, k];
    },
    meets(x, y, z = 0) {
      const r = ray(x, y),
        k = (z - at[2]) / (r[2] || -1e-6);
      return [at[0] + k * r[0], at[1] + k * r[1], z];
    },
  };
}
