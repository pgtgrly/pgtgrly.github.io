/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye, and how far the cars have come at each place of the page. The eye goes with GARG: down to it out of the
// sky, beside it over the gorge, behind it through the tunnel, stands still where the cars meet, turns round above the clouds,
// and flies off backwards at the end. Where GARG is in the window comes from the page: it keeps to the room beside the words.
import { seenFrom } from './stage/flight.js';
import { along, END, LONG, MIDDLE, RUN } from './rail.js';
import { clip, hypot, mix, sin } from './paintbox.js';

export const START = 8; // so far the cars have gone when the first picture comes to rest
// [place on the page, metres from the lower wheel to GARG]. Around the middle they creep
const STOPS = [
  [0, END + START],
  [0.12, END + START + 1],
  [0.5, 24],
  [1, 42.5],
  [1.32, 55],
  [1.5, 65],
  [1.62, 74],
  [1.74, 84],
  [1.89, MIDDLE - 3],
  [1.97, MIDDLE - 0.5],
  [2, MIDDLE],
  [2.06, MIDDLE + 0.6],
  [2.15, MIDDLE + 5],
  [2.3, 108],
  [2.6, 124],
  [2.8, 135],
  [3, 141],
  [3.25, 160],
  [3.38, END + RUN - 1],
  [3.44, END + RUN],
  [3.5, END + RUN],
  [3.62, 150],
  [3.86, MIDDLE + 6],
  [4, MIDDLE],
];
// a line through all of them without corners. Where it turns back it stands still for a moment
const smooth = (p, u) => {
  let i = 0;
  while (i < p.length - 2 && u > p[i + 1][0]) i++;
  const slope = (k) => {
      if (k <= 0 || k >= p.length - 1) return 0;
      const a = (p[k][1] - p[k - 1][1]) / (p[k][0] - p[k - 1][0]),
        b = (p[k + 1][1] - p[k][1]) / (p[k + 1][0] - p[k][0]);
      return a * b > 0 ? (2 * a * b) / (a + b) : 0;
    },
    long = p[i + 1][0] - p[i][0],
    t = clip((u - p[i][0]) / long),
    t2 = t * t,
    t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * p[i][1] +
    (t3 - 2 * t2 + t) * long * slope(i) +
    (3 * t2 - 2 * t3) * p[i + 1][1] +
    (t3 - t2) * long * slope(i + 1)
  );
};
export const run = (u) => smooth(STOPS, u) - END;

// Where the eye is: metres to the right of the line, up from it, and how far down the line from GARG. What it looks at, from
// where GARG stands. And how many metres have to fit into the room, across and up. `room` is the stop whose room it is
const AIM = [0, 4.2, 0];
const KEYS = [
  { u: 0.3, eye: [8, 22, 38], aim: AIM, box: [12, 18] },
  { u: 0.5, eye: [4.6, 9.6, 13], aim: AIM, box: [8, 12] },
  { u: 0.74, eye: [-2.6, 10, 13.5], aim: AIM, box: [7.6, 12.5] },
  { u: 1, eye: [25, 9, 15], aim: [0.8, 3.2, 0], box: [20, 17.5], room: 1 },
  { u: 1.3, eye: [3, 9, 15], aim: AIM, box: [9, 13] },
  { u: 1.46, eye: [0.7, 7.4, 11.5], aim: AIM, box: [9, 13] },
  { u: 1.58, eye: [-0.4, 7.2, 12], aim: AIM, box: [9, 13] },
  { u: 1.72, eye: [-0.4, 7, 13.5], aim: [1.7, 5, -1], box: [11, 14] },
  { u: 1.79, eye: [-1.2, 10, 15.5], aim: [0.4, 5.6, -2], box: [14.5, 14] },
  { u: 1.88, eye: [-0.9, 13, 17], aim: [-0.7, 5.6, -1], box: [15.5, 13] },
  { u: 2, eye: [-1.2, 21, 18.5], aim: [-1.2, 5.4, 0], box: [15.2, 12], room: 2 },
  { u: 2.05, eye: [2.2, 20, 18], aim: [-1.2, 5.4, 0], box: [15.2, 12], room: 'still' },
  { u: 2.15, eye: [4, 13, 23], aim: [4, 5, 0], box: [15, 12], room: 'half' },
  { u: 2.3, eye: [7, 10, 25], aim: [3, 5, 0], box: [15, 14], room: 'gone' },
  { u: 2.56, eye: [-4.6, 9, 14], aim: [0.6, 4.2, 0], box: [10.5, 13] },
  { u: 2.76, eye: [-15, 6, -2], aim: [0, 5.4, 0], box: [14, 16] },
  { u: 3, eye: [-9, 9, -19], aim: [3.4, 10, 0], box: [21, 19], room: 3 },
  { u: 3.3, eye: [-15, 8, 0], aim: AIM, box: [15, 16] },
  { u: 3.46, eye: [-7, 11, 15], aim: AIM, box: [11, 14] },
  { u: 3.7, eye: [6, 22, 40], aim: AIM, box: [18, 26] },
];
// Where the lower end of the line and its upper end are seen when all of it is in sight, in shares of the window: in the first
// picture, and in the last one, where only its middle counts. The line is steep, so a wide window looks at it from the side
const WHOLE = {
  tall: {
    first: { foot: [0.34, 0.79], head: [0.66, 0.43], from: [26, 62, 205] },
    last: { foot: [0.3, 0.66], head: [0.72, 0.2], from: [26, 62, 205] },
  },
  wide: (r) => ({
    first: { foot: [0.35 - 0.17 * r, 0.93], head: [0.35 + 0.17 * r, 0.55], from: [150, 62, 170] },
    last: {
      foot: [0.5 - 0.17 * r - 0.304 * Math.min(r, 0.625), 1.04],
      head: [0.5 + 0.17 * r - 0.304 * Math.min(r, 0.625), 0.6],
      from: [150, 62, 170],
    },
  }),
};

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
  const pose = (q) => ({ at: [q[0], from[1], from[2]], look: [q[1], q[2], -50], wide: Math.max(20, q[3]) });
  const miss = (q) => {
    const e = seenFrom(pose(q), W, H),
      p = e.dot(a),
      r = e.dot(b);
    return [p[0] - goal[0], p[1] - goal[1], r[0] - goal[2], r[1] - goal[3]];
  };
  // from one place or another it finds its way
  let best = null;
  for (const k of [1, 1.6, 0.8, 2.2, 1.3]) {
    const v = solve([from[0], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 150 * k * Math.max(1, W / H)], miss),
      far = hypot(...miss(v)),
      off = Number.isFinite(far) ? far : 1e9;
    if (!best || off < best.off) best = { v, off };
    if (off < 0.05 * H) break;
  }
  return pose(best.v);
}
// four numbers `v` for which all four of `miss` are nothing, step by step
function solve(v, miss) {
  for (let k = 0; k < 14; k++) {
    const m = miss(v);
    const rows = m.map((x) => [0, 0, 0, 0, -x]);
    for (let i = 0; i < 4; i++) {
      const w = [...v];
      w[i] += 0.01;
      miss(w).forEach((x, j) => (rows[j][i] = (x - m[j]) / 0.01));
    }
    for (let i = 0; i < 4; i++) {
      let best = i;
      for (let j = i; j < 4; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
      [rows[i], rows[best]] = [rows[best], rows[i]];
      if (Math.abs(rows[i][i]) < 1e-9) return v;
      for (let j = 0; j < 4; j++)
        if (j !== i) {
          const f = rows[j][i] / rows[i][i];
          for (let c = i; c < 5; c++) rows[j][c] -= f * rows[i][c];
        }
    }
    v = v.map((x, i) => x + 0.8 * Math.max(-60, Math.min(60, rows[i][4] / rows[i][i])));
  }
  return v;
}

// `rooms`: the free places in the window that the page gives, for 1, 2 and 3, and where the second is when half of its words
// have gone by, and all. `ground`: how high the land is somewhere
export function way(W, H, { rooms, ground }) {
  const tall = clip((H / W - 0.7) / 0.9),
    ends = tall > 0.5 ? WHOLE.tall : WHOLE.wide(H / W),
    first = whole(W, H, ends.first),
    end = whole(W, H, ends.last),
    open = { x: 0, y: 0.1 * H, w: W, h: 0.8 * H },
    more = mix(1.14, 1, tall); // a wide window shows more around the car
  const from = (pose, d) => {
    const e = seenFrom(pose, W, H),
      p = e.dot(spot(d).map((v, i) => v + AIM[i]));
    return { pose, aim: AIM, x: p[0], y: p[1], m: Math.log(W / 2 / e.across / p[2]), high: 14 };
  };
  const keys = [
    { u: 0, ...from(first, END + run(0)) },
    ...KEYS.map((k) => {
      const room = rooms[k.room] ?? open;
      return {
        ...k,
        x: room.x + room.w / 2,
        y: room.y + room.h / 2,
        m: Math.log(Math.min(room.w / k.box[0], room.h / k.box[1]) / more),
        high: k.box[1],
      };
    }),
    { u: 4, ...from(end, END + run(4)) },
  ];
  const offset = (k, d, here) => {
    if (k.pose) return k.pose.at.map((v, i) => v - here[i]);
    const p = along(d - k.eye[2]);
    return [p.x + p.r[0] * k.eye[0] - here[0], p.y + k.eye[1] - here[1], p.z + p.r[2] * k.eye[0] - here[2]];
  };
  let soft = null;
  return {
    // the eye at a place `v` of the page. With `dt` it comes after a little, without it is there at once
    // `gap`: { y, h, k } the room between the words that go and those that come, and how much it counts
    at(v, dt = 0, t = 0, gap = null, jolt = 0) {
      soft =
        soft === null || !dt || Math.abs(v - soft) > 0.7 ? v : soft + (v - soft) * (1 - Math.exp(-dt * 7.5));
      const u = soft,
        d = END + run(v),
        here = spot(d);
      let i = 0;
      while (i < keys.length - 2 && u > keys[i + 1].u) i++;
      const near = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(keys.length - 1, i + 2)]];
      // distances go by shares and not by metres, so that a dive is as quick at its end as at its start
      const rows = near.map((k) => {
        const o = offset(k, d, here),
          n = hypot(...o);
        return [k.u, ...o.map((q) => q / n), Math.log(n), ...k.aim, k.x, k.y, k.m, k.high];
      });
      const v4 = rows[0].map((_, c) => (c ? smooth4(rows, c, u) : 0));
      if (gap) {
        v4[9] = mix(v4[9], gap.y + gap.h / 2, gap.k);
        v4[10] = mix(v4[10], Math.min(v4[10], Math.log(Math.max(H * 0.2, gap.h) / v4[11])), gap.k);
      }
      v4[9] += jolt;
      const n = Math.exp(v4[4]) / hypot(v4[1], v4[2], v4[3]),
        at = [0, 1, 2].map((k) => here[k] + v4[1 + k] * n),
        aim = [0, 1, 2].map((k) => here[k] + v4[5 + k]);
      at[0] += 0.05 * sin(t * 0.5) * Math.min(4, n / 14);
      at[1] += 0.04 * sin(t * 0.37 + 1) * Math.min(4, n / 14);
      if (ground && (u < 1.24 || u > 1.72)) at[1] = Math.max(at[1], ground(at[0], at[2]) + 1.3);
      const far = hypot(aim[0] - at[0], aim[1] - at[1], aim[2] - at[2]),
        wide = W / Math.exp(v4[10]),
        px = W / wide; // for a metre there
      // turned so that what it looks at is seen in its room
      let look = aim,
        eye = null;
      for (let k = 0; k < 4; k++) {
        eye = seenFrom(
          { at, look, wide: (wide * hypot(look[0] - at[0], look[1] - at[1], look[2] - at[2])) / far },
          W,
          H,
        );
        const p = eye.dot(aim),
          dx = (v4[8] - p[0]) / px,
          dy = (v4[9] - p[1]) / px;
        if (Math.abs(dx) + Math.abs(dy) < 0.004) break;
        look = look.map((q, c) => q - eye.right[c] * dx + eye.up[c] * dy);
      }
      return eye;
    },
  };
}
// between the second and the third of four rows, through all of them
function smooth4(rows, c, u) {
  const [a, b, e, f] = rows,
    long = e[0] - b[0],
    t = clip((u - b[0]) / long),
    t2 = t * t,
    t3 = t2 * t;
  const s0 = a === b ? 0 : ((e[c] - a[c]) / (e[0] - a[0])) * long,
    s1 = f === e ? 0 : ((f[c] - b[c]) / (f[0] - b[0])) * long;
  return (2 * t3 - 3 * t2 + 1) * b[c] + (t3 - 2 * t2 + t) * s0 + (3 * t2 - 2 * t3) * e[c] + (t3 - t2) * s1;
}

// the third stop is taller than a window: while its words go by, the cars go on
const SLOW = 0.3;
export const time = (u, inside) =>
  u < 2 ? u : u === 2 ? 2 + SLOW * inside : u < 3 ? 2 + SLOW + (1 - SLOW) * (u - 2) : u;
