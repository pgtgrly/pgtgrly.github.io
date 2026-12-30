/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Steam, dust and sparks, each a small life of its own: it is blown out, grows, slows down, rises and is gone.
import { luck } from './sums.js';

export function smoke(most) {
  let list = [],
    n = 0;
  return {
    get size() {
      return list.length;
    },
    // speed in metres a second; how big at first, how much it grows each second, how long it lives
    blow(
      p,
      v,
      {
        size = 0.3,
        grow = 0.6,
        life = 2,
        colour = [0.95, 0.95, 1],
        thick = 0.5,
        rise = 0.5,
        slow = 1.6,
        glow = 0,
        spark = 0,
        fall = 0,
      } = {},
    ) {
      if (list.length >= most) list.shift();
      n++;
      list.push({ p: [...p], v: [...v], size, grow, life, colour, thick, rise, slow, glow, spark, fall, t: 0, seed: luck(n), turn: luck(n + 3) * 6.3, spin: (luck(n + 5) - 0.5) * 0.9 }); // prettier-ignore
    },
    tick(dt) {
      for (const q of list) {
        q.t += dt;
        const k = Math.exp(-q.slow * dt);
        for (let i = 0; i < 3; i++) {
          q.v[i] *= k;
          q.p[i] += q.v[i] * dt;
        }
        q.p[1] += q.rise * dt;
        q.v[1] -= q.fall * dt;
        q.size += q.grow * dt * Math.exp(-q.t * 0.7);
        q.turn += q.spin * dt;
      }
      list = list.filter((q) => q.t < q.life);
    },
    put(P) {
      for (const q of list) {
        const a = q.t / q.life,
          k = Math.min(1, q.t * 7) * (1 - a) ** 1.2;
        P.put(q.p, q.size, q.colour, q.thick * k, q.turn, q.seed, q.glow, q.spark);
      }
    },
    clear() {
      list = [];
    },
  };
}
