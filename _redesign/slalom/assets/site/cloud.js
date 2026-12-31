/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The avalanche. Its front is a wall of rolling powder: every puff is born at the foot, pushes forward, climbs the front, grows,
// topples over the top and is gone, and there are always new ones under it. Towers shoot up out of it and fall over. It is
// drawn into a small picture of its own (glsl.js puts it behind whatever stands in front of it).
import { KNOBS } from './puffs.js';
import { sin, cos, min, mix, ease, clip, random, abs, PI, TAU } from './paintbox.js';

const HIGH = 47; // metres
const NUMBERS = 8; // x, how far up the front, its own number, size, turn, picture, spin, sideways

export function cloud({ many, wide }) {
  const roll = random(29),
    p = new Float32Array(many * NUMBERS),
    order = Array.from({ length: many }, (_, i) => i),
    depth = new Float32Array(many),
    shots = Array.from({ length: 7 }, (_, i) => ({ x: (roll() - 0.5) * 2 * wide, t: i * 0.9, long: 4 + roll() * 3, big: 0.5 + roll() * 0.7 })); // prettier-ignore
  let time = 0;
  const born = (i, up) => {
    const k = i * NUMBERS;
    p[k] = (roll() * 2 - 1) * wide;
    p[k + 1] = up;
    p[k + 2] = roll();
    p[k + 3] = 0.72 + roll() * 0.62;
    p[k + 4] = roll() * TAU;
    p[k + 5] = Math.floor(roll() * KNOBS);
    p[k + 6] = (roll() - 0.5) * 0.9;
    p[k + 7] = (roll() - 0.5) * 2;
  };
  for (let i = 0; i < many; i++) born(i, roll());
  // how far a place of the front is ahead of the rest, and how high the cloud stands there
  function lobe(x) {
    let ahead = 3.2 * sin(x * 0.11 + time * 0.21) + 2 * sin(x * 0.27 - time * 0.34),
      high = 1 + 0.13 * sin(x * 0.083 + time * 0.13 + 2) + 0.09 * sin(x * 0.21 - time * 0.19);
    for (const s of shots) {
      const d = (x - s.x) / 9;
      if (abs(d) > 2.5) continue;
      const a = s.t / s.long,
        k = Math.exp(-d * d) * sin(clip(a) * PI) * s.big;
      ahead += k * 9;
      high += k * 0.32;
    }
    return [ahead, high];
  }
  return {
    high: HIGH,
    lobe,
    // `fast`: how wild it is
    step(dt, fast = 1) {
      time += dt * fast;
      for (const s of shots) {
        s.t += dt * fast;
        if (s.t > s.long) Object.assign(s, { t: 0, x: (roll() - 0.5) * 2 * wide, long: 3.4 + roll() * 3.4, big: 0.5 + roll() * 0.8 }); // prettier-ignore
      }
      for (let i = 0; i < many; i++) {
        const k = i * NUMBERS;
        // quick at the foot, slower and slower towards the top
        p[k + 1] += dt * fast * (0.05 + 0.11 * (1 - p[k + 1]) + 0.04 * p[k + 2]);
        p[k + 4] += dt * fast * p[k + 6];
        p[k] += dt * fast * p[k + 7] * 0.5;
        if (p[k + 1] > 1) born(i, 0);
      }
    },
    // puts all of it on the list: `z` where the foot of the front is, `sees(x, y, z, size)` whether that is in the picture
    put(puffs, z, sees, { sun = 1, much = 1, low = 0, grow = 1, spread = 1 } = {}) {
      // from far away the same puffs have to do for a much longer wall
      const more = spread ** 0.62;
      for (let i = 0; i < many; i++) {
        const k = i * NUMBERS;
        depth[i] = -p[k + 1] * 30 + lobe(p[k])[0] - (i % 7 === 0 ? 14 : 0);
      }
      order.sort((a, b) => depth[a] - depth[b]);
      const from = puffs.used;
      for (const i of order) {
        const k = i * NUMBERS,
          x = p[k] * spread,
          up = p[k + 1],
          back = i % 7 === 0, // some stand further back and higher, so that there is always more of it
          [ahead, tall] = lobe(x),
          a = up * PI * 0.56,
          high = HIGH * tall * grow * (back ? 1.22 : 1),
          y = low + high * (sin(a) ** 1.15) * (up < 0.9 ? 1 : 1 - (up - 0.9) * 0.6) + 1.2,
          // a bulging front: the foot is a little behind the nose
          at = z + ahead + (back ? -16 : 0) + 6 * sin(min(1, up * 3.4) * PI * 0.5) - 6 - 30 * (1 - cos(a)) ** 1.25,
          size = mix(2.5, 9.5, ease(up * 1.05) ** 0.8) * p[k + 3] * (0.35 + 0.65 * grow) * (back ? 1.3 : 1) * more,
          solid = ease(up / 0.07) * (1 - ease((up - 0.93) / 0.07)) * much;
        if (solid < 0.01 || !sees(x, y, at, size)) continue;
        // the sun is behind it: the top is on fire, the front lies in its own shade
        const day = sun * mix(0.1, 1, ease((up * tall - 0.34) / 0.6)) * (0.75 + 0.5 * p[k + 2]),
          w = mix(0.8, 1.1, ease(up * 1.3)) * (0.92 + 0.16 * p[k + 2]);
        puffs.put(x, y, at, size, p[k + 5], { turn: p[k + 4], solid, sun: day, ink: [w * 0.97, w, w * 1.02] });
      }
      return [from, puffs.used - from];
    },
    // puffs that leave the front, for whoever wants to know where
    get shots() {
      return shots;
    },
    get time() {
      return time;
    },
  };
}
