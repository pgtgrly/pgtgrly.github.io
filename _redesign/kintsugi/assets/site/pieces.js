/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the plate moves: it stands on the bench, slips, hits the floor, and flies apart. Time nearly stops while the pieces are
// in the air. Later they come down again, one after the other, and lie where they belong. In the air they push each other, and
// a finger pushes them.
import { random, ease, clip, mix, sin, cos, hypot, abs, max, min, PI, TAU } from './paintbox.js';
import { axis, times, turned, between } from './eye.js';
import { TILT, BLOW } from './plate.js';

const { exp } = Math;

export const SLIP = 1.05, // seconds: it leaves the bench
  HIT = 1.72, // and reaches the floor
  BENCH = 150; // how high the bench is
const LIES = 24, // the wheel it is mended on
  EYE = [0, 88, 392]; // who it flies at
const RUN = 640, // how fast the cracks run, in steps a second
  Y180 = axis([0, 1, 0], PI);

// the plate as a whole. raise: 0 it lies on the floor, 1 it stands and looks at whoever stands on the side of the bench
export function lying(raise, spin) {
  const q = times(Y180, times(axis([1, 0, 0], (-PI / 2) * (1 - raise)), axis([0, 0, 1], spin)));
  return { at: [0, mix(LIES, 119, raise), mix(60, 40, raise)], q };
}
export const FLAT = -(TILT - PI / 2);

export function pieces(all, data) {
  const dice = random(42),
    n = all.length;
  // over the middle stay the two faces
  const free = ([x, y]) => abs(x) > 34 || y < 0;
  const P = all.map((p) => {
    const [x, y] = p.middle,
      r = hypot(x, y) / 100,
      wild = p.chip ? 1 : clip((r - 0.54) / 0.4);
    const a = dice() * TAU,
      way = p.chip ? [cos(a) * dice(), sin(a) * dice(), dice()] : null;
    return {
      ...p,
      r,
      // how far towards the eye, 0 to 1 of the way
      near: p.chip ? 0.9 * dice() ** 1.6 * (dice() < 0.62 ? clip((r - 0.45) / 0.4) : -1.4) : mix(0.05 * (dice() - 0.5), dice() < 0.4 ? -0.6 * dice() : 0.2 + 0.52 * dice(), clip((r - 0.66) / 0.2)) * (p.chip || free(p.middle) ? 1 : 0.2),
      out: p.chip ? 0.2 + 1.5 * dice() : 0.09 + 0.43 * wild * (0.6 + dice()),
      way,
      axis: unit3(dice() - 0.5, dice() - 0.5, (dice() - 0.5) * 0.7),
      turn: p.chip ? 9 * (dice() - 0.5) : mix(0.13, 1.5, wild) * (dice() < 0.5 ? -1 : 1) * (0.5 + 0.7 * dice()),
      spin: (dice() - 0.5) * (p.chip ? 1.2 : 0.14 + 0.3 * wild),
      phase: dice() * TAU,
      late: dice(),
      free: HIT + p.from / RUN,
      push: [0, 0, 0],
      speed: [0, 0, 0],
      twist: [0, 0, 0],
      twirl: [0, 0, 0],
      goal: [0, 0, 0],
      now: [0, 0, 0],
      q: [0, 0, 0, 1],
    };
  }); // prettier-ignore

  // the plate until it breaks
  function whole(t) {
    const fall = clip((t - SLIP) / (HIT - SLIP)),
      sway = sin(t * 2.1 + 0.4) * 0.2 * (1 - fall);
    const y = mix(BENCH + 100, 100, fall * fall),
      z = mix(-118, 0, ease(fall * 1.15));
    const tip = 0.3 * sin(fall * PI) + 0.02 * sin(t * 3);
    return { at: [2 * sin(t), y, z], q: times(axis([0, 1, 0], sway), axis([1, 0, 0], tip)) };
  }
  const put = (i, q, at, size, more) => {
    const m = all[i].middle,
      o = i * 12;
    data[o] = q[0];
    data[o + 1] = q[1];
    data[o + 2] = q[2];
    data[o + 3] = q[3];
    data[o + 4] = at[0];
    data[o + 5] = at[1];
    data[o + 6] = at[2];
    data[o + 7] = size;
    data[o + 8] = m[0];
    data[o + 9] = m[1];
    data[o + 10] = m[2];
    data[o + 11] = more;
  };

  // The piece that the dog keeps: one from the far rim, large enough to be missed
  const lost = P.reduce(
    (best, p, i) => {
      if (p.chip) return best;
      const h = turned(lying(0, FLAT).q, p.middle),
        k = h[2] - abs(h[0]) * 1.4 - abs(p.wide - 18) * 3;
      return k > best.k ? { k, i } : best;
    },
    { k: -1e9, i: 0 },
  ).i;

  // t: seconds since the start. home: 0 in the air, 1 all are back. gap: how far the great crack stands open
  // held: { at, q, much }, where the dog has it. boats: gives a chip a place on the gold
  function pose({ t, home, gap = 0, raise = 0, spin = 0, held, boats }) {
    const w = whole(Math.min(t, HIT)),
      l = lying(raise, FLAT + (-TILT - FLAT) * spin);
    const aside = turned(l.q, [-sin(TILT), cos(TILT), 0]);
    for (let i = 0; i < n; i++) {
      const p = P[i],
        d = max(0, t - p.free),
        s = 1 - exp(-3 * d) + 0.012 * min(d, 12);
      const k = p.chip
        ? ease((home - p.late * 0.6) / 0.3)
        : ease((home - 0.62 * (0.25 + 0.75 * p.late)) / 0.36);
      const m = p.middle;
      // in the air: outwards, and along the line of sight towards the eye, so that the name stays where it was
      let at = turned(w.q, m).map((v, j) => v + w.at[j]),
        q = w.q;
      if (d > 0) {
        const grow = 1 + p.out * s;
        at = [
          w.at[0] + (at[0] - w.at[0]) * grow,
          w.at[1] + (at[1] - w.at[1]) * grow + 34 * s * max(0, p.r - 0.5),
          at[2],
        ];
        if (p.chip) at = at.map((v, j) => v + p.way[j] * s * [70, 80, 40][j]);
        const f = p.near * s;
        at = at.map((v, j) => v + (EYE[j] - v) * f);
        at[1] = max(at[1] + 1.6 * sin(d * 0.5 + p.phase) * s, 3 + p.reach * 0.35);
        q = times(
          axis(p.axis, p.turn * s + p.spin * (p.chip ? d * 0.5 : 3 * sin(d * 0.12 + p.phase) * s)),
          w.q,
        );
      }
      if (k > 0) {
        const h = turned(l.q, m).map((v, j) => v + l.at[j] + aside[j] * p.side * gap * 0.5);
        const arc = sin(k * PI) * 26 * (1 - k);
        at = [mix(at[0], h[0], k), mix(at[1], h[1], k) + arc, mix(at[2], h[2], k)];
        q = between(q, l.q, k);
      }
      let size = p.chip ? min(1, d * 8) * (1 - ease((k - 0.7) / 0.3)) : 1;
      if (i === lost && held?.much) {
        at = at.map((v, j) => mix(v, held.at[j], held.much));
        q = between(q, held.q, held.much);
      }
      if (p.chip && boats) {
        const b = boats(i, p);
        if (b) [at, q, size] = b;
      }
      p.goal = at;
      p.home = k;
      p.air = clip(s) * (1 - k);
      const here = at.map((v, j) => v + p.push[j] * (1 - k));
      p.now = here;
      const tw = hypot(...p.twist);
      p.q =
        tw > 1e-4
          ? times(
              axis(
                p.twist.map((v) => v / tw),
                tw * (1 - k),
              ),
              q,
            )
          : q;
      p.size = size;
      put(i, p.q, here, size, 0);
    }
  }
  // A star of cracks that goes on from piece to piece, for when the plate is whole again: { id, line, far }
  const plain = P.map((p, id) => ({ id, ring: p.ring })).filter((p) => p.ring);
  function rays(at) {
    const many = 4 + Math.floor(dice() * 3),
      first = dice() * TAU,
      lines = [];
    for (let k = 0; k < many; k++) {
      let a = first + ((k + 0.6 * (dice() - 0.5)) / many) * TAU,
        p = at,
        far = 0,
        run = null;
      for (const long = 16 + 24 * dice(); far < long && hypot(...p) < 97;) {
        const on = plain.find(({ ring }) => within(ring, p));
        if (on && on.id !== run?.id) {
          run?.line.push(p);
          lines.push((run = { id: on.id, line: [], far }));
        }
        run?.line.push(p);
        a += (dice() - 0.5) * 0.9;
        const step = 1.6 + 2 * dice();
        p = [p[0] + cos(a) * step, p[1] + sin(a) * step];
        far += step;
      }
    }
    return lines.filter((l) => l.line.length > 1);
  }
  // what the pieces do to each other
  const big = P.filter((p) => !p.chip);
  function step(dt) {
    for (const p of P) {
      if (!p.air) continue;
      for (let j = 0; j < 3; j++) {
        p.speed[j] += (-1.3 * p.push[j] - 1.1 * p.speed[j]) * dt;
        p.push[j] += p.speed[j] * dt;
        p.twirl[j] += (-0.5 * p.twist[j] - 0.8 * p.twirl[j]) * dt;
        p.twist[j] += p.twirl[j] * dt;
      }
    }
    for (let i = 0; i < big.length; i++) {
      const a = big[i];
      if (a.air < 0.6) continue;
      for (let k = i + 1; k < big.length; k++) {
        const b = big[k];
        if (b.air < 0.6) continue;
        const d = [b.now[0] - a.now[0], b.now[1] - a.now[1], b.now[2] - a.now[2]],
          far = hypot(...d) || 1,
          room = min((a.wide + b.wide) * 0.8, 0.92 * hypot(b.goal[0] - a.goal[0], b.goal[1] - a.goal[1], b.goal[2] - a.goal[2]));
        if (far >= room) continue;
        const f = ((room - far) / far) * 5 * dt,
          ma = a.wide ** 2 / (a.wide ** 2 + b.wide ** 2);
        for (let j = 0; j < 3; j++) {
          a.speed[j] -= d[j] * f * (1 - ma) * 2;
          b.speed[j] += d[j] * f * ma * 2;
          a.twirl[j] += d[(j + 1) % 3] * f * 0.04;
          b.twirl[j] -= d[(j + 2) % 3] * f * 0.04;
        }
      } // prettier-ignore
    }
  }
  // the piece that is met first on a way of sight, and where on it
  function meet(from, way) {
    let best = null;
    P.forEach((p, id) => {
      if (p.chip || !p.size) return;
      const back = [-p.q[0], -p.q[1], -p.q[2], p.q[3]],
        o = turned(
          back,
          from.map((v, j) => v - p.now[j]),
        ),
        w = turned(back, way),
        t = -o[2] / w[2];
      if (!(t > 0) || (best && t > best.t)) return;
      const at = [o[0] + w[0] * t + p.middle[0], o[1] + w[1] * t + p.middle[1]];
      if (within(p.ring, at)) best = { t, id, at };
    });
    return best;
  }
  // a finger: it goes away from the eye, turns, and its neighbours feel it
  function hit(id, way, hard = 1) {
    const a = P[id];
    P.forEach((p, i) => {
      if (!p.air) return;
      const d = p.now.map((v, j) => v - a.now[j]),
        far = hypot(...d),
        k = hard * (i === id ? 1 : 0.8 * exp(-far / 34)) * (p.chip ? 1.4 : 1);
      if (k < 0.02) return;
      for (let j = 0; j < 3; j++) {
        p.speed[j] += (way[j] * 70 + (i === id ? 0 : (d[j] / (far || 1)) * 60)) * k;
        p.twirl[j] += (dice() - 0.5) * 4.4 * k;
      }
    });
  }
  return { all: P, lost, pose, step, whole, meet, hit, rays, blow: BLOW };
}
function unit3(x, y, z) {
  const l = hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}
// is a place inside a ring of places?
export function within(ring, [x, y]) {
  let inside = false;
  ring.forEach((a, i) => {
    const b = ring[(i || ring.length) - 1];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  });
  return inside;
}
// The cracks that a finger makes in a piece: a star of them, each as far as the edge
export function star(ring, at, dice) {
  const many = 3 + Math.floor(dice() * 3),
    first = dice() * TAU,
    lines = [];
  for (let k = 0; k < many; k++) {
    let a = first + ((k + 0.7 * (dice() - 0.5)) / many) * TAU,
      p = at;
    const line = [at];
    for (let i = 0; i < 40; i++) {
      a += (dice() - 0.5) * 0.9;
      const long = 1.6 + 2.6 * dice(),
        q = [p[0] + cos(a) * long, p[1] + sin(a) * long];
      if (!within(ring, q)) break;
      line.push((p = q));
      a += (dice() - 0.5) * 0.3;
    }
    if (line.length > 2) lines.push({ line });
  }
  return lines;
}
