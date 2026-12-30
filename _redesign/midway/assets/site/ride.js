/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the chair ride moves. A motor turns it, and the turn throws out everything that hangs on it: all chains stand at the one
// angle that the speed gives them. A brake lets them fall in. Ten letters and the chairs hang in two rows, short chains and long.
import { axis, times } from './eye.js';
import { PIVOT } from './rides.js';
import { sin, cos, max, min, TAU, ease, clip } from './paintbox.js';

const { exp } = Math;

export const CRUISE = 0.34, // how fast it goes round, in radians a second
  LEAN = 0.72, // the angle of the chains at that speed
  OPENING = 3.4; // seconds until it has got there
const SHORT = 4.7,
  LONG = 8.1,
  STEP = 1 / 120;

// where everything hangs. a: how far round, from the front, to the right. long: how far under the hook its middle is
export function hangers(rows) {
  const all = [],
    [first, second = ''] = rows;
  const row = (word, long, size, turn, from) =>
    [...word].forEach((_, i) =>
      all.push({ a: (i - (word.length - 1) / 2) * turn, long, size, letter: from + i }),
    );
  // ten letters of a usual name; longer ones get closer together, and smaller
  const pitch = (n, most) => min(most, 1.62 / max(1, n - 1));
  row(first, SHORT, 1.42 * min(1, 6.4 / first.length), pitch(first.length, 0.262), 0);
  row(second, LONG, 1.62 * min(1, 7 / max(1, second.length)), pitch(second.length, 0.232), first.length);
  const half1 = ((first.length - 1) / 2) * pitch(first.length, 0.262) + 0.42,
    half2 = ((second.length - 1) / 2) * pitch(second.length, 0.232) + 0.36;
  for (const [half, long, many] of [[half1, 5.3, 9], [half2, 8.9, 12]])
    for (let i = 0; i < many; i++) all.push({ a: half + ((TAU - 2 * half) * i) / (many - 1), long, size: 1, chair: all.length }); // prettier-ignore
  // the empty one: the first of the outer row, behind the last letter
  all.find((h) => h.chair && h.long > 8).empty = true;
  return all;
}

export function ride(all) {
  const r = {
    all,
    t: 0,
    turn: 0, // how far round it is
    speed: 0,
    drive: 0, // what the motor gives, 0 to 1
    stopped: 0, // seconds that the brake still holds
    shut: 0, // how far the evening is over: 0 open, 1 all chains hang down
    extra: 0, // more speed, for the ride in the chair and the last picture
    each: all.map(() => ({ out: 0, way: 0, side: 0, sway: 0 })),
    start(open = 9, extra = 0) {
      Object.assign(r, { t: 0, turn: 0, speed: 0, drive: 0, stopped: 0, shut: 0, extra });
      for (const e of r.each) Object.assign(e, { out: 0, way: 0, side: 0, sway: 0 });
      r.step(open);
    },
    step(dt) {
      for (let left = dt; left > 1e-6; left -= STEP) once(min(STEP, left));
    },
    brake() {
      if (r.stopped > 0.2) return false;
      r.stopped = 1.05;
      return true;
    },
    // the place and the turn of the thing number i, in the world
    pose(i, twist = 0) {
      const h = all[i],
        e = r.each[i],
        a = h.a - r.turn;
      const q = times(times(axis([0, 1, 0], a), times(axis([1, 0, 0], -e.out), axis([0, 0, 1], e.side))), axis([0, 1, 0], twist)); // prettier-ignore
      return { q, at: [PIVOT[0] * sin(a), PIVOT[1], PIVOT[0] * cos(a)] };
    },
  };
  function once(dt) {
    r.t += dt;
    r.stopped = max(0, r.stopped - dt);
    const t = r.t,
      // it starts with a jerk, goes much too fast, and settles
      wild = ease((t - 0.3) / 0.75) * (1 - ease((t - 1.15) / 1.9)),
      on = r.stopped ? 0 : ease((t - 0.3) / 0.8) * (1 - r.shut);
    const aim = on * (CRUISE * (1 + r.extra * 0.9) + 1.75 * wild);
    const before = r.speed;
    r.speed += (aim - r.speed) * (1 - exp(-dt * (r.stopped ? 7 : r.t < OPENING ? 14 : 2.6)));
    r.drive += (on - r.drive) * (1 - exp(-dt * (r.stopped ? 9 : 4)));
    r.turn += r.speed * dt;
    // the one angle: the tangent grows with the speed squared
    const push = r.drive * (0.877 + 0.75 * wild + 0.7 * r.extra),
      jerk = (r.speed - before) / dt;
    for (let i = 0; i < all.length; i++) {
      const h = all[i],
        e = r.each[i],
        shut = h.shut ?? 0,
        want = Math.atan(push * (1 - shut)),
        k = (h.long < 6 ? 15 : 11) + (h.a % 0.5);
      e.way += ((want - e.out) * k - e.way * (r.stopped || shut ? 1.5 : 3.6)) * dt;
      e.out += e.way * dt;
      // closed they hang against each other, and don't go through the pole
      if (e.out < -0.02) {
        e.out = -0.02;
        e.way = Math.abs(e.way) * 0.35;
      }
      e.sway += ((0.5 * Math.tanh(jerk * 0.18) - e.side) * (k * 0.8) - e.sway * 2.2) * dt;
      e.side += e.sway * dt;
    }
  }
  return r;
}
