/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drops that were thrown up, mist over white water, and at night the small lights that dance over it.
import { DROP } from './leaves.js';
import { random, sin, cos, TAU, min, max } from './paintbox.js';

export function sprays(crowd, most) {
  const f = () => new Float32Array(most);
  const [x, y, z, vx, vy, vz, size, life, left, thick] = Array.from({ length: 10 }, f),
    dice = random(3);
  let next = 0;
  const put = (a, b, c, u, v, w, s, l, t) => {
    const i = next++ % most;
    [x[i], y[i], z[i], vx[i], vy[i], vz[i], size[i], life[i], left[i], thick[i]] = [
      a,
      b,
      c,
      u,
      v,
      w,
      s,
      l,
      l,
      t,
    ];
  };
  return {
    clear: () => left.fill(0),
    // n drops from there, as hard as `power`
    splash(X, Z, power, n, Y = 0.05) {
      for (let i = 0; i < n; i++) {
        const a = dice() * TAU,
          r = (0.3 + dice()) * power;
        put(X + cos(a) * 0.1, Y, Z + sin(a) * 0.1, cos(a) * r * 0.8, (1.2 + 1.8 * dice()) * power, sin(a) * r * 0.8, 0.018 + 0.035 * dice(), 0.5 + 0.7 * dice(), 0.95); // prettier-ignore
      }
    },
    // a breath of mist
    mist(X, Z, r, up = 0.5, much = 0.1) {
      put(X + (dice() - 0.5) * r, 0.1, Z + (dice() - 0.5) * r, (dice() - 0.5) * 0.4, up * (0.5 + dice()), -0.6 * dice(), 0.5 + 0.8 * dice(), 1.6 + 1.6 * dice(), much); // prettier-ignore
    },
    step(dt) {
      for (let i = 0; i < most; i++) {
        if (left[i] <= 0) continue;
        left[i] -= dt;
        const drop = thick[i] > 0.4;
        if (drop) vy[i] -= 7.5 * dt;
        x[i] += vx[i] * dt;
        y[i] = max(0, y[i] + vy[i] * dt);
        z[i] += vz[i] * dt;
        if (drop && y[i] <= 0) left[i] = 0;
      }
    },
    put() {
      crowd.start();
      for (let i = 0; i < most; i++) {
        if (left[i] <= 0) continue;
        const t = left[i] / life[i],
          drop = thick[i] > 0.4;
        crowd.put(DROP, x[i], y[i], z[i], size[i] * (drop ? 1 : 1.6 - 0.6 * t), [0, 0, 0], thick[i] * min(1, t * 3) * (drop ? 1 : min(1, (1 - t) * 4)), 0, drop ? 0.1 : 0.9); // prettier-ignore
      }
      crowd.send();
    },
  };
}
void sin;
