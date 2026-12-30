/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts painted things and lights into the valley: where they are seen from here, how much air is in between, and how the
// wind and a tap move them. What is right before the eye fades out before it could fill the window: `close` metres before it,
// or when a px of the painting takes `big` px of the window.
import { far } from './eye.js';
import { BODY } from './moods.js';
import { clip, sin, hypot } from './paintbox.js';

const far1 = 2000;

export function set(S, L) {
  const o = {}; // one for all of them, so that nothing is thrown away
  const T = {
    e: null, // the eye
    t: 0,
    wind: 1,
    fade: 1, // of the place that is drawn just now: it comes and goes, and never jumps
    gusts: [], // { x, y, z, t, fast }: `fast` in metres a second
    // `m` is how many metres a px of the painting is
    put(q, x, y, z, m, how) {
      const e = T.e,
        d = e.z - z;
      if (d < 0.35 || !q) return;
      const k = e.F / d,
        px = e.px(x, z),
        py = e.py(y, z),
        size = k * m,
        reach = Math.max(q.w, q.h) * size * 1.05;
      if (px + reach < 0 || px - reach > e.W || py + reach < 0 || py - reach > e.H) return;
      Object.assign(o, BARE, how);
      const near = how?.close ?? 2.2,
        big = how?.big ?? 2.6 * Math.max(1, e.H / 900);
      // what comes so near that one would see how it is painted is gone before that
      o.alpha *=
        T.fade * clip((d - 0.5) / near) * clip((far1 - d) / 20) * clip((big * 1.2 - size) / (big * 0.3));
      if (o.alpha <= 0.004) return;
      o.z = d;
      o.far = far(d);
      o.haze ??= T.air(d);
      const sway = how?.sway ?? 0;
      if (sway) {
        let push =
          T.wind *
          (sin(T.t * 0.9 + x * 0.6 + z * 0.35) * 0.6 +
            sin(T.t * 1.73 + x * 1.7 + z) * 0.3 +
            sin(T.t * 3.1 + z * 2.3 + y) * 0.1);
        for (const g of T.gusts) {
          const a = g.t - hypot(x - g.x, y - g.y, (z - g.z) * 0.5) / g.fast;
          if (a > 0 && a < 1.6) push += sin(a * 13) * Math.exp(-a * 3.2) * 3.4;
        }
        if (how.upright) o.lean = (how.lean ?? 0) + sway * push;
        else {
          o.turn += sway * push * 0.5;
          o.bend = (how.bend ?? 0) + sway * push * 1.2;
        }
      }
      S.put(q, px, py, size, o);
    },
    far,
    air: (d) => 1 - Math.exp(-Math.max(0, d - 3) / 95),
    // a light of its own: `r` metres of halo, `throws` metres that it lights around it
    light(x, y, z, r, colour, bright, { warm = false, soft = 0, throws = 0, power = 1, least = 1.6 } = {}) {
      const e = T.e,
        d = e.z - z;
      bright *= T.fade;
      if (d < 0.3 || bright < 0.004) return;
      const k = e.F / d,
        px = e.px(x, z),
        py = e.py(y, z),
        f = far(d);
      if (throws) L.lamp(px, py, throws * k, bright * power, f, warm);
      const size = Math.max(least, r * k);
      if (px + size < 0 || px - size > e.W || py + size < 0 || py - size > e.H) return;
      S.spark(px, py, size, colour, bright * T.hush(px, py) * clip((d - 0.3) / 0.8), { soft, far: f, z: d });
    },
    // all the lights of one place
    swarm(host, strong = 1) {
      for (let i = 0; i < host.n; i++) {
        const on = host.lit[i] * strong;
        if (on < 0.004) continue;
        const p = host.perches[i],
          g = p.group;
        T.light(p.x, p.y, p.z, p.r, p.colour ?? BODY, on * (g ? 0.75 : 1.05), {
          throws: p.throws,
          power: g ? 0.5 : 0.62,
          least: p.least ?? 3,
          warm: p.warm,
        });
      }
    },
    // behind the words of the page a light is only a glimmer
    words: [],
    hush(x, y) {
      let m = 0;
      for (const [a, b, c, d] of T.words)
        m = Math.max(m, clip(1.15 - Math.max(a - x, x - c, b - y, y - d) / 26));
      return 1 - 0.86 * m;
    },
  };
  return T;
}
const BARE = {
  turn: 0,
  bend: 0,
  lean: 0,
  alpha: 1,
  haze: undefined,
  lit: 1,
  tint: undefined,
  flip: false,
  glow: 0,
  tall: 1,
};
