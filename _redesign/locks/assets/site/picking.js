/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the thirteen pins do. At first they stand anyhow. The key pushes them up one after the other, each falls onto its place,
// the line between them is free, light runs along it, and the barrel gives a little. After that a finger can pick them: a pin
// that is hit well stays up with a star in its gap. One that is hit badly jumps too far, stops the light, and falls back.
import { pins, REACH } from './key.js';
import { lift } from './lock.js';
import { clip, ease, sin, abs, max, min, exp, hypot, random, PI } from './art.js';

const DOOR = 0.3, // seconds: first the door of the loader has to be out of the way
  COMES = 0.05, // then the key comes in
  HOME = 0.85, // and is home
  SETTLE = 1.05, // the first pin hops onto the line
  EACH = 0.05, // and the others follow
  FLASH = SETTLE + EACH * 13 + 0.05,
  RUN = 0.3, // so long the light needs along the line
  GIVES = FLASH + RUN + 0.06, // the barrel gives
  AFTER = GIVES + 1,
  AGAIN = 4.6; // so often they all hop once more
const UP = 13, // how far a picked pin stands above the line
  WILD = 34; // and one that was hit too hard
const FALL = 2600; // a spring pushes harder than its weight

export function picking(noise) {
  const dice = random(1313),
    loose = pins.map(() => -20 + dice() * 34), // where they stand before the key comes
    order = pins.map((_, i) => i).sort((a, b) => pins[b].x - pins[a].x); // from the shoulder to the tip
  const rank = [],
    floors = []; // where the key held each of them a moment ago
  order.forEach((i, k) => (rank[i] = k));
  const it = {
    since: 0,
    away: 0,
    up: pins.map(() => 0),
    v: pins.map(() => 0),
    star: pins.map(() => 0),
    set: pins.map(() => false),
    wrong: pins.map(() => 0), // seconds until it falls back
    reach: [1e9, 1e9], // how far the light gets in the upper and the lower row
    flash: 0,
    light: 1, // the lamp: it comes up with the line
    nudge: 0,
    shake: 0,
    taps: 0,
    jump: 0, // how high whoever stands on the lock is thrown
    AFTER,
    begin() {
      it.since = -DOOR;
      it.up = [...loose];
      it.v = pins.map(() => 0);
    },
    rest() {
      it.since = 99;
      it.away = it.nudge = it.shake = it.flash = 0;
      it.light = 1;
      it.reach = [1e9, 1e9];
      it.up = it.set.map((s) => (s ? UP : 0));
      it.star = it.set.map((s) => (s ? 1 : 0));
    },
    step(dt) {
      const before = it.since;
      it.since += dt;
      const t = it.since,
        passed = (at) => before < at && t >= at;
      const k = clip((t - COMES) / (HOME - COMES));
      // it comes in fast, and thirteen springs brake it
      it.away = t >= HOME ? 0 : (REACH * 2 + 40) * (1 - k) ** 1.5;
      const fell = t - HOME;
      it.jump =
        fell > 0 && fell < 0.42
          ? sin((fell / 0.42) * PI)
          : t > GIVES && t < GIVES + 0.3
            ? sin(((t - GIVES) / 0.3) * PI) * 0.6
            : 0;
      it.shake = t > HOME && t < HOME + 0.4 ? sin((t - HOME) * 70) * exp((HOME - t) * 13) * 2.2 : 0;
      if (passed(HOME)) noise('insert');
      pins.forEach((p, i) => {
        const hop = SETTLE + rank[i] * EACH;
        let floor = lift(i, it.away);
        // before the key has come to it, each hangs where it hangs
        if (p.x < it.away - REACH - 4) floor = loose[i];
        if (it.set[i]) floor = UP;
        if (it.wrong[i] > 0) {
          it.wrong[i] -= dt;
          floor = WILD;
        }
        if (passed(hop)) {
          it.v[i] = 430;
          noise('tick');
        }
        // when the light has run through, they all jump for joy, and later now and then
        const later = GIVES + 0.1 + rank[i] * 0.028,
          wave = t > AFTER + 1 ? later + Math.floor((t - later) / AGAIN) * AGAIN : later;
        if (passed(wave)) it.v[i] = wave === later ? 620 : 380;
        // up at once, down as fast as the spring can push
        it.v[i] -= FALL * dt;
        it.up[i] += it.v[i] * dt;
        const stiff = it.set[i] || it.wrong[i] > 0;
        if (stiff) {
          it.up[i] += (floor - it.up[i]) * min(1, dt * 34);
          it.v[i] = 0;
        } else if (it.up[i] < floor) {
          // a tooth that comes along fast throws it up
          if (t < HOME) {
            it.up[i] = floor;
            it.v[i] = max(it.v[i], min(560, (floor - (floors[i] ?? floor)) / max(dt, 1e-3)) * 0.8);
          } else {
            const hit = it.v[i] < -330;
            it.up[i] = floor;
            it.v[i] = hit && t > HOME ? it.v[i] * -0.24 : 0;
            if (hit && t > AFTER && t < AFTER + 1) noise('tick');
          }
        }
        floors[i] = floor;
        const born = passed(hop + 0.13) ? 1 : 0;
        it.star[i] = max(born, it.set[i] ? 1 : 0, it.star[i] * exp(-dt * 4.5));
      });
      // the light goes as far as nothing is in its way
      const front = t < FLASH ? 1e9 : -REACH * 2.4 + ((t - FLASH) / RUN) * REACH * 5;
      if (passed(FLASH)) noise('star');
      it.lit = t < FLASH ? 0.4 : 1;
      it.reach = [-1, 1].map((row) => {
        let far = front;
        pins.forEach((p, i) => {
          if (p.row === row && !it.set[i] && it.wrong[i] > 0 && abs(it.up[i]) > 2.4) far = min(far, p.x);
        });
        return far;
      });
      it.flash =
        t > FLASH + RUN * 0.5 ? exp(-(t - FLASH - RUN * 0.5) * 3.2) : t > FLASH ? (t - FLASH) / RUN / 0.5 : 0;
      it.light = 0.42 + 0.58 * ease((t - FLASH) / 0.45);
      // it gives, and swings back into its place
      const g = t - GIVES;
      it.nudge =
        g > 0 && g < 1
          ? 0.075 * sin(clip(g / 0.5) * PI) +
            (g > 0.5 ? -0.02 * sin((g - 0.5) * 38) * exp(-(g - 0.5) * 9) : 0)
          : 0;
      if (passed(GIVES)) noise('ratchet');
      if (passed(GIVES + 0.5)) noise('clunk');
    },
    // `x`, `y` in units of the key. Gives back where the blow went in
    pick(x, y) {
      if (it.since < FLASH) it.since = max(it.since, HOME);
      let best = 0,
        far = 1e9;
      pins.forEach((p, i) => {
        const d = hypot(p.x - x, (p.row * 146 - y) * (y * p.row > 0 ? 0.25 : 1));
        if (d < far) [far, best] = [d, i];
      });
      it.taps++;
      const p = pins[best],
        // too hard: the pin was hit from the side, or it stood already, or it is simply the fourth time
        bad = abs(p.x - x) > 24 || it.set[best] || it.taps % 4 === 0;
      if (bad) {
        it.wrong[best] = 0.34;
        if (it.set[best]) it.set[best] = false;
        noise('slip');
      } else {
        it.set[best] = true;
        noise('star');
      }
      it.star[best] = bad ? 0 : 1;
      if (it.set.every(Boolean)) {
        // all thirteen: the barrel gives as if the key had turned
        it.since = GIVES - 0.02;
        noise('open');
      }
      return { x: p.x, y: p.row * 146, bad };
    },
    // the button: the next pin that is not up yet
    next() {
      const i = max(0, it.set.indexOf(false));
      return it.pick(pins[i].x, pins[i].row * 146);
    },
    get stars() {
      return it.set.filter(Boolean).length;
    },
  };
  return it;
}
