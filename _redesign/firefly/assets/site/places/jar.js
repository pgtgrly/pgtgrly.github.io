/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On an old stump: a jar with fireflies in it, out of time with the hill, because glass is between them. Botch lifts the
// lid, they come out, and before long they are in step with all the others. What stays in the jar plays the studio's apps.
import { random, mix, sin, cos, ease, clip, max, min, PI } from '../paintbox.js';
import * as J from '../paint/jar.js';
import { bark } from '../paint/wood.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { toys } from '../toys.js';
import { beat } from '../beat.js';
import { BODY, GOLD } from '../moods.js';

const Z = -150,
  MANY = { full: 130, light: 54, still: 54 },
  CAUGHT = 22,
  WAIT = 1.6, // seconds before he can't watch it any longer
  RISE = 3.4; // seconds until the last of them has found a place

export function jar(tools) {
  const { S, T, level, noise, robots } = tools,
    q = Object.create(tools.flora.q),
    stuff = things(T, q);
  let host = null,
    free = null,
    glass = { x: 0, y: 0, z: Z, m: 1 },
    him = null,
    her = null,
    here = 0, // seconds that somebody has been looking
    open = 0, // the lid
    want = 0, // seconds it stays open
    out = -1, // seconds since they were let go. Below 0: they are still in there
    due = 0, // a flash of the whole jar that waits for the beat
    last = 0,
    hop = 9,
    puzzled = 0;
  const slow = beat({ every: 1.63, from: 0.4 }); // the time they keep in there
  const toy = toys({
    ...tools,
    said(e, name) {
      if (e.what === 'land') noise('land');
      else if (e.what === 'gate' || e.what === 'bounce') noise('tick');
      if (name === 'crowd' && e.what === 'pull') puzzled = 2.2;
      if ((name === 'fall' && e.what === 'pop') || (name === 'rim' && e.what === 'pop')) {
        // never between two beats: the lamp goes off together with the hill
        due = Math.max(due, e.power >= 3 ? 1 : 0.4);
        want = Math.max(want, 3);
        noise(e.power >= 3 ? 'pop' : 'glow');
      }
    },
  });

  function* paint() {
    q.stump = S.paint(560, 190, (c) => J.stump(c, 560, 190), { corner: true, ax: 0.5, ay: 0.15 });
    yield;
    q.bark = S.paint(560, 260, (c) => bark(c, 560, 260, 5), { corner: true, ax: 0.5, ay: 0 });
    yield;
    q.back = S.paint(234, 214, J.back, { ay: 0.97 });
    yield;
    q.front = S.paint(234, 214, J.front, { ay: 0.97, fine: S.fine * 1.15 });
    yield;
    q.lid = S.paint(184, 40, J.lid, { ax: 0.03, ay: 0.72 });
    yield;
    yield* toy.paint();
  }

  function lay({ path, frame, words }) {
    const e = path.eye(2),
      { W, H } = e,
      r = random(63),
      tall = W < H * 1.05;
    stuff.from(e);
    const k = tall ? min(frame.h / 345, W / 380) : min(H / 520, frame.w / 460),
      cx = tall ? W * 0.5 : frame.x + frame.w * 0.5,
      ground = tall ? frame.y + frame.h * 0.93 : H * 0.8,
      stand = (x, y, z, m) => {
        const [a, b] = stuff.at(x, y, z);
        return { x: a, y: b, z, m: m * stuff.metre(z), how: { haze: 0 } };
      };
    glass = stand(cx + 4 * k, ground, Z, k * (tall ? 0.86 : 0.94));
    him = stand(cx - 132 * k, ground + 9 * k, Z + 0.35, k * 1.02);
    her = { ...stand(cx + 134 * k, ground + 17 * k, Z + 0.5, k * 0.98) };
    him.flip = false;
    // the stump is a stage, and its bark holds the words
    const sk = (tall ? max(W * 1.24, 470 * k) : 560 * k) / 560;
    stuff.add('stump', cx, ground - 4 * k, Z - 0.6, sk, { haze: 0, close: 1.2 });
    const below = tall ? words.h + H * 0.8 : H * 0.5;
    for (let y = 70 * sk, i = 0; y < below; y += 215 * sk, i++)
      stuff.add('bark', cx, ground + y, Z - 0.62 - i * 0.02, sk * (1.02 + i * 0.035), {
        haze: 0,
        close: 1.2,
        flip: i % 2 > 0,
      });
    if (!tall) {
      // on a wide window the words have a tree of their own
      const bw = (words.w + words.x) * 1.02,
        s = bw / 470;
      for (let y = -1.4 * H, i = 0; y < H * 1.2 + words.h; y += 215 * s, i++)
        stuff.add('bark', bw * 0.44, y, Z + 0.7, s, { haze: 0, close: 1.2, flip: i % 2 > 0 });
      stuff.add('fern', bw * 0.92, H * 0.12, Z + 0.8, k * 0.9, { turn: 0.5, bend: 0.5, sway: 0.05 });
      stuff.add('fern', bw * 0.9, H * 0.99, Z + 0.9, k * 0.8, { turn: -0.7, bend: 0.5, sway: 0.05 });
      stuff.add('sprig', bw * 0.9, H * 0.55, Z + 0.75, k * 0.5, { turn: 0.9, bend: 0.3, sway: 0.04 });
    }
    const top = tall ? frame.y : 0,
      high = ground - top;
    for (const [name, x, y, z, s, turn, bend] of [
      ['banana', -0.06, 0.62, 5, 1.0, -0.86, 0.5],
      ['banana', 1.07, 0.6, 6, 1.1, 4.0, -0.5],
      ['fern', -0.05, 0.2, 3.5, 0.8, 0.35, 0.4],
      ['plum', 1.0, 0.2, 4, 0.8, 2.7, 0],
      ['banana', 0.3, -0.12, 9, 1, 1.2, 0.5],
      ['fern', 0.8, 1.0, 2, 0.6, -0.8, 0.5],
      ['sprig', 0.12, 1.0, 2, 0.6, -1.9, 0.3],
    ])
      stuff.add(name, tall ? W * x : frame.x + frame.w * x, top + high * y, Z - z, k * s, {
        turn,
        bend,
        sway: 0.05,
        close: 3,
        part: x < 0.5 ? -1 : 1,
      });
    for (let i = 0; i < 9; i++)
      stuff.add(
        'grass',
        mix(-0.1, 1.1, (i + r()) / 9) * W,
        ground + mix(-6, 8, r()) * k,
        Z - 1.2 - r() * 2,
        k * mix(0.5, 0.95, r()),
        { upright: true, sway: 0.07, flip: r() < 0.5 },
      );
    for (let i = 0; i < 5; i++)
      stuff.add(
        'banana',
        W * mix(-0.1, 1.1, (i + r()) / 5),
        top + high * mix(0.1, 0.8, r()),
        Z - 14 - i * 2,
        k * 1.3,
        {
          turn: r() * 6,
          bend: (r() - 0.5) * 1,
          sway: 0.03,
          close: 3,
          part: i < 2.5 ? -1 : 1,
        },
      );
    stuff.add('softheart', W * 1.12, H * (tall ? 0.56 : 0.96), -145, k * 0.9, {
      turn: 3.3,
      sway: 0.08,
      haze: 0,
      close: 1,
    });
    const many = tall ? 6 : 6 + 2 * Math.ceil((W / H) * 1.6);
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < many; i++)
        stuff.stand(
          'copse' + ((i * 3 + row) % 4),
          (i - (many - 1) / 2) * 7.4 + (row % 2) * 3.4,
          -9 + row * 4.6 + r(),
          Z - 26 + row,
          0.05,
          { haze: 0.34, flip: r() < 0.5, close: 5, part: i < many / 2 ? -1 : 1, tint: [0.46, 0.5, 0.74] },
        );
    // the ground it stands on, and what one comes through on the way to it: all of that is behind us at the stop
    for (const [z, y] of [[Z - 2.4, 0.9], [Z - 7, 0.4], [Z + 6, 2.6], [Z + 13, 3.3]]) // prettier-ignore
      for (const s of tall ? [-1, 1] : [-3, -1, 1, 3]) stuff.stand('slope', glass.x + s * 7.4, glass.y + y + 0.1 * s, z - 0.1 * s, 0.03, { haze: 0.03, close: 4, flip: s > 0 }); // prettier-ignore
    const perches = [];
    for (let i = 0; i < 16; i++) {
      const at = (i + r() * 0.7) / 16 - 0.5,
        upright = i % 3 !== 1,
        z = -132.6 - (i % 4) * 1.8,
        [x, y] = path.near(z);
      if (Math.abs(at) > 0.09) stuff.stand(['grass0', 'fern', 'plum', 'grass2', 'heart', 'grass1'][i % 6], x + at * 11, y + 4.6 - 1.2 * Math.abs(at) + r() * 0.6, z, mix(0.011, 0.017, r()), upright && i % 6 !== 2 ? { upright, sway: 0.07, close: 3 } : { turn: -PI / 2 + at * 2.2, bend: at * 1.2, sway: 0.06, close: 3 }); // prettier-ignore
      if (i % 2)
        perches.push({ x: x + at * 9, y: y + 1.5 + 2.6 * r(), z: z - r(), r: 0.17, throws: 2, group: 0 });
    }
    // the ones that were always free

    for (let i = 0; i < MANY[level()]; i++) {
      const z = Z - mix(1.2, 24, r()),
        side = r() < 0.5 ? mix(-0.05, 0.22, r()) : mix(0.78, 1.05, r()),
        [x, y] = stuff.at(tall ? W * side : frame.x + frame.w * side, mix(top - 0.05 * H, ground, r()), z);
      perches.push({ x, y, z, r: mix(0.13, 0.22, r()), throws: mix(0.8, 1.5, r()), group: i % 6 ? 0 : 1 });
    }
    host = flies(perches, { seed: 23 });
    // and the others: where they sit in the glass, and where they go
    const m = glass.m;
    free = flies(
      Array.from({ length: CAUGHT }, (_, i) => {
        const a = i / CAUGHT,
          inside = {
            x: glass.x + (r() - 0.5) * 150 * m,
            y: glass.y - mix(20, 190, r()) * m,
            z: Z + (r() - 0.5) * 0.3,
          },
          // up in a long curl, away over her head
          w = 0.6 + a * 5.4,
          to = {
            x: glass.x + (sin(w * 1.25) * (24 + 96 * a) + 46 * a * a + (r() - 0.5) * 18) * m,
            y: glass.y - (J.TOP + 26 + 172 * a * (tall ? 0.62 : 1) + (r() - 0.5) * 14) * m,
            z: Z + cos(w) * 0.5,
          };
        return { ...inside, inside, to, r: mix(0.11, 0.17, r()), throws: 0.8, group: 0, turn: r() * 6 };
      }),
      { seed: 5 },
    );
  }
  const let_go = () => {
    if (out >= 0) return;
    out = 0;
    noise('lid');
  };

  const place = {
    from: 1.5,
    to: 2.62,
    deep: Z,
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => Z + 0.8,
    get ready() {
      return host;
    },
    change(app) {
      toy.change(app);
    },
    settle(b, t) {
      host.settle(b, t);
      free.settle(b, t);
      slow.from = b.from + 0.7;
      out = 9;
      open = 1;
      want = 1;
      toy.settle();
    },
    step(dt, t, b, pull, u, s) {
      host.step(dt, t, b, pull);
      const near = Math.abs(u - 2) < 0.12;
      here = near ? here + dt : 0;
      if (here > WAIT) {
        if (out < 0) want = 3.6;
        let_go();
      }
      if (out >= 0) out += dt;
      want = max(0, want - dt);
      const to = out >= 0 && (out < RISE || want > 0) ? 1 : 0;
      open += (to - open) * min(1, dt * 6);
      free.step(dt, t, out > 1 ? b : slow, out > 1 ? pull : 0.4);
      // she jumps at one that comes past, every now and then
      hop += dt;
      if (hop > 6.5 && near) hop = 0;
      puzzled = max(0, puzzled - dt);
      const x = b.at(t);
      if (due && x < last) {
        toy.flashed(due);
        due = 0;
      }
      last = x;
      toy.step(dt, clip((u - 1.5) / 1), s.speed);
    },
    tap(x, y, z, px, py) {
      const e = T.e,
        a = ((e.under(px, py, glass.z)[0] - glass.x) / glass.m + J.ROOM.w / 2) / J.ROOM.w,
        b = ((e.under(px, py, glass.z)[1] - glass.y) / glass.m - J.ROOM.y + J.ROOM.h / 2) / J.ROOM.h;
      hop = 0;
      if (a < -0.15 || a > 1.15 || b < -0.3 || b > 1.1) return false;
      want = 2.4;
      let_go();
      toy.tap(a, b);
      return true;
    },
    press() {
      const e = T.e;
      return tools.tap(e.px(glass.x, glass.z), e.py(glass.y + J.ROOM.y * glass.m, glass.z)) ?? true;
    },
    draw(t) {
      stuff.draw(t);
      T.swarm(host);
      const m = glass.m,
        how = { haze: 0, close: 1.4 };
      T.put(q.back, glass.x, glass.y, glass.z - 0.1, m, how);
      // the ones that were caught
      for (let i = 0; i < free.n; i++) {
        const p = free.perches[i],
          k = ease(clip((out - i * 0.09) / 1.6)),
          up = clip((out - i * 0.09) / 0.8);
        const x = mix(p.inside.x + sin(t * 0.9 + p.turn) * 9 * m, p.to.x, k) + sin(t * 0.7 + p.turn) * 6 * m,
          y =
            mix(
              mix(p.inside.y + sin(t * 1.3 + p.turn * 2) * 8 * m, glass.y - (J.TOP + 14) * m, ease(up)),
              p.to.y,
              k,
            ) +
            cos(t * 0.8 + p.turn) * 5 * m;
        const on = max(0.1, free.lit[i]);
        T.light(
          k > 0 ? mix(x, glass.x + (x - glass.x) * 0.6, sin(k * PI)) : x,
          y,
          mix(p.inside.z, p.to.z, k),
          p.r,
          BODY,
          on,
          { throws: p.throws, power: 0.24, least: 3 },
        );
      }
      // him: one hand on the lid, his eyes on them
      const eyeing = robots.towards(him, glass.x + 40 * m, glass.y - 240 * m * (0.4 + 0.6 * open), 108),
        shut = sin(t * 0.9) > 0.985,
        lid = { x: glass.x - (86 - 14 * open) * m, y: glass.y - (J.TOP + 2 + 50 * open) * m },
        knob = robots.botch(him, t, {
          look: puzzled ? [0.2, -1] : eyeing,
          right: { x: lid.x + 8 * m, y: lid.y - 6 * m, bow: 0.9 },
          left: [2.0 + 0.16 * sin(t * 1.3), 0.5],
          nod: 0.05 * sin(t * 0.8) + (puzzled ? 0.12 * sin(t * 9) : 0),
          blink: shut,
          bend: puzzled ? 0.3 * sin(t * 11) : 0,
        });
      T.put(q.lid, lid.x, lid.y, glass.z + 0.06, m, {
        ...how,
        turn: -0.62 * open,
      });
      toy.draw(glass, t, knob, how);
      T.put(q.front, glass.x, glass.y, glass.z + 0.08, m, { ...how, alpha: 0.85, glow: 0.05 });
      // her: she would like one, only to hold it
      const h = clip(hop / 0.7),
        jump = sin(h * PI),
        see = robots.towards(her, glass.x + sin(t * 0.5) * 80 * m, glass.y - 330 * m, 92);
      robots.fetch(her, t, {
        look: see,
        up: jump * 34,
        wag: hop < 1.4 ? 1 : 0.35,
        ear: jump * 0.8,
        tip: 0.12 - 0.2 * jump,
        blink: sin(t * 0.77 + 2) > 0.985,
      });
      // a light on the two of them that is always there: the jar's own
      const f = 0.85 + 0.15 * sin(t * 1.7);
      T.light(glass.x, glass.y - 86 * m, glass.z + 0.02, 150 * m, BODY, 0.07 * f, {});
      T.light(glass.x, glass.y - 96 * m, glass.z + 0.7, 2, GOLD, 0.006, {
        throws: 230 * m,
        power: 46 * f,
        warm: true,
      });
    },
  };
  return place;
}
