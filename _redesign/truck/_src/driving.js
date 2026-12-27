/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it drives. You follow a truck at a steady gap, pull out, go past it, and in its dust the next one is waiting.
// Distances are metres along the road: w.S is where you are, w.lead where the truck in front is, w.x how far you are to the right.
import { clamp, mix, rng, smooth as ease } from './kit/shape.js';
import { LEG, LOOP, roadX, roadY } from './land/shape.js';
import { HOME, KINDS, STUDIO, still } from './page.js';
import { bump, wind } from './trucks/tassels.js';

const CRUISE = 15; // metres a second
const WIDE = 4.9; // as far to the right as the road goes
const r = rng(29);

export const place = (o, s, l, yaw = 0, lift = 0) => {
  const e = 1.5;
  o.position.set(roadX(s) + l, roadY(s) + lift, -s);
  const turn = Math.atan2(roadX(s - e) - roadX(s + e), 2 * e);
  const climb = Math.atan2(roadY(s + e) - roadY(s - e), 2 * e);
  o.rotation.set(climb, turn + yaw, 0, 'YXZ');
};
// how far behind each truck you sit, so that its words are a good size
export const gap = (w, i = w.i) => {
  if (w.tall) return i === STUDIO ? 5.05 : 4.95;
  const back = { 0: 4.25, [STUDIO]: 4.6 }[i] ?? 3.36;
  return w.short ? back * 0.84 : back;
};

export const stateOf = () => ({
  t: 0,
  S: 0,
  lead: 0,
  x: 0, // where you are across the road, how fast that changes, and where you want to be
  vx: 0,
  tx: 0,
  v: CRUISE,
  wheel: 0,
  i: 0,
  next: 0,
  mode: 'follow', // follow, pass (on the way past), in (coming back into the lane)
  dust: 0,
  dustAt: null,
  moved: false,
  held: null, // what a finger or the keys ask for
  input: 0,
  brake: 0,
  jolt: 0,
  bounce: 0,
  hoot: 0,
});

/* w needs: trucks(i), side.reset(), crew, odd, plus the state above. told(i) is called when there is another truck in front */
export function driving(w, told) {
  // what comes the other way
  const jam = [0, 1, 2, 3].map((v) => ({ v, s: 200 + v * 150 }));

  function start(i) {
    w.i = i;
    w.cur = w.trucks(i);
    w.S = HOME[i] * LEG;
    w.lead = w.S + gap(w);
    w.x = w.tx = 0;
    w.mode = 'follow';
    w.side.reset();
    jam.forEach((o, n) => (o.s = w.S + 60 + n * 120));
    told(i);
  }
  function go(i) {
    if (w.mode === 'pass' || i === w.i) {
      w.next = i;
      return;
    }
    w.next = i;
    if (still) return start(i);
    w.mode = 'pass';
    setTimeout(() => w.trucks(i, false), 30); // painted on the way, if this is its first time
  }

  function steer(dt, near, G) {
    if (w.held !== null) w.tx = clamp(w.held, -1.1, WIDE);
    else if (w.input) w.tx = clamp(w.tx + w.input * dt * 4.6, -1.1, WIDE);
    else if (w.mode === 'follow') {
      const beside = w.x > 2.5 && near < G + 6 && near > -11;
      w.tx = beside ? 4.2 : mix(w.tx, 0, 1 - Math.exp(-dt * 1.6));
    }
    if (w.mode === 'pass') w.tx = 4.25;
    if (w.mode === 'in') w.tx = 0;
    const push = clamp(((w.tx - w.x) * 3.2 - w.vx) * 5, -9, 9);
    w.vx += push * dt;
    w.x += w.vx * dt;
    w.wheel += (clamp(w.vx * 0.34 + push * 0.05, -1.6, 1.6) - w.wheel) * Math.min(1, dt * 7);
  }
  function pedals(dt, near, G) {
    const off = near - G;
    const close = Math.sign(off) * Math.min(Math.abs(off) * 1.15, Math.sqrt(13 * Math.abs(off)), 17);
    const past = w.mode === 'pass' || (w.x > 2.55 && near < G + 5);
    const want = !past ? CRUISE + close : w.x > 1.9 ? CRUISE + 7.5 : CRUISE + Math.min(close, 0);
    w.v += clamp((want - w.v) * 5, -22, 15) * dt;
    w.brake += ((w.mode === 'follow' && w.v < CRUISE - 1 ? 1 : 0) - w.brake) * Math.min(1, dt * 6);
    w.S += w.v * dt;
    w.lead += CRUISE * dt;
    // never through the back of it
    const left = w.lead - w.S;
    if (w.x < 2.4 && near > -2 && left < G * 0.84) {
      w.S = w.lead - G * 0.84;
      w.v = Math.min(w.v, CRUISE);
    }
  }
  // the last of it slides by: dust, and then the next one
  function dustOver() {
    if (w.lead - w.S < -5.6 && w.dustAt === null) {
      w.dustAt = w.t;
      if (w.mode !== 'pass') w.next = (w.i + 1) % KINDS.length;
    }
    if (w.dustAt === null) return;
    const k = w.t - w.dustAt;
    w.dust = k < 0.42 ? ease(0, 0.42, k) : 1 - ease(0.55, 1.7, k);
    if (k > 0.42 && !w.moved) {
      const x = w.x;
      start(w.next);
      Object.assign(w, { moved: true, x, lead: w.S + gap(w) + 34, v: 24, mode: 'in' });
    }
    if (k > 1.75) Object.assign(w, { dustAt: null, moved: false, dust: 0 });
  }
  function road(dt) {
    if (w.S > LOOP) {
      w.S -= LOOP;
      w.lead -= LOOP;
      for (const o of jam) o.s -= LOOP;
      w.side.reset();
    }
    for (const o of jam) {
      o.s -= 17 * dt;
      if (o.s < w.S - 30) o.s = w.S + 380 + r() * 260;
    }
    const shake = Math.sin(w.t * 9.1) * 0.4 + Math.sin(w.t * 13.7 + 1) * 0.35 + Math.sin(w.t * 5.3) * 0.5;
    w.bounce = shake * 0.007 * clamp(w.v / CRUISE);
    w.jolt *= Math.exp(-dt * 5);
    bump.value = w.bounce * 20 + w.jolt;
    wind.value = w.t;
  }
  return {
    jam,
    start,
    go,
    pass: () => go((w.i + 1) % KINDS.length),
    back: () => go((w.i + KINDS.length - 1) % KINDS.length),
    // straight there, without the road between: for the Tab key
    jump(i) {
      Object.assign(w, { dustAt: null, moved: false, dust: 0 });
      start(i);
    },
    tick(dt) {
      w.t += dt;
      const near = w.lead - w.S;
      const G = gap(w);
      steer(dt, near, G);
      pedals(dt, near, G);
      dustOver();
      if (w.mode === 'in' && w.x < 0.5) w.mode = 'follow';
      road(dt);
      w.hoot = Math.max(0, w.hoot - dt);
    },
  };
}
