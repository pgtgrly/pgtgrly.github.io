/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, on the outside of the pipe, with his nose at the last of the letters. And once inside, where it is made of glass: he
// is what keeps the two words apart.
import { times, stand } from './clay.js';
import { cross, unit } from './lens.js';
import { abs, clip, ease, max, min, sin } from './paintbox.js';

export function chase(k) {
  const { e, pipe, post, runner } = k,
    runs = k.runs.map(([a, b]) => [pipe.of(a), pipe.of(b)]),
    stride = 74 * e;
  let was = 0,
    pace = 0,
    sit = 0;
  // somewhere on the pipe, on its upper side. Where it runs straight down he hangs on in front
  function stands(d) {
    const { p, t, n } = pipe.at(d),
      level = ease((1 - abs(t[1])) * 1.7);
    const u = unit([n[0] * (1 - level), n[1] * (1 - level) + level, n[2] * (1 - level) + 0.15]),
      side = unit(cross(t, u)),
      up = cross(side, t),
      r = pipe.at(d).wide * (1 + (post.width(d) - 1) * 0.9) - 2 * e;
    return [
      t[0], up[0], side[0], p[0] + up[0] * r,
      t[1], up[1], side[1], p[1] + up[1] * r,
      t[2], up[2], side[2], p[2] + up[2] * r,
    ]; // prettier-ignore
  }
  return {
    step(dt, s) {
      const last = post.out[0] ? (post.out[0] === 2 ? pipe.long : 0) : post.d[0];
      let shown = false,
        moves = false;
      for (const [a, b] of runs) {
        const d = max(a + 30 * e, min(b - 90 * e, last - 74 * e));
        if (last < a + 40 * e || last > b + 420 * e) continue;
        const speed = dt ? (d - was) / dt : 0;
        was = d;
        pace += (clip(abs(speed) / 160) - pace) * min(1, dt * 9);
        sit += ((pace < 0.05 ? 1 : 0) - sit) * min(1, dt * 5);
        moves = pace > 0.02 || (sit > 0.01 && sit < 0.99);
        const big = ease((last - a - 40 * e) / 90 / e);
        const m = stands(d);
        // with nothing to run after he turns round to see who holds things up
        runner({
          on: times(m, stand([0, 0, 0], { big })),
          pace,
          run: d / stride,
          sit: sit * 0.9,
          wag: s.t * 12,
          howl: 0.12 * sit,
          blink: s.t % 3.3 < 0.13 ? 1 : 0,
          big: 1.35,
        });
        shown = true;
      }
      const { split } = k,
        d = (post.d[split] + post.d[split + 1]) / 2,
        here = pipe.at(max(0, d)),
        [a, b] = k.drop.d,
        // out of the brass and back into it
        inside = ease(min(d - a, b - d) / here.wide / 1.4);
      if (!shown && inside > 0 && !post.out[split] && !post.out[split + 1]) {
        runner({
          // he is longer than the pipe is wide, so he looks at us
          on: stand([here.p[0], here.p[1], here.p[2] + here.wide * 0.1], {
            turn: [0.2 * sin(s.t * 1.1), -1.1 + 0.2 * sin(s.t * 0.9), 0.3 * sin(s.t * 1.4)],
          }),
          pace: 0.8,
          run: s.t * 1.6,
          flap: 1.5 + 0.5 * sin(s.t * 11),
          howl: 0.2,
          wag: s.t * 13,
          big: (here.wide / 58 / e) * 1.2 * inside,
        });
        shown = moves = true;
      }
      if (!shown) runner({ hide: true });
      return moves;
    },
  };
}
