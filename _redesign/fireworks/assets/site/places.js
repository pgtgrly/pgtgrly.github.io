/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where we stand at each stop, and how we fly from one to the next.
import { state, L } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { PLACE } from './city.js';
import { LAND, HERE } from './land.js';
import { band, RAD, fixed, sky, show, N } from './page.js';

export const mouse = { x: 0, y: 0, sx: 0, sy: 0, k: 0 };

/* the six places we stand. yaw turns right, pitch looks up, f is the lens, sx and sy shift the picture, ink says where it must be dark enough to read */
export function places() {
  const a = state.W / state.H,
    tall = (L.tall = !band && a < 1.12),
    S = PLACE.sign,
    d = tall ? 118 : 122,
    y1 = 46 * RAD;
  L.a = a;
  if (band)
    return [
      {
        eye: [0, 12, -9],
        yaw: 0,
        pitch: 0,
        f: Math.max(2.3, a * 1.05),
        sx: 0,
        sy: -0.62,
        ink: [0.85, 0.5, 1, 1],
        side: [0, 0, 0],
        reach: [330, 190],
      },
    ];
  return [
    {
      eye: [0, tall ? 11.1 : 10.9, -13.6],
      yaw: 0,
      pitch: 0,
      f: tall ? a * 3.67 : Math.max(2.05, a * 1.3),
      sx: 0,
      sy: tall ? -0.06 : -0.24,
      ink: tall ? [0.3, 0.12, 0.5, 1.05] : [0.34, 0.42, 0.82, 1.05],
      side: [0, 0, 0],
      reach: [330, 190],
    },
    {
      eye: [S[0] - Math.sin(y1) * d, 1.3, S[1] - Math.cos(y1) * d],
      yaw: 46,
      pitch: 0,
      f: tall ? a * 4.6 : Math.max(1.75, (2.0 * a) / 1.6),
      sx: tall ? 0 : 0.42,
      sy: tall ? -0.02 : 0.06,
      ink: tall ? [0.22, 0.1, 0.34, 1] : [0.12, -0.09, 0.02, 1],
      side: tall ? [0, 0, 0] : [0.02, -0.22, 1],
      reach: [170, 120],
    },
    {
      eye: [-34, 214, 40],
      yaw: 14,
      pitch: tall ? -7 : -8,
      f: tall ? a * 2.9 : Math.max(1.55, a * 1.0),
      sx: 0,
      sy: tall ? 0.16 : 0.1,
      ink: tall ? [0.26, 0.1, 0.5, 1] : [0.28, 0.28, 0.72, 1],
      side: [0, 0, 0],
      reach: [400, 200],
    },
    {
      eye: [118, 455, 520],
      yaw: 8,
      pitch: tall ? -80 : -76,
      f: tall ? a * 3.3 : Math.max(1.7, a * 1.08),
      sx: 0,
      sy: tall ? 0.22 : 0.16,
      ink: tall ? [0.24, 0.02, 0.46, 1] : [0.26, 0.22, 0.7, 1],
      side: [0, 0, 0],
      reach: [400, 210],
    },
    {
      eye: [PLACE.barge[0] - PLACE.barge[2] + 2.6, 3.95, PLACE.barge[1] + 0.15],
      yaw: 84,
      pitch: tall ? 9 : 8,
      f: tall ? a * 2.15 : Math.max(1.15, a * 0.78),
      sx: 0,
      sy: tall ? -0.02 : -0.14,
      ink: tall ? [0.15, 0.18, 0.5, 1] : [0.15, 0.4, 0.76, 1],
      side: [0, 0, 0],
      reach: [330, 190],
    },
    {
      eye: [HERE.x, LAND + HERE.eye, HERE.z],
      yaw: 9,
      pitch: 0,
      f: tall ? Math.min(a * 2.6, 1.45) : Math.max(1.2, Math.min(a, 1.95) * 0.84),
      sx: 0,
      sy: tall ? -0.2 : -0.27,
      ink: tall ? [0.24, 0.2, 0.56, 1.05] : [0.24, 0.46, 0.8, 1.05],
      side: [0, 0, 0],
      reach: [330, 190],
    },
  ];
}
// how we get from each to the next: two points in the air to bend the flight round
const VIA = [
  [
    [4, 10.4, 12],
    [70, 1.7, 70],
  ],
  [
    [70, 2.4, 50],
    [-22, 120, 10],
  ],
  [
    [-10, 330, 110],
    [70, 480, 330],
  ],
  [
    [170, 330, 590],
    [-150, 16, 318],
  ],
  [
    [-74, 44, 262],
    [-86, 19, 24],
  ],
];
export const axes = (yaw, pitch, roll = 0) => {
  const [cy, sy, cp, sp, cr, sr] = [
      Math.cos(yaw),
      Math.sin(yaw),
      Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(roll),
      Math.sin(roll),
    ],
    R = [cy, 0, -sy],
    U = [-sy * sp, cp, -cy * sp],
    F = [sy * cp, sp, cy * cp];
  return new Float32Array([
    ...R.map((v, i) => v * cr + U[i] * sr),
    ...U.map((v, i) => v * cr - R[i] * sr),
    ...F,
  ]);
};
export function look(v) {
  const i = clamp(Math.floor(v), 0, Math.max(0, N - 2)),
    k = N > 1 ? clamp(v - i) : 0,
    e = k * k * k * (k * (6 * k - 15) + 10),
    A = L.at[i],
    B = L.at[i + 1] || A,
    via = VIA[i],
    q = 1 - e,
    turn = smooth(0, 1, e),
    m = (p, t = e) => (Array.isArray(A[p]) ? A[p].map((c, j) => mix(c, B[p][j], t)) : mix(A[p], B[p], t)),
    t = state.clock,
    sway = fixed ? 0 : 1,
    high = clamp(sky.eye[1] / 200, 0.12, 1.6);
  const eye =
    band || !k
      ? [...A.eye]
      : A.eye.map(
          (c, j) =>
            q * q * q * c + 3 * q * q * e * via[0][j] + 3 * q * e * e * via[1][j] + e * e * e * B.eye[j],
        );
  eye[0] += (Math.sin(t * 0.13) * 1.2 + mouse.sx * 3) * high * sway;
  eye[1] = Math.max(
    1,
    eye[1] + (Math.sin(t * 0.19) * 0.5 - mouse.sy * 1.2) * high * sway * (eye[1] < 5 ? 0.25 : 1),
  );
  eye[2] += Math.cos(t * 0.11) * 0.9 * high * sway;
  const lean = Math.sin(k * Math.PI) ** 2 * clamp((B.yaw - A.yaw) / 60, -1, 1) * 0.16,
    spin = Math.round(v) === 3 ? Math.sin(t * 0.05) * 0.05 * sway : 0;
  sky.eye = eye;
  sky.axes = axes(
    m('yaw', turn) * RAD + (mouse.sx * 0.035 + Math.sin(t * 0.07) * 0.006) * sway + spin,
    m('pitch', turn) * RAD - mouse.sy * 0.02 * sway,
    -lean,
  );
  const f = m('f');
  sky.lens = [f / L.a, f, m('sx'), m('sy')];
  sky.ink = m('ink');
  sky.side = m('side');
  sky.reach = m('reach');
  sky.quiet = band
    ? 1
    : 1 - 0.62 * (1 - clamp(Math.abs(v - 1) * 1.6)) - 0.35 * (1 - clamp(Math.abs(v - 3) * 1.6));
  {
    const S = [0.2, 0.4, 0.7, 0.5, 1, 1],
      a = clamp(Math.floor(v), 0, 5),
      b = Math.min(5, a + 1);
    sky.shade = band ? 0.4 : mix(S[a], S[b], clamp(v - a));
    sky.calm = 1 - 0.5 * smooth(4.4, 5, v);
    const up = band ? 0 : smooth(0.12, 0.55, v) * (1 - smooth(1.7, 2.3, v));
    if (up !== look.up) {
      look.up = up;
      if (show.board) sky.boards(show.backs(up));
    }
  }
  sky.veil = [show.ceiling ?? 9, 0.92 * clamp(1 - v * 1.4)];
}
