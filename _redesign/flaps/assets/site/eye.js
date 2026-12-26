/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: where it stands, what it sees, and how to lay a flat piece of page on to something in the picture.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  norm = (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const look = ({ at, yaw, pitch, d }, dy = 0, dp = 0) => {
  const y = yaw + dy,
    p = pitch + dp;
  return {
    at: [...at],
    eye: [
      at[0] + d * Math.sin(y) * Math.cos(p),
      at[1] + d * Math.sin(p),
      at[2] + d * Math.cos(y) * Math.cos(p),
    ],
  };
};
export function flat({ eye, at, fov }, aspect, near = 0.6, far = 260) {
  const z = norm(sub(eye, at)),
    x = norm(cross([0, 1, 0], z)),
    y = cross(z, x),
    f = 1 / Math.tan(fov / 2),
    a = (far + near) / (near - far),
    b = (2 * far * near) / (near - far),
    V = [
      x[0],
      y[0],
      z[0],
      0,
      x[1],
      y[1],
      z[1],
      0,
      x[2],
      y[2],
      z[2],
      0,
      -dot(x, eye),
      -dot(y, eye),
      -dot(z, eye),
      1,
    ],
    vp = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const [p, q, r, s] = [V[c * 4], V[c * 4 + 1], V[c * 4 + 2], V[c * 4 + 3]];
    vp[c * 4] = (p * f) / aspect;
    vp[c * 4 + 1] = q * f;
    vp[c * 4 + 2] = r * a + s * b;
    vp[c * 4 + 3] = -r;
  }
  const on = (p) => {
    const o = [0, 1, 2, 3].map((r) => vp[r] * p[0] + vp[4 + r] * p[1] + vp[8 + r] * p[2] + vp[12 + r]);
    return [o[0] / o[3], o[1] / o[3], o[3]];
  };
  // o is where the page's top left corner lies, du and dv are one pixel to the right and one pixel down
  const css = (o, du, dv, w, h, sure = []) => {
    const row = (r) => [
        vp[r] * du[0] + vp[4 + r] * du[1] + vp[8 + r] * du[2],
        vp[r] * dv[0] + vp[4 + r] * dv[1] + vp[8 + r] * dv[2],
        vp[r] * o[0] + vp[4 + r] * o[1] + vp[8 + r] * o[2] + vp[12 + r],
      ],
      X = row(0),
      Y = row(1),
      W = row(3);
    for (const [a, b] of sure) if (W[0] * a + W[1] * b + W[2] < 1) return '';
    if (W[2] < 0.05) return '';
    const sx = [0, 1, 2].map((i) => (X[i] * 0.5 + W[i] * 0.5) * w),
      sy = [0, 1, 2].map((i) => (W[i] * 0.5 - Y[i] * 0.5) * h),
      k = 1 / W[2],
      n = (v) => +(v * k).toPrecision(9);
    return `matrix3d(${n(sx[0])},${n(sy[0])},0,${n(W[0])},${n(sx[1])},${n(sy[1])},0,${n(W[1])},0,0,1,0,${n(sx[2])},${n(sy[2])},0,1)`;
  };
  return { vp, on, css, eye, x, y, z, tan: Math.tan(fov / 2), aspect };
}
// how far to back away for a box on the wall to fill the view from this side
export function pose({ yaw, pitch, fov, aspect, box: [x0, y0, x1, y1], fill = 0.965 }) {
  const r = { at: [(x0 + x1) / 2, (y0 + y1) / 2, 0], yaw, pitch, d: (y1 - y0) / 2 / Math.tan(fov / 2) };
  for (let i = 0; i < 24; i++) {
    const c = flat({ ...look(r), fov }, aspect),
      P = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map(([a, b]) => c.on([a, b, 0])),
      X = P.map((p) => p[0]),
      Y = P.map((p) => p[1]),
      l = Math.min(...X),
      h = Math.max(...X),
      b = Math.min(...Y),
      t = Math.max(...Y),
      s = Math.max((h - l) / 2, (t - b) / 2) / fill;
    r.at[0] += ((l + h) / 2) * r.d * c.tan * aspect * 0.9;
    r.at[1] += ((b + t) / 2) * r.d * c.tan * 0.9;
    r.d *= s;
  }
  return r;
}
export function ray(c, nx, ny, z) {
  const d = [0, 1, 2].map((i) => -c.z[i] + c.x[i] * nx * c.tan * c.aspect + c.y[i] * ny * c.tan),
    t = (z - c.eye[2]) / d[2];
  return t > 0 ? [c.eye[0] + d[0] * t, c.eye[1] + d[1] * t] : null;
}
// a smooth way through a list of [when, eye, at]
export function along(K, t) {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    p = K[i - 1] || a,
    n = K[i + 2] || b,
    h = b[0] - a[0],
    s = Math.min(1, Math.max(0, (t - a[0]) / h)),
    s2 = s * s,
    s3 = s2 * s,
    tan = (l, m, r, j, k) => (r[0] === l[0] ? 0 : (r[j][k] - l[j][k]) / (r[0] - l[0]));
  return { eye: [0, 1, 2].map((k) => f(1, k)), at: [0, 1, 2].map((k) => f(2, k)) };
  function f(j, k) {
    const ma = i ? tan(p, a, b, j, k) : 0,
      mb = K[i + 2] ? tan(a, b, n, j, k) : 0;
    return (
      (2 * s3 - 3 * s2 + 1) * a[j][k] +
      (s3 - 2 * s2 + s) * h * ma +
      (-2 * s3 + 3 * s2) * b[j][k] +
      (s3 - s2) * h * mb
    );
  }
}
