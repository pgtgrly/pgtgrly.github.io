/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye: in front of the whole mountain, down to GARG, beside it over the viaduct, to the place where the cars
// pass, out into the sun, up to the summit, and back out for the night. Every place is said from where GARG is at that time.
import { flight, seenFrom } from './stage/flight.js';
import { along, BACK, END, LONG, MIDDLE, RUN } from './rail.js';
import { clip, ease, mix } from './paintbox.js';

const share = (t) => {
  // how far along the rope the place is that lies the share t of the way back
  let a = 0,
    b = LONG;
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    if (-along(m).z / BACK < t) a = m;
    else b = m;
  }
  return a;
};
// how far GARG has come at a place of the page, in metres from its lowest place
export const START = 8; // so far the cars have gone when the first picture comes to rest
const STOPS = [
  [0, START],
  [0.12, START + 0.8],
  [0.5, share(0.13) - END],
  [1, share(0.285) - END],
  [1.5, share(0.4) - END],
  [1.86, MIDDLE - END - 5],
  [2, MIDDLE - END],
  [2.3, MIDDLE - END + 11],
  [2.6, share(0.655) - END],
  [3, share(0.755) - END],
  [3.4, share(0.88) - END],
  [3.72, RUN - 1.5],
  [4, RUN],
];
export function run(u) {
  let i = 0;
  while (i < STOPS.length - 2 && u > STOPS[i + 1][0]) i++;
  // no corners: the slope at each point is that between its neighbours, and never backwards
  const s = STOPS,
    slope = (k) =>
      k <= 0 || k >= s.length - 1 ? 0 : (s[k + 1][1] - s[k - 1][1]) / (s[k + 1][0] - s[k - 1][0]),
    long = s[i + 1][0] - s[i][0],
    t = clip((u - s[i][0]) / long),
    t2 = t * t,
    t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * s[i][1] +
    (t3 - 2 * t2 + t) * long * slope(i) +
    (3 * t2 - 2 * t3) * s[i + 1][1] +
    (t3 - t2) * long * slope(i + 1)
  );
}

// [u, the eye from GARG, where it looks from GARG, metres seen from side to side there]: a wide window, then an upright one
const KEYS = [
  [0.27, [16, 21, 66], [4, 13, -16], 62, [13, 20, 60], [6, 12, -20], 33],
  [0.52, [7.5, 3.2, 15], [2.2, 2.6, -4], 25, [3.6, 2.7, 15], [1, 1.0, -4], 11.5],
  [0.74, [-4.4, 2.2, 13], [2, 4.5, -10], 24, [-2.6, 1.4, 12.5], [1, 4.2, -10], 15],
  [1, [25, -2, 27], [7, -4.5, 0], 40, [13, -2.5, 23], [0.6, -8.4, -1], 19],
  [1.3, [11, 6.5, 14], [0, 6, -12], 26, [6.4, 5.2, 14], [0, 4.4, -12], 15],
  [1.62, [-5, 6.6, 12], [-2, 7, -14], 28, [-2.5, 6.8, 13], [-1.2, 6.4, -14], 16],
  [2, [-1.2, 5.4, 21], [-1.2, 1.6, -2], 25, [-0.9, 3.8, 22], [-0.9, -2.6, 2], 14.6],
  [2.3, [-10, 1.4, 17], [-3, 2.6, -8], 30, [-6.4, 1.6, 19], [-2.2, -1.4, -8], 16],
  [2.6, [-7, 4.6, 12], [1, 4.6, -10], 24, [-4.4, 4.6, 12], [1.4, 4.6, -10], 14],
  [3, [-13, 6, 27], [8, 0.5, -4], 38, [-6.5, 5.6, 25], [0.2, -6.4, -2], 18.5],
  [3.4, [-5, 4, 17], [2, 9, -14], 34, [-3, 3.4, 17], [1, 10, -14], 22],
  [3.68, [6, 5, 19], [2, 9, -10], 34, [4, 4.4, 22], [1, 8, -10], 21],
];
// Where the lower wheel and the upper one are seen when the whole line is in sight, in shares of the window
const WHOLE = {
  wide: { foot: [0.265, 0.84], head: [0.69, 0.47], from: [70, 58, 190] },
  tall: { foot: [0.34, 0.79], head: [0.66, 0.43], from: [26, 62, 205] },
};

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const spot = (d) => {
  const p = along(d);
  return [p.x, p.y, p.z];
};
// the eye from which both ends of the line are seen where they should be
function whole(W, H, how) {
  const a = spot(END),
    b = spot(LONG - END),
    { from } = how,
    goal = [how.foot[0] * W, how.foot[1] * H, how.head[0] * W, how.head[1] * H];
  let v = [from[0], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 150];
  const pose = (q) => ({ at: [q[0], from[1], from[2]], look: [q[1], q[2], -50], wide: Math.max(20, q[3]) });
  const miss = (q) => {
    const e = seenFrom(pose(q), W, H),
      p = e.dot(a),
      r = e.dot(b);
    return [p[0] - goal[0], p[1] - goal[1], r[0] - goal[2], r[1] - goal[3]];
  };
  for (let k = 0; k < 14; k++) {
    const m = miss(v);
    const rows = m.map((x) => [0, 0, 0, 0, -x]);
    for (let i = 0; i < 4; i++) {
      const w = [...v];
      w[i] += 0.01;
      miss(w).forEach((x, j) => (rows[j][i] = (x - m[j]) / 0.01));
    }
    // four numbers from four equations
    for (let i = 0; i < 4; i++) {
      let best = i;
      for (let j = i; j < 4; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
      [rows[i], rows[best]] = [rows[best], rows[i]];
      if (Math.abs(rows[i][i]) < 1e-9) return pose(v);
      for (let j = 0; j < 4; j++)
        if (j !== i) {
          const f = rows[j][i] / rows[i][i];
          for (let c = i; c < 5; c++) rows[j][c] -= f * rows[i][c];
        }
    }
    v = v.map((x, i) => x + 0.8 * Math.max(-60, Math.min(60, rows[i][4] / rows[i][i])));
  }
  return pose(v);
}

const STEP = 0.1;
export function way(W, H, { last = null } = {}) {
  const tall = clip((H / W - 0.7) / 0.9),
    ends = tall > 0.5 ? WHOLE.tall : WHOLE.wide,
    first = whole(W, H, ends),
    end = whole(W, H, last ?? ends);
  const at = (u) => spot(END + run(u));
  const from = (u, p) => [u, minus(p.at, at(u)), minus(p.look, at(u)), p.wide];
  const keys = [
    from(0, first),
    ...KEYS.map(([u, a, b, w, c, d, x]) => [
      u,
      a.map((v, i) => mix(v, c[i], tall)),
      b.map((v, i) => mix(v, d[i], tall)),
      mix(w, x, tall),
    ]),
    from(4, end),
  ].map(([u, a, b, w]) => {
    const long = Math.hypot(...a);
    return { u, v: [...a.map((x) => x / long), Math.log(long), ...b.map((x) => x / long), Math.log(w)] };
  });
  // distances go by shares and not by metres, so that a dive is as quick at its end as at its start
  const between = (u) => {
    let i = 0;
    while (i < keys.length - 2 && u > keys[i + 1].u) i++;
    const slope = (k, c) => {
      const a = keys[Math.max(0, k - 1)],
        b = keys[Math.min(keys.length - 1, k + 1)];
      return k <= 0 || k >= keys.length - 1 ? 0 : (b.v[c] - a.v[c]) / (b.u - a.u);
    };
    const a = keys[i],
      b = keys[i + 1],
      long = b.u - a.u,
      t = clip((u - a.u) / long),
      t2 = t * t,
      t3 = t2 * t;
    return a.v.map(
      (_, c) =>
        (2 * t3 - 3 * t2 + 1) * a.v[c] +
        (t3 - 2 * t2 + t) * long * slope(i, c) +
        (3 * t2 - 2 * t3) * b.v[c] +
        (t3 - t2) * long * slope(i + 1, c),
    );
  };
  const points = [];
  for (let k = 0; k <= Math.round(4 / STEP); k++) {
    const u = k * STEP,
      p = at(u),
      v = between(u),
      long = Math.exp(v[3]),
      n = long / Math.hypot(v[0], v[1], v[2]);
    points.push({
      u,
      at: p.map((x, i) => x + v[i] * n),
      look: p.map((x, i) => x + v[4 + i] * long),
      wide: Math.exp(v[7]),
    });
  }
  return flight(points, { quick: 6.5, loose: 0.86, breath: 0.0012 });
}
// the third stop is taller than a window: while its words go by, the cars go on
const SLOW = 0.3;
export const time = (u, inside) =>
  u < 2 ? u : u === 2 ? 2 + SLOW * inside : u < 3 ? 2 + SLOW + (1 - SLOW) * (u - 2) : u;
export const dive = (u) => ease(clip(u / 0.5));
