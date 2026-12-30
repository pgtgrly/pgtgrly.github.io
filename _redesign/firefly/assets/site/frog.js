/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the frog does: he comes a leaf nearer in the dark after each flash, his eyes follow whatever shines, and what he has
// eaten goes on flashing in him.
import * as F from './paint/frog.js';
import { clip, ease, mix, sin, max, min } from './paintbox.js';
import { BODY, SPILL } from './moods.js';

const EYES = [-39, 39],
  LICK = 0.34, // seconds: out, and back again
  FULL = 7; // more than so many don't make him any brighter

export function frog({ S, T, noise }) {
  const q = {};
  let seats = [], // { x, y, z, m }: the last one is his
    at = 0,
    hop = 9,
    from = null,
    beats = 0,
    meal = null, // what the tongue is out for
    gulp = 9,
    look = [0, 0],
    blink = 3;
  const seat = () => {
    // a jump takes a third of a second, and it goes up first
    const b = seats[at],
      t = clip(hop / 0.36);
    if (!from || t >= 1) return { ...b, air: 0, land: clip(1 - (hop - 0.36) / 0.3) };
    const a = from,
      k = ease(t);
    return {
      x: mix(a.x, b.x, k),
      y: mix(a.y, b.y, k) - sin(t * 3.14) * 1.5,
      z: mix(a.z, b.z, k),
      m: b.m,
      air: sin(t * 3.14),
      land: 0,
    };
  };
  const o = {
    fed: 0,
    *paint() {
      const some = { ax: 0.5 };
      q.body = S.paint(232, 150, F.frog, { ...some, ay: 0.88, fine: S.fine * 1.3 });
      yield;
      q.throat = S.paint(92, 44, F.throat, { ...some, ay: 0.3 });
      q.belly = S.paint(84, 84, F.belly);
      q.ball = S.paint(58, 56, F.eyeball, { fine: S.fine * 1.5 });
      q.pupil = S.paint(22, 34, F.pupil, { fine: S.fine * 1.5 });
      q.open = S.paint(58, 58, (c) => F.lid(c), { fine: S.fine * 1.3 });
      q.shut = S.paint(58, 66, (c) => F.lid(c, true), { fine: S.fine * 1.3 });
      q.gleam = S.paint(30, 34, F.gleam, { fine: S.fine * 1.5 });
      q.tongue = S.paint(104, 22, F.tongue, { ax: 0.02, ay: 0.5 });
    },
    sit(list) {
      seats = list;
      at = list.length - 1;
    },
    // he has only just been noticed
    away() {
      at = 0;
      from = null;
      beats = 0;
    },
    home() {
      at = seats.length - 1;
      from = null;
      hop = 9;
    },
    get here() {
      return at === seats.length - 1 && hop > 0.4;
    },
    get at() {
      return at;
    },
    // one jump nearer
    beat() {
      if (hop < 0.42) return;
      beats++;
      if (at < seats.length - 1) {
        from = { ...seats[at] };
        at++;
        hop = 0;
        noise('hop');
      }
    },
    // something shines at [x, y, z]
    feed(x, y, z) {
      if (!o.here || meal) return false;
      meal = { x, y, z, t: 0 };
      noise('lick');
      return true;
    },
    // `prey` is what he keeps an eye on
    step(dt, prey) {
      hop += dt;
      gulp += dt;
      blink -= dt;
      if (blink < 0) blink = 2.4 + 3 * ((sin(beats * 7.7 + gulp) + 1) / 2);
      const p = seat(),
        to = meal ?? prey;
      if (to && p.m) {
        const x = (to.x - p.x) / p.m,
          y = (to.y - p.y) / p.m + 104,
          far = Math.hypot(x, y) + 40;
        look[0] += ((x / far) * 10 - look[0]) * min(1, dt * 9);
        look[1] += ((y / far) * 8 - look[1]) * min(1, dt * 9);
      }
      if (meal) {
        meal.t += dt;
        if (meal.t > LICK) {
          meal = null;
          gulp = 0;
          o.fed++;
        }
      }
    },
    // where the fly is that he has caught, or nothing
    get prey() {
      if (!meal) return null;
      const p = seat(),
        t = meal.t / LICK,
        k = t < 0.4 ? 1 : 1 - ease((t - 0.4) / 0.6);
      return { x: mix(p.x, meal.x, k), y: mix(p.y - 66 * p.m, meal.y, k), z: meal.z };
    },
    draw(t, on, how) {
      const p = seat(),
        m = p.m;
      if (!m) return;
      const breath = sin(t * 5.2) * 0.5 + 0.5,
        squash = 1 + 0.03 * sin(t * 2.6) - 0.16 * p.land * sin(p.land * 3.14) + 0.12 * p.air,
        put = (name, x, y, more) =>
          T.put(q[name], p.x + x * m, p.y + y * m * squash, p.z + (more?.up ?? 0), (more?.k ?? 1) * m, {
            ...how,
            ...more,
          });
      put('body', 0, 0, { tall: squash });
      const swell = max(0, 1 - gulp / 0.5);
      put('throat', 0, -62 + swell * 14, { tall: 0.72 + 0.34 * breath + 0.5 * swell, up: 0.01 });
      const full = min(FULL, o.fed) / FULL;
      if (o.fed) {
        // he flashes with the others from now on
        const b = (0.2 + 0.8 * on) * (0.45 + 0.55 * full);
        put('belly', 0, -34, { alpha: b, glow: 1, k: 1 + 0.12 * on, up: 0.02 });
        T.light(p.x, p.y - 34 * m, p.z + 0.03, 60 * m, BODY, on * (0.3 + 0.5 * full), {
          throws: 210 * m,
          power: 0.9,
        });
        T.light(p.x, p.y - 34 * m, p.z + 0.03, 120 * m, SPILL, on * 0.3 * full, {});
      }
      EYES.forEach((x, i) => {
        const y = -104 - (i ? 0 : 1);
        put('ball', x, y, { up: 0.03 });
        put('pupil', x + look[0], y + look[1], { up: 0.04, tall: 1, k: 1 + 0.12 * (1 - on) });
        put('gleam', x + look[0] * 0.3, y + look[1] * 0.3, { up: 0.05, glow: 0.35 + 0.6 * on });
        put(blink < 0.13 || (gulp > 0.05 && gulp < 0.4) ? 'shut' : 'open', x, y, { up: 0.06 });
      });
      if (meal) {
        const a = o.prey,
          dx = a.x - p.x,
          dy = a.y - (p.y - 64 * m),
          long = Math.hypot(dx, dy);
        T.put(q.tongue, p.x, p.y - 64 * m, p.z + 0.08, long / 97, {
          turn: Math.atan2(dy, dx),
          tall: (97 * m) / max(0.01, long),
          bend: 0.12,
          close: 1,
        });
      }
    },
  };
  return o;
}
