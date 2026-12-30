/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it drives. The scroll is your foot: you sit behind a truck, pull out, go past it, and in its dust the next one is waiting.
// Scroll back and you drop behind it again. Every place on the way depends on the scroll alone, so you can stop half way.
// Distances are metres along the road: w.S is where you are, w.lead where the truck in front is, w.x how far you are to the right.
import { clamp, mix, rng, smooth as ease } from './kit/shape.js';
import { LEG, LOOP, roadX, roadY } from './land/shape.js';
import { HOME, KINDS, STUDIO } from './page.js';
import { whenIdle } from './visible.js';
import { bump, wind } from './trucks/tassels.js';

const CRUISE = 15; // metres a second
const WIDE = [4.25, 3.4]; // how far out you go to get past; a tall screen is narrow, so there you stay closer to its wall
// The way from one truck to the next, in parts of the scroll between them
const LEAN = 0.2; // the wheel goes over, and the words can still be read
const LEVEL = 0.27; // you are out, and gain on it
const GONE = 0.5; // its bonnet is behind you: in its dust the next truck takes its place
const HOME_AGAIN = 0.72; // back in the lane, near enough to read
const PAST = -5.6; // metres it is behind you then
const AHEAD = 34; // metres the next one is further on than you like to sit
const BLIND = [0.452, 0.585]; // between these two the dust hides everything
const KEEN = 7; // how closely the drive follows the scroll
const TOP = 0.7; // and the most of that way it covers in a second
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
  p: 0, // which truck you are behind, and between two of them how far on the way
  want: 0, // the same, as the scroll asks for it
  asked: 0, // what it asked for in the last picture
  halt: 0, // seconds since it asked for anything new
  mode: 'follow', // follow, pass (on the way past), in (coming back into the lane)
  out: false, // of the lane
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

  // another truck in front, at its own hour of the day
  function meet(i) {
    w.i = i;
    w.cur = w.trucks(i);
    w.S = HOME[i] * LEG;
    w.side.reset();
    jam.forEach((o, n) => (o.s = w.S + 60 + n * 120));
    told(i);
    // the next one is painted while you read this one
    if (KINDS[i + 1]) whenIdle(() => !w.signal.aborted && w.trucks(i + 1, false), { signal: w.signal });
  }
  // where you are at p. The truck in front changes under the dust, in both directions
  function put(p, dt) {
    const from = Math.floor(p);
    const k = p - from;
    const i = Math.max(0, Math.min(KINDS.length - 1, k < GONE ? from : from + 1));
    const [near, x, other] = [w.lead - w.S, w.x, i !== w.i];
    if (other) meet(i);
    const G = gap(w);
    const out = ease(LEAN, LEVEL + 0.08, k) * (1 - ease(GONE + 0.03, HOME_AGAIN - 0.03, k));
    w.x = WIDE[w.tall ? 1 : 0] * out;
    const gained = clamp((k - LEVEL) / (GONE - LEVEL));
    const caught = clamp((k - GONE) / (HOME_AGAIN - GONE));
    const next = k < GONE ? mix(G, PAST, gained ** 1.6) : G + AHEAD * (1 - caught) ** 2;
    w.dust = ease(GONE - 0.06, GONE - 0.005, k) * (1 - ease(GONE, GONE + 0.12, k));
    w.mode = k < LEAN || k > HOME_AGAIN ? 'follow' : k < GONE ? 'pass' : 'in';
    if (dt && !other) {
      w.vx = clamp((w.x - x) / dt, -4, 4);
      const v = clamp(CRUISE + (near - next) / dt, 3, 34);
      w.brake += ((v < CRUISE - 2 ? 1 : 0) - w.brake) * Math.min(1, dt * 6);
      w.v += (v - w.v) * Math.min(1, dt * 5);
      w.wheel += (clamp(w.vx * 0.42, -1.6, 1.6) - w.wheel) * Math.min(1, dt * 7);
    }
    if (w.mode === 'pass' && !w.out) meetTraffic();
    w.out = w.mode !== 'follow';
    if (other) w.lead = w.S + next;
    else {
      w.lead += CRUISE * dt;
      w.S = w.lead - next;
    }
  }
  // pulling out, there is always somebody coming
  function meetTraffic() {
    if (jam.some((o) => o.s > w.S + 60 && o.s < w.S + 210)) return;
    jam.reduce((a, b) => (a.s > b.s ? a : b)).s = w.S + 190;
  }
  function start(i) {
    w.p = w.want = i;
    meet(i);
    w.lead = w.S + gap(w);
    w.x = w.vx = w.wheel = w.dust = w.brake = 0;
    w.v = CRUISE;
    w.mode = 'follow';
  }
  // p: the place that the scroll asks for
  function go(p) {
    w.want = p;
    // several trucks away: you come out of the dust behind that one
    if (Math.abs(p - w.p) > 1.4) {
      w.p = Math.round(p) + GONE - 1 + 0.02;
      put(w.p, 0);
    }
  }

  // Whoever stops in the thick of the dust would look at nothing. So it rolls on, or back, to where the road can be seen.
  function clear(p) {
    const from = Math.floor(p),
      k = p - from;
    return k > BLIND[0] && k < BLIND[1] ? from + BLIND[k < GONE ? 0 : 1] : p;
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
      w.halt = w.want === w.asked ? w.halt + dt : 0;
      w.asked = w.want;
      const goal = w.halt > 0.15 ? clear(w.want) : w.want;
      const step = (goal - w.p) * (1 - Math.exp(-dt * KEEN));
      w.p = Math.abs(goal - w.p) < 1e-4 ? goal : w.p + clamp(step, -TOP * dt, TOP * dt);
      put(w.p, dt);
      road(dt);
      w.hoot = Math.max(0, w.hoot - dt);
    },
  };
}
