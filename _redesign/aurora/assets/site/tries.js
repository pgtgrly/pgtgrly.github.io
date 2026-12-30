/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What becomes of the sparks from a wire tail before they catch: he pulls up a small piece of curtain, orange, and it goes out
// again. Each time it stands a little higher. The rays trail along behind it.
import { RAY, SPARK } from './sprites.js';
import { ease } from './paintbox.js';

const HIGH = [1.6, 2.8, 4.4, 6.5, 13], // units, one for each try, and for the one that catches
  LASTS = 0.95, // seconds for one ray
  GAP = 0.075, // from one ray to the next
  MOST = 70;

export function tries({ cut }) {
  const list = cut.list(MOST + 1),
    rays = Array.from({ length: MOST }, () => ({
      at: [0, 0, 0],
      age: 9,
      high: 1,
      wide: 0.1,
      bright: 1,
      teal: false,
    }));
  let next = 0,
    left = 0, // seconds that this try goes on for
    strong = 0,
    last = [0, 0, 0],
    before = 0; // where the tail was, to pull the rays along behind it
  const much = (age) => ease(age / 0.1) * ease((LASTS - age) / 0.7);
  function rise(at, age = 0) {
    const n = next++,
      odd = Math.abs(Math.sin(n * 2.4)),
      other = Math.abs(Math.sin(n * 5.1 + 1));
    Object.assign(rays[n % MOST], {
      at: [...at],
      age,
      high: HIGH[strong] * (0.4 + 0.6 * odd),
      wide: 0.035 + (0.05 + 0.02 * strong) * other,
      bright: 0.35 + 0.65 * other * odd,
      teal: n % 9 > 5,
    });
    last = [...at];
  }
  const me = {
    go(i) {
      strong = i;
      left = i > 3 ? 1.05 : 0.5 + 0.18 * i;
    },
    // for a picture that is held still: what he would have behind him
    held(at, i) {
      strong = i;
      for (let k = 24; k >= 0; k--) rise([at[0] - k * GAP, at[1], at[2]], 0.12 + k * 0.026);
    },
    step(dt, at) {
      const pulled = Math.abs(at[0] - before) < 3 ? 0.86 * (at[0] - before) : 0;
      before = at[0];
      last[0] += pulled;
      for (const ray of rays) {
        ray.age += dt;
        ray.at[0] += pulled;
      }
      if (left <= 0) return;
      left -= dt;
      const way = Math.hypot(at[0] - last[0], at[2] - last[2]),
        from = way > 4 ? at : last,
        n = Math.min(12, Math.max(1, Math.round(way / GAP)));
      for (let k = 1; k <= n; k++) rise([0, 1, 2].map((c) => from[c] + ((at[c] - from[c]) * k) / n));
    },
    // how brightly they burn just now, 0 to about 2
    get light() {
      return ease(left / 0.3) * (0.5 + 0.45 * Math.min(3, strong));
    },
    draw(eye, t) {
      if (rays.every(({ age }) => age > LASTS)) return;
      list.clear();
      for (const { at, age, high, wide, bright, teal } of rays) {
        if (age > LASTS) continue;
        const h = high * ease(age / 0.16);
        list.flat([at[0], at[1] + h * 0.5 - 0.08, at[2]], [wide, 0, 0], [0, h * 0.6, 0], {
          shape: RAY,
          hue: teal ? [0.08, 0.85, 0.8] : [1, 0.42, 0.07],
          alpha: 1.15 * bright * much(age) * (0.75 + 0.25 * Math.sin(t * 40 + at[0] * 9)),
          add: 1,
        });
      }
      if (left > 0)
        list.face(last, 0.35 + 0.2 * strong, { shape: SPARK, hue: [1, 0.5, 0.12], alpha: ease(left / 0.2), add: 1 }); // prettier-ignore
      list.draw(eye);
    },
  };
  return me;
}
