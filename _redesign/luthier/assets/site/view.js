/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera. It can look straight down, so it has angles and not a point to look at: `pitch` is how far down it looks, `yaw`
// to the right, in radians. `lens` is half the breadth of what it sees at one unit away.
//
//   pose(look, dist, pitch, yaw, lens)      a camera so far from a point, as nine numbers
//   way([[u, pose], …])                     a smooth path through them. way.at(u) gives the numbers
//   const eye = seen(numbers, W, H)         eye.rows for the card, eye.dot(p) → [x, y, how far], eye.floor(x, y, high) → [x, z]
import { sin, cos, max, min } from './paintbox.js';

const NEAR = 0.12,
  FAR = 420;
const { tan, atan } = Math;

export function pose([x, y, z], dist, pitch, yaw = 0, lens = 0.3) {
  const c = cos(pitch) * dist;
  return [x - sin(yaw) * c, y + sin(pitch) * dist, z + cos(yaw) * c, pitch, yaw, lens];
}
export function way(points) {
  const u = points.map((p) => p[0]),
    rows = points.map((p) => p[1]),
    last = points.length - 1,
    n = rows[0].length;
  const slopes = rows.map((row, i) => {
    const a = max(0, i - 1),
      b = min(last, i + 1);
    return row.map((v, k) => {
      if (points[i][2] || a === i || b === i) return 0;
      const before = (v - rows[a][k]) / (u[i] - u[a]),
        after = (rows[b][k] - v) / (u[b] - u[i]);
      // never past a point and back again
      return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
    });
  });
  return {
    at(where) {
      let i = 0;
      while (i < last - 1 && where > u[i + 1]) i++;
      const j = min(last, i + 1),
        long = u[j] - u[i] || 1,
        t = min(1, max(0, (where - u[i]) / long)),
        t2 = t * t,
        t3 = t2 * t;
      return Array.from(
        { length: n },
        (_, k) =>
          (2 * t3 - 3 * t2 + 1) * rows[i][k] +
          (t3 - 2 * t2 + t) * long * slopes[i][k] +
          (3 * t2 - 2 * t3) * rows[j][k] +
          (t3 - t2) * long * slopes[j][k],
      );
    },
  };
}

export function seen([x, y, z, pitch, yaw, lens], W, H, roll = 0) {
  const at = [x, y, z],
    [sp, cp, sy, cy] = [sin(pitch), cos(pitch), sin(yaw), cos(yaw)];
  const front = [sy * cp, -sp, -cy * cp];
  let right = [cy, 0, sy],
    up = [sy * sp, cp, -cy * sp];
  if (roll) {
    const [c, s] = [cos(roll), sin(roll)];
    [right, up] = [right.map((r, i) => c * r + s * up[i]), up.map((q, i) => c * q - s * right[i])];
  }
  const high = (lens * H) / W;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const row = (a, k, plus = 0) => [a[0] * k, a[1] * k, a[2] * k, -dot(a, at) * k + plus];
  const deep = (FAR + NEAR) / (FAR - NEAR);
  const rows = [
    row(right, 1 / lens),
    row(up, 1 / high),
    row(front, deep, (-2 * FAR * NEAR) / (FAR - NEAR)),
    row(front, 1),
  ];
  const ray = (px, py) => {
    const a = ((px / W) * 2 - 1) * lens,
      b = (1 - (py / H) * 2) * high;
    return [0, 1, 2].map((i) => front[i] + a * right[i] + b * up[i]);
  };
  const times = (r, p) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3];
  return {
    at,
    front,
    right,
    up,
    lens,
    high,
    W,
    H,
    rows: rows.flat(),
    ray,
    // a dot of the window as units, one unit away
    each: (2 * lens) / W,
    dot(p) {
      const d = times(rows[3], p),
        k = max(1e-3, d);
      return [(times(rows[0], p) / k + 1) * 0.5 * W, (1 - times(rows[1], p) / k) * 0.5 * H, d];
    },
    floor(px, py, level = 0) {
      const r = ray(px, py),
        k = (level - y) / r[1];
      return k > 0 && Number.isFinite(k) ? [x + k * r[0], z + k * r[2]] : null;
    },
    // where a dot of the window is, `far` units in front of the eye
    point(px, py, far) {
      const r = ray(px, py);
      return [x + r[0] * far, y + r[1] * far, z + r[2] * far];
    },
  };
}
export { tan, atan };
