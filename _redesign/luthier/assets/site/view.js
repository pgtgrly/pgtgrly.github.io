/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera. It can look straight down, so it has angles and not a point to look at: `pitch` is how far down it looks, `yaw`
// to the right, in radians. `lens` is half the breadth of what it sees at one unit away.
//
//   pose(look, dist, pitch, yaw, frame)     a camera so far from a point, as eight numbers. The point stands in the middle of
//                                           `frame.box` (a part of the window in px), and `wide` by `high` units fit into it
//   fitted(points, look, dist, pitch, yaw, frame)   the same, but the picture is moved and drawn so large that all points are
//                                           just inside the box
//   way([[u, pose], …])                     a smooth path through them. way.at(u) gives the numbers
//   const eye = seen(numbers, W, H, place)  eye.rows for the card, eye.dot(p) → [x, y, how far], eye.floor(x, y, high) → [x, z]
//                                           `place`: the numbers are meant inside a thing that lies or stands there
import { sin, cos, max, min, hypot } from './paintbox.js';

const NEAR = 0.12,
  FAR = 420;

export function pose([x, y, z], dist, pitch, yaw = 0, { box, W, H, wide = 0, high = 0 }) {
  const c = cos(pitch) * dist,
    each = max(wide / box.w, high / box.h) / dist; // how much one px shows, one unit away
  const lens = (each * W) / 2;
  return [
    x - sin(yaw) * c,
    y + sin(pitch) * dist,
    z + cos(yaw) * c,
    pitch,
    yaw,
    lens,
    ((box.x + box.w / 2) / W) * 2 - 1,
    1 - ((box.y + box.h / 2) / H) * 2,
  ];
}
export function fitted(points, look, dist, pitch, yaw, { box, W, H }) {
  const q = pose(look, dist, pitch, yaw, { box, W, H, wide: 1 }),
    eye = seen([...q.slice(0, 5), 1], 2, 2);
  // each point as it stands one unit away
  const at = points.map((p) => {
      const [x, y] = eye.dot(p);
      return [x - 1, 1 - y];
    }),
    [x0, x1] = [min(...at.map((p) => p[0])), max(...at.map((p) => p[0]))],
    [y0, y1] = [min(...at.map((p) => p[1])), max(...at.map((p) => p[1]))],
    each = max((x1 - x0) / box.w, (y1 - y0) / box.h),
    lens = (each * W) / 2,
    high = (each * H) / 2;
  q[5] = lens;
  q[6] = ((box.x + box.w / 2) / W) * 2 - 1 - (x0 + x1) / 2 / lens;
  q[7] = 1 - ((box.y + box.h / 2) / H) * 2 - (y0 + y1) / 2 / high;
  return q;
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

export function seen([x, y, z, pitch, yaw, lens, slide = 0, rise = 0], W, H, place = null) {
  let at = [x, y, z],
    [sp, cp, sy, cy] = [sin(pitch), cos(pitch), sin(yaw), cos(yaw)];
  let front = [sy * cp, -sp, -cy * cp],
    right = [cy, 0, sy],
    up = [sy * sp, cp, -cy * sp],
    size = 1;
  if (place) {
    const m = place;
    size = hypot(m[0], m[4], m[8]);
    const turned = (v) => [0, 4, 8].map((r) => (m[r] * v[0] + m[r + 1] * v[1] + m[r + 2] * v[2]) / size);
    at = turned(at).map((v, i) => v * size + m[i * 4 + 3]);
    [front, right, up] = [front, right, up].map(turned);
  }
  const high = (lens * H) / W;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const row = (a, k, plus = 0) => [a[0] * k, a[1] * k, a[2] * k, -dot(a, at) * k + plus];
  const near = NEAR * size,
    deep = (FAR + near) / (FAR - near);
  const flat = row(front, 1),
    moved = (r, by) => r.map((v, i) => v + by * flat[i]);
  const rows = [
    moved(row(right, 1 / lens), slide),
    moved(row(up, 1 / high), rise),
    row(front, deep, (-2 * FAR * near) / (FAR - near)),
    flat,
  ];
  const ray = (px, py) => {
    const a = ((px / W) * 2 - 1 - slide) * lens,
      b = (1 - (py / H) * 2 - rise) * high;
    return [0, 1, 2].map((i) => front[i] + a * right[i] + b * up[i]);
  };
  const times = (r, p) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3];
  return {
    at,
    front,
    right,
    up,
    size,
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
        k = (level - at[1]) / r[1];
      return k > 0 && Number.isFinite(k) ? [at[0] + k * r[0], at[2] + k * r[2]] : null;
    },
    // where a dot of the window is, `far` units in front of the eye
    point(px, py, far) {
      const r = ray(px, py);
      return at.map((v, i) => v + r[i] * far);
    },
  };
}
