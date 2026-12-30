/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One camera path for a whole page. You give points, it gives numbers: nothing here draws, so it works beside three.js too.
//
//   const f = flight([
//     { at: [0, 9, 46], look: [0, 17, 0], wide: 24 },             the first stop
//     { at: [24, 2, 16], look: [40, 8, 0], wide: 14, u: 0.5 },    half way to the second one, low over something near
//     { at: [44, 10, 38], look: [44, 20, 0], wide: 22, u: 1 },
//   ]);
//   const pose = f.at(u, dt);        follows u on a soft spring and shoots a little past. Without dt it is there at once
//   f.path(1);                       the pose at a stop, without spring or breath: what a layout is worked out with
//
//   const eye = seenFrom(pose, w, h);     the same pose for a window of w by h (any unit)
//   eye.rows                          four rows of four, for a shader: gl_Position = vec4(dot(rows[0], p), …)
//   eye.ray(x, y)                     the direction through a dot of the window, y down
//   eye.meets(x, y, z)                where that ray goes through the plane z, or null
//   eye.dot([x, y, z])                where a point is seen: [x, y, distance]. The distance is below zero behind the eye
//
// `wide` is how much of the world is seen from side to side where the camera looks, so an upright phone and a wide screen can
// have the same points with another `wide`. A point without `u` stands at its place in the list.
// In three.js: camera.position.set(...pose.at); camera.lookAt(...pose.look); camera.fov from pose.wide and the distance.
//
// Cost: under 0.001 ms a picture on a 2.3 GHz server core, seenFrom() included. A few small lists are made each time.
const QUICK = 5.5, // how hard the spring pulls: larger is stiffer
  LOOSE = 0.78, // below 1 it shoots past, above 1 it creeps in
  BREATH = 0.0022, // of what is seen: how far the camera drifts at rest
  NEAR = 0.3,
  FAR = 900;

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

export function flight(points, { quick = QUICK, loose = LOOSE, breath = BREATH } = {}) {
  const keys = points.map((p, i) => p.u ?? i);
  const rows = points.map((p) => [...p.at, ...p.look, p.wide]);
  const last = points.length - 1;
  // the direction at each point is that from its neighbour to the other one, so the path has no corners
  const slopes = rows.map((row, i) => {
    const a = Math.max(0, i - 1),
      b = Math.min(last, i + 1);
    return row.map((_, k) => (a === b ? 0 : (rows[b][k] - rows[a][k]) / (keys[b] - keys[a])));
  });
  const now = new Float64Array(7),
    speed = new Float64Array(7),
    goal = new Float64Array(7);
  let time = 0,
    begun = false;

  function aim(u, out) {
    let i = 0;
    while (i < last - 1 && u > keys[i + 1]) i++;
    const j = Math.min(last, i + 1),
      long = keys[j] - keys[i] || 1,
      t = Math.min(1, Math.max(0, (u - keys[i]) / long)),
      t2 = t * t,
      t3 = t2 * t;
    for (let k = 0; k < 7; k++)
      out[k] =
        (2 * t3 - 3 * t2 + 1) * rows[i][k] +
        (t3 - 2 * t2 + t) * long * slopes[i][k] +
        (3 * t2 - 2 * t3) * rows[j][k] +
        (t3 - t2) * long * slopes[j][k];
    return out;
  }
  const pose = (v) => ({ at: [v[0], v[1], v[2]], look: [v[3], v[4], v[5]], wide: Math.max(0.1, v[6]) });

  return {
    path: (u) => pose(aim(u, new Float64Array(7))),
    at(u, dt) {
      aim(u, goal);
      if (!dt || !begun) {
        now.set(goal);
        speed.fill(0);
        begun = true;
      } else {
        time += dt;
        // in small steps, so that a slow picture doesn't throw the camera
        for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 60) {
          const s = Math.min(left, 1 / 60);
          for (let k = 0; k < 7; k++) {
            speed[k] += s * (quick * quick * (goal[k] - now[k]) - 2 * loose * quick * speed[k]);
            now[k] += s * speed[k];
          }
        }
      }
      const out = pose(now),
        b = breath * out.wide;
      out.speed = Math.hypot(speed[0], speed[1], speed[2]);
      out.at[0] += b * (Math.sin(time * 0.61) + 0.6 * Math.sin(time * 0.97 + 1));
      out.at[1] += b * (Math.sin(time * 0.53 + 2) + 0.5 * Math.sin(time * 1.13));
      return out;
    },
  };
}

export function seenFrom({ at, look, wide }, w, h, roll = 0) {
  const to = [look[0] - at[0], look[1] - at[1], look[2] - at[2]],
    far = Math.hypot(...to),
    front = unit(to);
  let right = unit(cross(front, [0, 1, 0])),
    up = cross(right, front);
  if (roll) {
    const c = Math.cos(roll),
      s = Math.sin(roll);
    [right, up] = [right.map((r, i) => c * r + s * up[i]), up.map((r, i) => c * r - s * right[i])];
  }
  const across = wide / 2 / far,
    high = (across * h) / w;
  const row = (a, k, plus = 0) => [a[0] * k, a[1] * k, a[2] * k, -dot(a, at) * k + plus];
  const deep = (FAR + NEAR) / (FAR - NEAR);
  const rows = [
    row(right, 1 / across),
    row(up, 1 / high),
    row(front, deep, (-2 * FAR * NEAR) / (FAR - NEAR)),
    row(front, 1),
  ];
  const ray = (x, y) => {
    const a = ((x / w) * 2 - 1) * across,
      b = (1 - (y / h) * 2) * high;
    return [0, 1, 2].map((i) => front[i] + a * right[i] + b * up[i]);
  };
  const times = (r, p) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3];
  return {
    at,
    front,
    right,
    up,
    across,
    high,
    rows,
    ray,
    meets(x, y, z = 0) {
      const r = ray(x, y),
        k = (z - at[2]) / r[2];
      return k > 0 && Number.isFinite(k) ? [at[0] + k * r[0], at[1] + k * r[1], z] : null;
    },
    dot(p) {
      const d = times(rows[3], p),
        k = Math.max(1e-3, Math.abs(d));
      return [(times(rows[0], p) / k + 1) * 0.5 * w, (1 - times(rows[1], p) / k) * 0.5 * h, d];
    },
  };
}
