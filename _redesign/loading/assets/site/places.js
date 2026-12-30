/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where to look at each part of the way down.
import { state } from './state.js';
import { clamp, mix, smooth } from './tube.js';
import { lens } from './glass.js';
import { STOPS } from './loading.js';
import { pl, tall, two, look, K } from './stage.js';

// between which heights the name hangs, at the top of the page and at its end, where the words need more room
const FIRST = { two: [0.062, 0.768], one: [0.1, 0.66] },
  LAST = { two: [0.07, 0.62], one: [0.1, 0.66] };

/* where to look */
const focusOf = (t) => {
  let k = 0;
  for (let i = 1; i < 10; i++) if (t >= K[i]) k = i;
  const L = pl.L[k];
  t = clamp(t, L.t0, L.t1);
  let X = 0,
    Y = 0,
    n = 0;
  for (const s of L.strokes) {
    const T = s.T,
      e = T.length - 1;
    if (t < T[0] || t > T[e] + 0.002) continue;
    let i = 0;
    while (i < e - 1 && T[i + 1] < t) i++;
    const u = clamp((t - T[i]) / (T[i + 1] - T[i]));
    X += mix(s.P[i][0], s.P[i + 1][0], u);
    Y += mix(s.P[i][1], s.P[i + 1][1], u);
    n++;
  }
  return n ? [X / n, Y / n] : [L.x + L.w / 2, L.y + 4];
};
export const front = (t) => {
  let X = 0,
    Y = 0;
  for (let i = -4; i <= 4; i++) {
    const f = focusOf(clamp(t + i * 0.005, 0.004, 0.966));
    X += f[0];
    Y += f[1];
  }
  return [X / 9, Y / 9];
};
export const views = () => {
  const L = pl.L,
    mid = (k) => L[k].x + L[k].w / 2,
    a = state.w / state.h,
    band = (i) => (state.side ? 0.96 : Math.max(0.13, state.room?.[i] ?? 0.54)),
    // the whole name, as large as it goes between two heights on the page
    whole = ([top, low]) => ({
      x: (pl.x0 + pl.x1) / 2,
      y: (pl.y0 + pl.y1) / 2,
      tall: Math.max((pl.x1 - pl.x0) / (tall ? 0.955 : 0.94) / a, (pl.y1 - pl.y0) / (low - top)),
      ay: 1 - top - low,
      flat: 1,
    }),
    first = state.side
      ? [state.stack ? 0.16 : 0.07, 0.93]
      : tall
        ? [0.07, Math.max(0.12, band(0) * 1.185 - 0.07)]
        : two
          ? FIRST.two
          : FIRST.one,
    last = state.side
      ? [0.08, 0.85]
      : tall
        ? [0.1, Math.max(0.15, band(STOPS.length - 1) * 1.33 - 0.1)]
        : two
          ? LAST.two
          : LAST.one,
    at = (i, x, y) => {
      // Angle the lens below the shared links. Keep the bottom edge where
      // it was so a long title never gives up space to the glass.
      const inset = Math.min(56 / state.h, 0.3 * band(i));
      const space = band(i) - inset;
      const h = Math.max(10.7 / space, (tall ? 8.6 : state.side ? 11.5 : 15) / a);
      return { x, y: y + 4, tall: h, ay: 1 - space - 2 * inset - 0.012, flat: 0 };
    },
    inside = [
      at(1, tall ? mid(1) - 0.2 : (L[0].x + L[1].x + L[1].w) / 2 + 1.5, 0),
      at(2, mid(2), 0),
      at(3, mid(4), 0),
      at(4, mid(6), L[6].y),
      at(5, tall ? mid(8) : (mid(7) + mid(8)) / 2, L[8].y),
    ];
  return [whole(first), ...inside, whole(last)];
};
function view(q) {
  const V = views();
  let i = 0;
  while (i < STOPS.length - 2 && q > STOPS[i + 1]) i++;
  const a = STOPS[i],
    b = STOPS[i + 1],
    A = V[i],
    B = V[i + 1],
    progress = (q - a) / (b - a),
    u = smooth(0.12, 0.88, progress),
    dive = smooth(0.15, 0.46, progress) * (1 - smooth(0.54, 0.85, progress)),
    f = front(q),
    near = state.h / (tall ? state.w / 5.4 : Math.min(state.h / 7.2, state.w / 11)),
    k = (m) => Math.exp(mix(Math.log(A[m]), Math.log(B[m]), u));
  const flat = mix(A.flat, B.flat, u);
  let v = { x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), tall: k('tall'), ay: mix(A.ay, B.ay, u) };
  if (flat > 0 && flat < 1) {
    // Keep the letter in sight as it approaches, even when both views have the same height.
    const far = A.flat ? A : B,
      close = A.flat ? B : A,
      delta = far.tall - close.tall,
      s = Math.abs(delta) < 1e-6 ? flat : (v.tall - close.tall) / delta;
    v.x = mix(close.x, far.x, s);
    v.y = mix(close.y, far.y, s);
  }
  const o = V[0],
    b_ = two ? smooth(0.548, 0.564, q) * (1 - smooth(0.584, 0.604, q)) : 0;
  const R = {
    x: mix(v.x, f[0], dive),
    y: mix(v.y, f[1] + 0.1, dive),
    tall: Math.exp(mix(Math.log(v.tall), Math.log(near), dive)),
    ay: mix(v.ay, 0.06, dive),
    flat: flat * (1 - dive),
  };
  if (b_ > 0) {
    const T = Math.exp(mix(Math.log(R.tall), Math.log(o.tall), b_)),
      s = Math.abs(o.tall - R.tall) < 1e-6 ? b_ : (T - R.tall) / (o.tall - R.tall);
    R.x = mix(R.x, o.x, s);
    R.y = mix(R.y, o.y, s);
    R.tall = T;
    R.ay = mix(R.ay, o.ay, b_);
    R.flat = Math.max(R.flat, b_);
  }
  return R;
}
export function aim() {
  const v = look.view ? { ...views()[0], ...look.view } : view(state.at),
    z = look.z,
    L0 = lens({ ...v, pitch: mix(0.115, 0.03, v.flat), yaw: 0 }, state.w, state.h);
  if (z > 1.001) {
    const q = look.at || [v.x, v.y];
    v.x = q[0] + (v.x - q[0]) / z;
    v.y = q[1] + (v.y - q[1]) / z;
    v.tall /= z;
  }
  state.cam = lens(
    {
      ...v,
      pitch: mix(0.115, 0.03, v.flat) - look.y * 0.03 * (1 - v.flat * 0.6),
      yaw: look.x * 0.075 * (1 - v.flat * 0.5),
    },
    state.w,
    state.h,
  );
  state.cam.wide = (v.tall * state.w) / state.h / 2 + 1.5;
  state.cam.flat = v.flat;
  return L0;
}
