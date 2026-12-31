/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sparks and flakes: thrown up, pulled down, and bouncing off whatever steel is under them. Sparks of iron burn on their way,
// and some of them burst into three.
import { FLAKE, SPARK } from './bits.js';
import { hypot, random } from './paintbox.js';

const FALL = 1500, // px a second, each second
  N = 12; // numbers for each: place, speed, age, how long it lives, size, kind, turn, own

export function sparks(most) {
  const list = new Float32Array(most * N),
    roll = random(77);
  let next = 0,
    alive = 0;
  const born = (x, y, z, vx, vy, vz, lives, size, kind = 0) => {
    const i = next * N;
    next = (next + 1) % most;
    list.set([x, y, z, vx, vy, vz, 0, lives, size, kind, roll() * 6, roll()], i);
  };
  return {
    // steel that sparks land on: [left, right, height, back, front]
    ledges: [],
    clear: () => list.fill(0),
    get alive() {
      return alive;
    },
    // a fountain at a place. `to` is where most of it goes, `wild` how much of it doesn't
    burst(
      x,
      y,
      z,
      { n = 20, speed = 420, to = [0, 1, 0.3], wild = 1, size = 1.5, lives = 0.8, flakes = 0, e = 1 },
    ) {
      for (let i = 0; i < n + flakes; i++) {
        const a = roll() * 6.283,
          b = (roll() * 2 - 1) * wild,
          v = speed * e * (0.3 + 0.9 * roll() ** 2),
          r = wild * Math.sqrt(1 - Math.min(1, b * b));
        const flake = i >= n;
        born(x, y, z, (to[0] + Math.cos(a) * r) * v, (to[1] + b * 0.7) * v, (to[2] + Math.sin(a) * r) * v, lives * (0.5 + roll()) * (flake ? 2 : 1), size * e * (flake ? 1.6 + roll() * 2.6 : 0.6 + roll() * 0.8), flake ? 1 : 0); // prettier-ignore
      }
    },
    step(dt, e) {
      alive = 0;
      const drag = Math.exp(-dt * 0.9);
      for (let i = 0; i < list.length; i += N) {
        if (!(list[i + 7] > 0)) continue;
        list[i + 6] += dt;
        if (list[i + 6] > list[i + 7]) {
          list[i + 7] = 0;
          continue;
        }
        alive++;
        const was = list[i + 1];
        list[i + 4] -= FALL * e * dt * (list[i + 9] ? 1 : 0.8);
        for (let k = 0; k < 3; k++) {
          list[i + 3 + k] *= drag;
          list[i + k] += list[i + 3 + k] * dt;
        }
        for (const [a, b, h, back, front] of this.ledges)
          if (
            was >= h &&
            list[i + 1] < h &&
            list[i] > a &&
            list[i] < b &&
            list[i + 2] > back &&
            list[i + 2] < front
          ) {
            list[i + 1] = h + 1;
            list[i + 4] *= -0.42;
            list[i + 3] *= 0.7;
            list[i + 5] *= 0.7;
            if (hypot(list[i + 3], list[i + 4]) < 30 * e) list[i + 4] = 0;
          }
        // a few split
        if (!list[i + 9] && list[i + 11] > 0.86 && list[i + 6] > 0.18) {
          list[i + 11] = 0;
          for (let k = 0; k < 3; k++)
            born(list[i], list[i + 1], list[i + 2], list[i + 3] * 0.5 + (roll() - 0.5) * 260 * e, list[i + 4] * 0.5 + (roll() - 0.3) * 260 * e, list[i + 5] * 0.5, 0.22 + roll() * 0.2, list[i + 8] * 0.7); // prettier-ignore
        }
      }
    },
    draw(bits) {
      for (let i = 0; i < list.length; i += N) {
        if (!(list[i + 7] > 0)) continue;
        const [x, y, z, vx, vy, , age, lives, size, flake, turn, own] = list.subarray(i, i + N),
          left = 1 - age / lives;
        if (flake) {
          const flat = 0.25 + 0.75 * Math.abs(Math.cos(turn + age * (5 + own * 9)));
          bits.put(
            FLAKE,
            x,
            y,
            z,
            size,
            size * flat,
            turn + age * 3,
            0.62 * left + 0.1,
            Math.min(1, left * 4),
            own,
          );
        } else {
          const v = hypot(vx, vy);
          bits.put(SPARK, x, y, z, size * 1.6 + v * 0.016, size, Math.atan2(vy, vx), 0.55 + 0.5 * left, 0.4 + left, own); // prettier-ignore
        }
      }
    },
  };
}
