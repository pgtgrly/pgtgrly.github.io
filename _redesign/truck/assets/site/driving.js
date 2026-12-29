/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A change of board travels through a brief veil of road dust. The road itself keeps moving.
// Distances are metres along the road: w.S is where you are, w.lead where the truck in front is, w.x how far you are to the right.
import { clamp, rng } from './kit/shape.js';
import { LEG, LOOP, roadX, roadY } from './land/shape.js';
import { HOME, STUDIO } from './page.js';
import { bump, wind } from './trucks/tassels.js';

const CRUISE = 15; // metres a second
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
  if (w.tall) return i === STUDIO ? (w.vh < 624 ? 6.72 : 5.05) : 4.95;
  // In a short cab the app's roundel needs its own sliver of sky
  // above the folded sign. Leave room to read it as we draw level.
  if (i === STUDIO && w.short) return w.vh < 350 ? 6.87 : 4.35;
  const back = i === 0 ? 4.25 : i === STUDIO ? 4.6 : 3.36;
  return w.short ? back * 0.84 : back;
};

export const stateOf = () => ({
  t: 0,
  S: 0,
  lead: 0,
  x: 0,
  vx: 0,
  v: CRUISE,
  wheel: 0,
  i: 0,
  mode: 'follow',
  dust: 0,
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
    w.x = w.vx = w.wheel = w.dust = 0;
    w.side.reset();
    jam.forEach((o, n) => (o.s = w.S + 60 + n * 120));
    told(i);
  }
  function go(i) {
    if (w.i === i) return;
    const dir = Math.sign(i - w.i);
    start(i);
    w.x = 0.28 * dir;
    w.wheel = 0.36 * dir;
    w.dust = 0.82;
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
    jump: start,
    tick(dt) {
      w.t += dt;
      const k = Math.exp(-dt * 10);
      w.vx = -w.x * 4;
      w.x *= k;
      w.dust *= k;
      w.wheel *= k;
      w.S += CRUISE * dt;
      w.lead = w.S + gap(w);
      road(dt);
      w.hoot = Math.max(0, w.hoot - dt);
    },
  };
}
