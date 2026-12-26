/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lens, at the mould's own height: where it stands, which way it looks, and what is where on the screen.
import { mix, smooth } from '../../kit/shape.js';
import { small, still } from '../page.js';
import { trip } from './trip.js';
import { way, bend, talks, spots, FOREST, END } from './road.js';

const STEEP = -1.02, // how far down it looks at first
  FAR = 2600;

export const narrow = () => trip.W < 833 && trip.H > 480;

// a long list of talks needs more dark air above the ground
const MORE = Math.max(0, spots(talks).length - 3);
const air = (d) =>
  (narrow() ? 0.06 * MORE : MORE && (trip.H < 480 ? 0.15 : 0.11)) * (1 - smooth(560, 1100, d));

// how high on the screen the end of the plate is, as a share of its height from the top
const horizon = (d, end) => {
  if (narrow()) return mix(mix(0.7, 0.61, smooth(300, 900, d)), 0.67, end);
  return mix(d < 700 ? mix(0.545, 0.5, smooth(300, 700, d)) : 0.5, 0.655, end);
};
export const look = () => {
  const { t, d, q, W, H } = trip,
    end = smooth(FOREST - 420, END, d),
    e = smooth(0, 1, (q - 0.18) / 0.74),
    f = H * (small ? 0.92 : mix(1.08, 1.22, smooth(FOREST - 500, END, d))),
    dip = H < 480 ? 0.15 * (1 - end) : 0,
    level = Math.atan(((dip + horizon(d, end) + air(d) - 0.5) * H) / f),
    breath = still ? 0 : Math.sin(t * 0.31) * 1.1,
    z = mix(small ? 330 : 420, mix(50, 64, end) * (small ? 0.92 : 1) + breath, e),
    pitch = mix(STEEP, level, e),
    sway = still ? 0 : Math.sin(t * 0.17) * 5 * e,
    x = way(d + 40) * 0.92 + (small ? 9 : 38) * smooth(260, 520, d) * (1 - end) + sway,
    yaw = bend(d) * e,
    [c, s, cy, sy] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw)],
    low = Math.atan(H / 2 / f),
    near = Math.max(30, ((z - 34) / Math.tan(Math.max(0.12, low - pitch))) * 0.5);
  trip.cam = {
    E: [x, (1 - e) * 210 - d, z],
    F: [sy * c, -cy * c, s],
    R: [cy, sy, 0],
    U: [-sy * s, cy * s, c],
    f,
    W,
    H,
    // the net of triangles: where it starts, how it widens, how wide
    grid: [near, Math.log(Math.max(4200, near * 6) / near), (W / 2 / f / Math.max(0.4, c)) * 1.12, 0],
  };
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// from the ground to the screen: x, y, and how far away
export const see = (p) => {
  const { cam, W, H } = trip,
    v = p.map((k, i) => k - cam.E[i]),
    z = dot(v, cam.F);
  return [W / 2 + (dot(v, cam.R) * cam.f) / z, H / 2 - (dot(v, cam.U) * cam.f) / z, z];
};
// and back: the spot on the ground under a finger, as [x, d]
export const under = (x, y, height = 8) => {
  const { cam, W, H } = trip,
    a = (x - W / 2) / cam.f,
    b = -(y - H / 2) / cam.f,
    v = [0, 1, 2].map((i) => cam.F[i] + cam.R[i] * a + cam.U[i] * b);
  if (v[2] > -0.012) return null;
  const k = (height - cam.E[2]) / v[2];
  return k > FAR ? null : [cam.E[0] + v[0] * k, -(cam.E[1] + v[1] * k)];
};
