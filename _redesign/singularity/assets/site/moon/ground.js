/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The moon for one moment of the visit: you come down to it, stand on it, and then the hole pulls it apart, plate by plate.
// Lengths are in units where the hole's edge is at 2 and the moon's radius is 1.
import { clamp, mix, smooth } from '../kit/shape.js';
import { about, add, back, by, cross, D, dot, mul, RX, RY, RZ, times, unit } from '../space/vec.js';
import { core, onBall, plates, splinters, stones } from './rocks.js';

const STANDING = 0.088; // how high your eyes are
const BREAKS = 2.12;
const LANDER = { wide: [0.152, 0.182, 0.0165], tall: [-0.055, 0.215, 0.0135] }; // across, ahead, how large
const PUP = { wide: [0.1, 0.158, 0.0125], tall: [0.05, 0.2, 0.0125] };

/* C: where you stand, without your own turning. dip: how much further down you look, for the sake of a long list of talks */
export function groundAt(u, C, tall, t, dip) {
  const landed = smooth(1.34, 1.88, u);
  const up = smooth(2.28, 3, u);
  const coming = u < 2;
  const high = coming
    ? Math.exp(mix(Math.log(8.5), Math.log(STANDING), landed))
    : mix(STANDING, 1.55, up * up);
  const round = (coming ? 64 * (1 - landed) ** 1.4 : 26 * up) * D;
  const down = (tall ? 33 : 26.5) + dip / D;
  const tip = (coming ? mix(17, down, landed) : mix(down, 30, up)) * D;
  const view = [C.R, C.U, mul(C.F, -1)];
  const eye = [
    coming ? Math.sin((1 - landed) * 1.3) * (1 + high) * 0.25 : 0,
    (1 + high) * Math.cos(round),
    (1 + high) * Math.sin(round),
  ];
  const turned = times(view, times(RZ((coming ? (1 - landed) * 24 : up * -6) * D), RX(tip)));
  const middle = mul(by(turned, eye), -1);
  const flat = unit([C.E[0], 0, C.E[2]]);
  return {
    u,
    t,
    tall,
    up,
    view,
    turned,
    middle,
    breaking: u > BREAKS,
    hole: back(turned, C.h),
    side: back(turned, C.side),
    world: (p) => add(middle, by(turned, p)),
    // how a thing ends up in the disc: from P, q of the way to a place r out in the gas, a further round
    sweep(P, a, r, q) {
      const along = unit(cross([0, 1, 0], flat));
      const gas = add(add(mul(C.E, -C.r), flat, r * Math.cos(a * q)), along, -r * Math.sin(a * q));
      return add(mul(P, 1 - q), gas, q);
    },
  };
}

/* how far plate i has gone, and how it has turned */
function adrift(g, i) {
  const plate = plates[i];
  const facing = dot(plate.s, unit([g.hole[0], 0.15, g.hole[2]]));
  const late = 0.07 + 0.11 * (1 - facing) + (plate.s[1] > 0.97 ? 0.05 : 0);
  const k = clamp((g.u - BREAKS - late) / 0.98);
  return {
    k,
    off: add(mul(plate.s, 0.14 * k + 1.3 * k * k), g.hole, 1.6 * k * k),
    turned: about(plate.axis, plate.turn * k * k),
    swept: smooth(0.25, 1.05, k) ** 1.6,
    round: (0.9 + (1.5 * (i % 5)) / 5) * (g.tall ? 0.5 : 1),
    out: (7 + 1.4 * (i % 4)) * (g.tall ? 0.6 : 1),
    red: 1 - 0.85 * smooth(0.72, 1, k),
  };
}

export function layMoon(table, g) {
  if (g.u >= 3.6) return;
  if (!g.breaking) return table.put({ at: g.middle, far: 1.04, turned: g.turned, sides: [], plate: 1 });
  plates.forEach((plate, i) => {
    const m = adrift(g, i);
    if (m.k >= 1) return;
    const pivot = mul(plate.s, 0.8);
    table.put({
      at: g.sweep(g.world(add(pivot, m.off)), m.round, m.out, m.swept),
      far: 0.8,
      turned: times(g.turned, m.turned),
      seed: i,
      sides: plate.sides,
      plate: 1,
      pivot,
      red: m.red,
    });
  });
  const k = clamp((g.u - 2.45) / 1.02);
  if (k < 1)
    table.put({
      at: g.sweep(g.world(mul(g.hole, 1.5 * k * k)), 1.1, 8, smooth(0.2, 1.05, k) ** 1.6),
      far: 0.62,
      turned: times(g.turned, about(unit([0.3, 1, 0.2]), k * 1.2)),
      seed: 3.3,
      sides: core,
      glass: 0.5,
      red: 1 - 0.85 * smooth(0.72, 1, k),
    });
}

export function layRocks(table, g) {
  const { u, t } = g;
  if (u <= 1.45 || u >= 3.7) return;
  for (const s of stones) {
    let p = mul(s.u, 1 + s.size * 0.28 - 0.004);
    let turned = s.turned;
    let at = null;
    if (g.breaking) {
      const m = adrift(g, s.on);
      if (m.k >= 1) continue;
      const pivot = mul(plates[s.on].s, 0.8);
      p = add(add(pivot, m.off), by(m.turned, add(p, pivot, -1)));
      turned = times(m.turned, s.turned);
      at = g.sweep(g.world(p), m.round, m.out, m.swept);
    }
    table.put({
      at: at || g.world(p),
      far: s.size * 1.45,
      turned: times(g.turned, turned),
      seed: s.size * 40,
      sides: s.sides,
    });
  }
  for (const s of splinters) {
    const k = clamp((u - 2.2 - s.late) / 0.9);
    if (k <= 0 || k >= 1) continue;
    let p = add(mul(s.way, 0.93 + k * 1.1 * s.pace), g.hole, 4 * k * k * s.pace);
    p = add(add(p, g.side, 2.2 * k ** 3 * s.pace), [0, 0.06 * Math.sin(t * 0.3 * s.spin + s.pace * 9), 0]);
    table.put({
      at: g.world(p),
      far: s.size * 1.45,
      turned: times(g.turned, about(s.axis, k * 4 * s.spin + t * 0.05 * s.spin)),
      seed: s.pace * 3,
      sides: s.sides,
      glass: 0.8,
      red: 1 - 0.6 * k * k,
    });
  }
}

/* the lander on the ground, on its way up, and later once more, far off and red */
export function landerAt(g) {
  const { u, t, tall } = g;
  if (u > 1.4 && u < 2.75) {
    const go = smooth(2.16, 2.75, u);
    const [x, y, size] = LANDER[tall ? 'tall' : 'wide'];
    const spot = onBall(x, y);
    const over = unit(spot);
    const right = unit(cross(over, [-0.45, 0, 1]));
    const p = add(add(mul(spot, 0.9985), over, go * go * 1.6), [1, 0, 0.5], go ** 3 * 0.9);
    return {
      uLand: [...g.world(p), size],
      uLm: times(g.turned, times([right, over, cross(right, over)], RX(-go * 0.5))).flat(),
      uPath: [x, y],
      uFire: smooth(2.15, 2.22, u) * (1 - smooth(2.6, 2.75, u)),
      uOld: 0,
    };
  }
  const none = { uLand: [0, 0, 0, 0], uLm: g.turned.flat(), uPath: [1, 1], uFire: 0, uOld: 0 };
  if (u <= 3.3 || u >= 3.95) return none;
  const k = (u - 3.3) / 0.62;
  const from = tall ? [0.42, 0.85, 0.4] : [1.05, 1.9, 0.3];
  const at = by(g.view, [from[0] - k * from[1] + Math.sin(t * 0.1) * 0.02, from[2] - k * 0.55, -1.75]);
  return {
    ...none,
    uOld: 1,
    uLand: [...at, tall ? 0.1 : 0.165],
    uLm: times(g.view, times(RZ(0.5 + k * 1.1 + t * 0.03), times(RY(1.1 + t * 0.045 + k), RX(0.35)))).flat(),
  };
}

/* Fetch beside it: where, and how large. hop: 0 to 1, and there is little to pull him down again. He goes home with the lander */
export function pupAt(g, hop) {
  const { u, tall } = g;
  if (u <= 1.5 || u >= 2.2) return [0, 0, 0, 0];
  const [x, y, size] = PUP[tall ? 'tall' : 'wide'];
  const [lx, ly] = LANDER[tall ? 'tall' : 'wide'];
  const in_ = smooth(2.1, 2.17, u);
  const spot = onBall(mix(x, lx, in_), mix(y, ly, in_));
  return [...g.world(mul(spot, 1 + size * 0.52 + hop * 0.02 + in_ * 0.01)), size * (1 - 0.8 * in_)];
}
