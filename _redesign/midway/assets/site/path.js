/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the eye. Three things can carry it: the turn of the chair ride (so that the name stays in front while the fair
// goes round behind it), the empty chair, and the scroll alone, over the fair. A pose is told round the pole of the ride:
// how far round, how far out, how high; then to the right from north, up, tipped over, and how much is seen up and down.
import { turned } from './eye.js';
import { clip, ease, mix, sin, cos, hypot, atan2, PI, TAU } from './paintbox.js';

const RAD = PI / 180;
// while it turns with the ride. [u, round, out, high, right, up, how much is seen]
const RIDING = [
  [0, 0, 18.2, 6.3, 0, -13.5, 0.92],
  [0.14, -5, 13.4, 5.4, 6, -6, 0.92],
  [0.3, 24, 10, 5.2, -14, 0, 0.9],
  [0.42, 40, 8.4, 4.8, -60, 0, 0.9],
];
const ENDING = [
  [3.4, 0, 19, 24, 0, -64, 0.88],
  [4, 0, 14.5, 24.5, 0, -74, 0.84],
];
// on its own: [u, x, y, z, right, up, how much is seen]
const FREE = [
  [0.5, 2, 8.4, -10, 6, -20, 0.86],
  [0.7, -5.5, 5.4, -15.6, -24, -5, 0.86],
  [0.84, -13.4, 3.5, -21, 2, -6, 0.84],
  [0.94, -11.6, 2.5, -25, 14, -2, 0.82],
  [1, -8.8, 2.35, -28, -4, -19, 0.8],
  [1.2, -5.8, 2.9, -28.6, 52, 7, 0.82],
  [1.5, 2.6, 2.6, -27.4, 84, 12, 0.84],
  [1.78, 10.6, 2.7, -31.4, 36, 4, 0.82],
  [2, 15.7, 2.6, -35.6, 3, -26, 0.8],
  [2.22, 18.4, 6.6, -33.8, 38, -8, 0.82],
  [2.5, 25.4, 11.2, -31, 74, -24, 0.86],
  [2.78, 30.6, 5.8, -23.6, 88, -10, 0.84],
  [3, 30.8, 2.8, -18.2, 81, -18, 0.8],
  [3.2, 32.4, 8.2, -14, 136, 8, 0.84],
  [3.42, 22.8, 17.4, 0.8, 118, -7, 0.84],
  [3.51, 24.4, 23, 0, 184, -24, 0.86],
  [3.6, 25, 28.4, -1, 250, -34, 0.86],
  [3.8, 12, 31, 5, 268, -60, 0.84],
  [4, 4, 32, 12, 270, -75, 0.82],
];
// smooth through all points: the speed at a point comes from its neighbours, and at a stop it is zero
function along(table, u, n) {
  let i = 0;
  while (i < table.length - 2 && u > table[i + 1][0]) i++;
  const a = table[i],
    b = table[i + 1],
    long = b[0] - a[0],
    k = clip((u - a[0]) / long);
  const slope = (m) => {
    const c = table[m],
      l = table[m - 1],
      r = table[m + 1];
    return Number.isInteger(c[0]) || !l || !r ? 0 : (r[n] - l[n]) / (r[0] - l[0]);
  };
  const s = slope(i) * long,
    t = slope(i + 1) * long,
    k2 = k * k,
    k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * a[n] + (k3 - 2 * k2 + k) * s + (3 * k2 - 2 * k3) * b[n] + (k3 - k2) * t;
}
export const during = (u, a, b) => ease((u - a) / (b - a));
// in a wide window the words hang on one side: look past them, so that nothing behind them is missed
const side = (u) => 9 * at1(u, 1) - 9 * at1(u, 2) + 4 * at1(u, 3);
const at1 = (u, stop) => ease(1 - Math.abs(u - stop) / 0.3);
const near = (a, to) => a - TAU * Math.round((a - to) / TAU);

// where the visitor's head is in the chair, and what it looks at
const HEAD = [0, 1.02, -0.42],
  AHEAD = [-0.06, -0.34, 1];
export function seated(pose, long) {
  const p = turned(pose.q, [HEAD[0], HEAD[1] - long, HEAD[2]]).map((v, i) => v + pose.at[i]),
    d = turned(pose.q, AHEAD),
    up = turned(pose.q, [0, 1, 0]),
    l = hypot(...d),
    turn = atan2(d[0], -d[2]),
    right = [cos(turn), 0, sin(turn)];
  return {
    round: atan2(p[0], p[2]),
    out: hypot(p[0], p[2]),
    y: p[1],
    turn,
    lift: Math.asin(d[1] / l),
    roll: -0.62 * Math.asin(up[0] * right[0] + up[2] * right[2]),
    high: 0.92,
  };
}
const blend = (a, b, k) => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const o = {};
  for (const n in a) o[n] = mix(a[n], b[n], k);
  return o;
};

let laps = 0; // how many times the ride went round before the eye left it
// turn: of the ride. chair: seated(). start: 0 to 1, how far the opening is
export function way(u, aspect, { turn, chair, start = 1 }) {
  const wide = clip((aspect - 0.6) / 0.9);
  const ridden = (table) => {
    const [round, out, y, right, up, high] = [1, 2, 3, 4, 5, 6].map((n) => along(table, u, n));
    // a wide window has room for all of it: the words stand at the side there
    const lower = wide * (table === ENDING ? 17 : 4);
    return { round: round * RAD - turn, out, y, turn: right * RAD + turn, lift: (up + lower) * RAD, roll: 0, high }; // prettier-ignore
  };
  let on = ridden(u < 2 ? RIDING : ENDING);
  if (u < 0.3 && start < 1) {
    // at first it stands on the ground beside the fence, and looks up
    const k = ease(start);
    on = { ...on, round: on.round, out: mix(9.7, on.out, k), y: mix(1.7, on.y, k), lift: mix(23 * RAD, on.lift, k) }; // prettier-ignore
  }
  const seat = during(u, 0.24, 0.42);
  if (u < 2 && seat > 0) {
    const c = { ...chair, round: near(chair.round, on.round), turn: near(chair.turn, on.turn) };
    on = blend(on, c, seat);
  }
  const x = along(FREE, u, 1),
    z = along(FREE, u, 3),
    up = along(FREE, u, 5),
    level = wide * 0.55 * during(u, 0.84, 1) * (1 - during(u, 3, 3.2));
  const free = {
    round: atan2(x, z),
    out: hypot(x, z),
    y: along(FREE, u, 2),
    turn: (along(FREE, u, 4) + wide * side(u)) * RAD,
    lift: up * (1 - (up < 0 ? level : wide * 0.7)) * RAD,
    roll: 0,
    high: along(FREE, u, 6),
  };
  const k = u < 2 ? during(u, 0.56, 0.76) : 1 - during(u, 3.5, 3.86);
  if (k <= 0 || k >= 1) laps = Math.round((on.round - free.round) / TAU);
  const lap = free.round + laps * TAU,
    gone = lap - on.round;
  const o = blend(on, { ...free, round: lap, turn: near(free.turn, on.turn - gone) }, k);
  // a wide window sees less up and down
  o.high *= mix(1, 0.61 + 0.15 * (1 - during(u, 0.24, 0.5)), wide);
  return { ...o, at: [o.out * sin(o.round), o.y, o.out * cos(o.round)], near: 0.12, wide };
}
