/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room with the horns: one for each talk, and each letter that passes gives a toot.
import { aim, times, stand } from './clay.js';
import { BRASS, COPPER, bell, collar, on } from './fittings.js';
import { curve } from './front.js';
import { ease, max, min, mix, sin, PI } from './paintbox.js';

const LIFE = 1.1; // seconds of a ring of air

export function horns(k) {
  const { c, e, W, H, bone, set, pipe, post, crew } = k,
    f = k.frames[1],
    floor = k.floors[1].low - 22 * e;
  c.in(1).on(0);
  const all = f.rows.map((row, i) => {
    const y = -(row.y + row.h / 2),
      r = k.wide ? min(row.h * 0.4, 62 * e) : min(row.h * 0.34, 38 * e),
      d = pipe.nearestTo([k.at, y + 26 * e, 42 * e]),
      from = pipe.at(d).p;
    // a wide wall has room for long pipes: each horn stands beside its talk
    const place = [k.wide ? W * (0.7 + 0.045 * (i % 3)) : k.at - 32 * e - r * 0.55, y - 4 * e, 74 * e],
      way = [-0.42, 0.1, 0.92];
    c.on(0).paint(...COPPER);
    c.put(on(pipe.at(d)), () => collar(c, k.R * 1.02, { bolts: 5, long: 12 * e }));
    c.paint(...BRASS).tube(
      curve([[from[0], from[1], from[2]], [from[0] - 16 * e, from[1] - 1 * e, from[2] + 6 * e], [place[0] + 16 * e, place[1] + 6 * e, place[2] - 28 * e], place.map((v, q) => v + way[q] * 5)], 10), // prettier-ignore
      (t) => (10.5 - 3 * sin(t * PI)) * e,
      14,
    );
    const b = bone(),
      base = aim(place, way);
    c.on(b);
    bell(c, 9 * e, r, r * 0.95, { inside: i % 2 ? '#1c7f80' : '#fff0cf', sides: 32 });
    return { b, d, base, r, t: 9, i, power: 0, dir: base };
  });
  // rings of air that they blow
  const rings = Array.from({ length: 5 }, () => {
    const b = bone();
    c.on(b).paint('#fff6e4', { rough: 0.8, glow: 0.15 }).at([0, 0, 0], { turn: [PI / 2, 0, 0] }, () => c.ring(1, 0.07, 26, 7)); // prettier-ignore
    return { b, t: 9, h: all[0] };
  });
  c.on(0);

  let next = 0,
    howls = 0,
    away = 0;
  const gone = pipe.nearestTo([k.at, -floor + 60 * e, 42 * e]);
  const was = new Float32Array(post.d);
  function toot(h, power = 1, i = 0) {
    h.t = 0;
    h.power = power;
    Object.assign(rings[next++ % rings.length], { t: 0, h, power });
    howls = 1;
    k.tell('toot', power, { horn: h.i, letter: i });
  }
  return {
    top: k.floors[1].top,
    low: k.floors[1].low,
    jump: () => (away = post.d[k.split] > gone - 420 * e ? 1 : 0),
    toot,
    all,
    step(dt, s) {
      const here = s.y > f.top - H * 1.1 && s.y < f.end + H * 1.3;
      for (let i = 0; i < was.length; i++) {
        for (const h of all) if (here && was[i] > 0 && (was[i] - h.d) * (post.d[i] - h.d) < 0) toot(h, min(1, 0.5 + Math.abs(post.v[i]) / 900), i); // prettier-ignore
        was[i] = post.d[i];
      }
      if (!here) return false;
      let moves = false;
      for (const h of all) {
        h.t += dt;
        const w = h.t < 1.2 ? Math.exp(-h.t * 4.5) * h.power : 0,
          q = 1 + 0.2 * w * Math.cos(h.t * 27);
        moves ||= w > 0;
        set(h.b, times(h.base, stand([0, 0, 0], { big: [q, 2 - q, q] })));
      }
      for (const q of rings) {
        q.t += dt;
        const t = q.t / LIFE;
        if (t >= 1) {
          set(q.b, null);
          continue;
        }
        moves = true;
        const go = ease(t * 0.5 + 0.5) * 2 - 1,
          r = q.h.r * (0.5 + 0.5 * go);
        set(q.b, times(q.h.base, stand([0, q.h.r + go * 44 * e, 0], { big: [r, r * (1 - t) ** 1.5, r] })));
      }
      howls = max(0, howls - dt * 0.9);
      if (s.y > k.frames[0].end + H * 0.95 && s.y < k.floors[1].low) {
        // when it is his turn, between the two words, the pipe takes him along
        const off = post.d[k.split] > gone - 420 * e ? 1 : 0;
        if (!off && away === 1) away = 0.99;
        away = off ? min(1, away + dt / 0.75) : max(0, away - dt / 0.9);
        const run = min(1, away / 0.7),
          leap = max(0, (away - 0.7) / 0.3),
          x = mix(W * 0.36, k.at - 70 * e, run * run);
        crew.fetch({
          at: [mix(x, k.at, leap), -floor + sin(leap * PI * 0.5) * 60 * e, 120 * e - 60 * e * leap],
          sit: 1 - min(1, away * 6),
          pace: min(1, away * 6),
          run: x / 80 / e,
          howl: ease(howls) * (away === 0),
          wag: s.t * 10 * (howls > 0),
          blink: s.t % 3.9 < 0.13 ? 1 : 0,
          big: 1.25 * (1 - 0.8 * leap),
          hide: away === 1,
        });
        if (away > 0 && away < 1) moves = true;
      }
      return moves || howls > 0;
    },
  };
}
