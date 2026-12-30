/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cellar. The pipe makes a knot here that is too tight for ten letters, and they jam. Botch stands on it and pumps, and
// the gauge climbs into the red.
import { stand } from './clay.js';
import { BRASS, COPPER, STEEL } from './fittings.js';
import { cut } from './prints.js';
import { curve } from './front.js';
import { ease, min, mix, random, sin, PI } from './paintbox.js';

export function cellar(k) {
  const { c, e, W, H, bone, set, pipe, post, dug, crew } = k,
    [top, low] = dug,
    deep = low - top;
  c.in(5).on(0);
  // bricks that stand out a little
  const some = random(9);
  c.paint('#c9694a', { rough: 0.8 });
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(some() * (deep / (17 * e))),
      x = Math.floor(some() * ((W * 1.6) / (44 * e))) * 44 * e + (row % 2) * 22 * e - W * 0.3;
    c.at([x, -(top + 30 * e + row * 17 * e), 1 * e], () => c.box(41 * e, 14 * e, 5 * e, 1.5 * e));
  }
  // the gauge
  const m = [k.wide ? W * 0.42 : W * 0.47, -(top + deep * 0.555), 60 * e],
    r = 52 * e;
  c.at(m, { turn: [PI / 2, 0, 0] }, () => {
    c.paint(...BRASS).lathe([[0, -16 * e], [r, -16 * e], [r * 1.06, -8 * e], [r * 1.1, 6 * e], [r * 1.02, 12 * e], [r * 0.94, 8 * e], [r * 0.94, 0]], 40); // prettier-ignore
  });
  c.paint('#ffffff', { rough: 0.5, gloss: 0.5 }).at([m[0], m[1], m[2] + 1 * e], () =>
    c.sheet(r * 1.9, r * 1.9, cut('dial')),
  );
  c.paint(...COPPER).tube(curve([[m[0] + r, m[1] - 10 * e, m[2] - 8 * e], [m[0] + r + 26 * e, m[1] - 14 * e, m[2]], [m[0] + r + 40 * e, m[1] + 26 * e, m[2] + 70 * e]], 8), 5 * e, 10); // prettier-ignore
  const needle = bone();
  c.on(needle).paint('#c5301f', { rough: 0.3, gloss: 1 });
  c.at([0, r * 0.3, 0], () => c.box(4 * e, r * 0.86, 3 * e, 1 * e));
  c.paint(...BRASS).at([0, 0, 1 * e], { turn: [PI / 2, 0, 0] }, () => c.rod(8 * e, 6 * e, 18));
  // the pump is screwed into the pipe
  const under = pipe.nearestTo([W - min(W, 900 * e) * 0.42, -(top + deep * 0.84), 345 * e]),
    foot = pipe.at(under),
    pump = bone(),
    handle = bone();
  c.on(pump).paint(...COPPER);
  c.at([0, 3 * e, 0], () => c.rod(12 * e, 12 * e, 18));
  c.paint('#1f7f7a', { rough: 0.25, gloss: 1 }).at([0, 22 * e, 0], () => c.rod(7.5 * e, 34 * e, 18));
  c.paint(...BRASS).at([0, 39 * e, 0], () => c.rod(9 * e, 5 * e, 18));
  c.on(handle)
    .paint(...STEEL)
    .at([0, -14 * e, 0], () => c.rod(2 * e, 34 * e, 8));
  c.paint('#7a4427', { rough: 0.4, gloss: 0.8 }).at([0, 3 * e, 0], { turn: [0, 0, PI / 2] }, () =>
    c.rod(3.4 * e, 34 * e, 10),
  );
  // steam from the seams
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const b = bone();
    c.on(b).paint('#fff6ec', { rough: 1, glow: 0.12 }).ball(1, 1, 1, 10);
    for (const [x, y, r] of [[0.9, 0.35, 0.7], [-0.8, 0.5, 0.6], [0.1, 0.95, 0.62], [-0.5, -0.6, 0.5]]) c.at([x, y, 0.2], () => c.ball(r, r, r, 8)); // prettier-ignore
    return { b, t: 9, i, p: [0, 0, 0] };
  });
  c.on(0);
  let press = 0,
    v = 0,
    angle = 0,
    due = 0,
    next = 0,
    t = 0,
    down = 0;
  const jam = pipe.of(k.plug);
  return {
    top,
    low,
    jam,
    step(dt, s) {
      const near = s.y > top - H && s.y < low + H * 0.4;
      // how many wait behind the knot
      let n = 0;
      for (let i = 0; i < post.d.length; i++) if (post.d[i] > jam - 900 * e && post.d[i] <= jam + 1) n++;
      const want = post.plug === jam ? n / 10 : 0;
      press += (want - press) * min(1, dt * (want > press ? 1.6 : 6));
      if (!near) return false;
      const aim = mix(2.2, -2.25, ease(press)) + (press > 0.7 ? 0.09 * sin(s.t * 41) : 0);
      v += (aim - angle) * 160 * dt - v * 11 * dt;
      angle += v * dt;
      set(needle, stand([m[0], m[1], m[2] + 6 * e], { turn: [0, 0, angle] }));
      due -= dt;
      if (press > 0.62 && due < 0) {
        due = 0.16;
        const q = puffs[next++ % puffs.length],
          at = pipe.at(jam - (40 + 160 * (q.i % 4)) * e);
        Object.assign(q, { t: 0, p: at.p.map((x, r) => x + at.n[r] * at.wide), s: q.i % 2 ? 1 : -1 });
        if (next % 3 === 0) k.tell('strain', press);
      }
      // the more there is in the way, the harder he works
      const busy = n > 0 && post.plug === jam;
      if (busy || t % 1 > 0.04) t += dt * mix(0.9, 1.9, press);
      const stroke = t % 1,
        was = down;
      down =
        stroke < 0.62
          ? ease(stroke / 0.5) * (stroke < 0.5) + (stroke >= 0.5)
          : 1 - ease((stroke - 0.62) / 0.38);
      if (busy && was < 0.9 && down >= 0.9) {
        v -= 9;
        post.kick(0.7, under, true);
        post.kick(0.7, under, false);
        k.tell('hiss', 0.5);
      }
      const base = [foot.p[0], foot.p[1] + foot.wide * (0.94 + (post.width(under) - 1)), foot.p[2]],
        lift = (1 - down) * 24 * e;
      set(pump, stand([base[0] + 21 * e, base[1], base[2] + 4 * e]));
      set(handle, stand([base[0] + 21 * e, base[1] + 46 * e + lift, base[2] + 4 * e]));
      crew.botch({
        at: [base[0] - 13 * e, base[1] + 1 * e, base[2]],
        turn: 0.95,
        crouch: down * 0.75,
        lean: 0.12 + 0.3 * down,
        arms: [1.75 - 0.75 * down, 1.75 - 0.75 * down],
        out: [-0.05, -0.05],
        bend: [0.12, 0.12],
        look: [-0.5, busy && press > 0.75 ? 0.5 : -0.35],
        wag: press > 0.7 ? 0.3 * sin(s.t * 33) : 0,
        blink: s.t % 3.1 < 0.13 ? 1 : 0,
        big: 0.66,
      });
      let moves = press > 0.02 || busy;
      for (const q of puffs) {
        q.t += dt * 1.5;
        if (q.t > 1) {
          set(q.b, null);
          continue;
        }
        moves = true;
        const w = ease(q.t) * 60 * e;
        set(q.b, stand([q.p[0] + q.s * w * 1.4, q.p[1] + w, q.p[2] + 14 * e + w * 0.4], { big: (3 + 17 * ease(q.t * 1.5)) * e * (1 - q.t) ** 0.6 })); // prettier-ignore
      }
      return moves;
    },
  };
}
