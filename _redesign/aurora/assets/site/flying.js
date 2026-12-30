/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What flies: snow that paws throw up, sparks that a tail strikes out of it, drops, and flakes. Sparks don't fall. They climb
// straight up along the lines of the magnetic field, each a little faster than the one before.
import { DOT, DROP, PUFF, SPARK } from './sprites.js';
import { random } from './paintbox.js';

const SNOW = 1,
  FIRE = 2,
  WET = 3,
  EMBER = 4,
  AIR = 5;
const N = 12; // numbers for each: place 3, speed 3, age, life, size, kind, hue, spin

export function flying(cut, most) {
  const list = cut.list(most),
    p = new Float32Array(most * N),
    dice = random(311);
  let next = 0,
    alive = 0;
  function one(at, v, life, size, kind, hue = 0) {
    p.set([at[0], at[1], at[2], v[0], v[1], v[2], 0, life, size, kind, hue, dice() * 6], next * N);
    next = (next + 1) % most;
  }
  const near = (r) => (dice() - 0.5) * 2 * r;
  return {
    // a paw comes down or pushes off: `way` is where the snow goes, `power` how hard
    snow(at, way, power, n = 6) {
      for (let i = 0; i < n; i++) {
        const k = 0.35 + 0.65 * dice();
        one(
          [at[0] + near(0.05), at[1] + 0.02, at[2] + near(0.05)],
          [way[0] * k * power + near(0.5), (0.7 + 1.5 * dice()) * power, way[2] * k * power + near(0.55)],
          0.45 + 0.5 * dice(),
          0.05 + 0.09 * dice(),
          SNOW,
        );
      }
    },
    // the tail hits the snow. `hue` 0 is his fire, 1 the dog's
    fire(at, power, n = 8, hue = 0) {
      for (let i = 0; i < n; i++)
        one(
          [at[0] + near(0.12), at[1] + 0.03, at[2] + near(0.1)],
          [near(0.8), (1.6 + 5 * dice()) * power, near(0.5)],
          0.7 + 1.1 * dice(),
          0.028 + 0.04 * dice() ** 2,
          FIRE,
          hue,
        );
    },
    // a spark that comes to nothing: up, and down again
    ember(at, power, n = 3) {
      for (let i = 0; i < n; i++)
        one(
          [at[0], at[1] + 0.05, at[2]],
          [near(1.1) * power, (1.6 + dice()) * power, near(0.5)],
          0.7 + 0.5 * dice(),
          0.045,
          EMBER,
          1,
        );
    },
    drops(at, r, up, n = 30) {
      for (let i = 0; i < n; i++) {
        const a = dice() * 6.283,
          k = 0.4 + 0.6 * dice();
        one(
          [at[0] + Math.cos(a) * r * k, at[1] + dice() * 0.4, at[2] + Math.sin(a) * r * k],
          [Math.cos(a) * r * 0.8 * k + near(0.6), up * (0.4 + 0.75 * dice()), Math.sin(a) * r * 0.6 * k],
          1.3 + 1.3 * dice(),
          0.07 + 0.2 * dice() ** 3,
          WET,
        );
        // and spray, which hangs in the air for longer
        if (i % 5 === 0)
          one(
            [at[0] + Math.cos(a) * r * k, at[1] + dice() * r * 0.4, at[2] + Math.sin(a) * r * k],
            [Math.cos(a) * r * 0.4, up * (0.2 + 0.4 * dice()), Math.sin(a) * r * 0.3],
            1.2 + 1.2 * dice(),
            0.16 * r * (0.5 + dice()),
            SNOW,
          );
      }
    },
    // under water: they wobble and hurry up to the light
    bubbles(at, r, n = 8) {
      for (let i = 0; i < n; i++)
        one(
          [at[0] + near(r), at[1] + near(r), at[2] + near(r)],
          [near(0.4), 1.2 + 2.2 * dice(), near(0.4)],
          2 + 2 * dice(),
          0.05 + 0.16 * dice() ** 3,
          AIR,
        );
    },
    clear() {
      p.fill(0);
      alive = 0;
    },
    step(dt, floor) {
      alive = 0;
      for (let i = 0; i < most; i++) {
        const o = i * N;
        if (p[o + 6] >= p[o + 7]) continue;
        alive++;
        p[o + 6] += dt;
        const kind = p[o + 9];
        if (kind === AIR) {
          p[o + 3] += Math.sin(p[o + 6] * 7 + p[o + 11] * 5) * 2.4 * dt;
          if (p[o + 1] > -0.1) p[o + 6] = p[o + 7];
        } else if (kind === FIRE) {
          p[o + 4] += 9 * dt;
          p[o + 3] *= 1 - 2.2 * dt;
          p[o + 5] *= 1 - 2.2 * dt;
        } else {
          p[o + 4] -= (kind === SNOW ? 5.2 : 9.5) * dt;
          const drag = kind === SNOW ? 2.6 : 0.2;
          for (let k = 3; k < 6; k++) p[o + k] *= 1 - drag * dt;
        }
        for (let k = 0; k < 3; k++) p[o + k] += p[o + 3 + k] * dt;
        if (kind !== FIRE && kind !== WET && kind !== AIR) {
          const y = floor(p[o], p[o + 2]) + 0.02;
          if (p[o + 1] < y) {
            p[o + 1] = y;
            p[o + 4] = kind === EMBER ? Math.abs(p[o + 4]) * 0.4 : 0;
            p[o + 3] *= 0.7;
            p[o + 5] *= 0.7;
          }
        }
      }
    },
    draw(eye, { fire, dog, white, fade = 0 }) {
      if (!alive) return;
      list.clear();
      for (let i = 0; i < most; i++) {
        const o = i * N,
          t = p[o + 6] / p[o + 7];
        if (!(t < 1)) continue;
        const at = [p[o], p[o + 1], p[o + 2]],
          kind = p[o + 9],
          size = p[o + 8];
        if (kind === SNOW || kind === WET)
          list.face(at, size * (1 + (kind === SNOW ? 2.4 : 0.7) * t), {
            shape: kind === SNOW ? PUFF : DOT,
            hue: white,
            // a splash opens up, it isn't there at once
            alpha:
              (1 - t) ** 1.4 *
              (kind === SNOW ? 0.8 : 0.6) *
              (size > 0.15 || kind === WET ? Math.min(1, 0.2 + p[o + 6] * 7) : 1),
            add: 0.25,
            turn: p[o + 11] + t,
          });
        else if (kind === AIR)
          list.face(at, size, { shape: DROP, hue: white, alpha: Math.min(1, t * 6) * 0.8, add: 0.5 });
        else
          list.face(at, size * (kind === FIRE ? 2.6 : 2.2), {
            shape: SPARK,
            hue: p[o + 10] ? dog : t < 0.25 ? [1, 0.55, 0.85] : fire,
            alpha: Math.min(1, (1 - t) * 2.2),
            add: 1,
            tall: 1 + Math.min(2.4, Math.abs(p[o + 4]) * 0.16),
          });
      }
      list.draw(eye, { fade });
    },
    get alive() {
      return alive;
    },
  };
}
