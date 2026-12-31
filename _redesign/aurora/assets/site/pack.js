/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the fox and the dog are at each place of the page, and what they do there. They have a will of their own and run to
// where they should be. Only the leap past the glass belongs to the scroll itself.
import { runner } from './runner.js';
import { FOX, atRest } from './fox.js';
import { DOG, dogAtRest } from './dog.js';
import { BONES } from './fur.js';
import { PARTS } from './gait.js';
import { crest, ground } from './land.js';
import { FLOE } from './ice.js';
import { DEN, LAST, LEAP, leapAt } from './path.js';
import { clip, ease, mix } from './paintbox.js';

const { exp, sin, abs, max, min, floor } = Math;
export const OPENING = { from: 0.15, run: 2.45, over: 3.4 }; // seconds after the first picture
const CAUGHT = 3.87, // here his tail catches
  RUN = 1.9; // seconds for the run that does it
const WAITS = DEN + 4.6; // where the dog stands and looks at the one who sleeps
export const SLIPS = [3.24, 3.44, 3.62, 3.76];

const under = (x) => (x > 116 && x < 176 ? FLOE.top : crest(x));
export const land = (x, z) =>
  x > 97 && x < 176 ? (x > 116 && abs(z - FLOE.z) < 1.6 ? FLOE.top : -0.1) : ground(x, z);

export function pack(w) {
  const { loose, pool, noise } = w;
  const fox = runner(FOX, atRest(), { bones: BONES, parts: PARTS, floor: under }),
    dog = runner(DOG, dogAtRest(), { bones: BONES, parts: PARTS, quick: 0.9 });
  dog.x = WAITS;
  const me = {
    fox,
    dog,
    prints: [],
    catches: 0, // how far his own lights have gone across the sky
    foxSeen: true,
    dogSeen: false,
    lap: 0,
    leap: 0,
    late: 0, // how far the one who runs is from where he should be
  };
  let was = 0,
    due = 0,
    ran = 9;
  const home = (tall) => (tall ? 0.62 : 2.5);
  me.home = home;
  function foxGoal(u, look, tall) {
    if (u < 0.02) return home(tall);
    if (u < 1.08) return min(83.8, look[0] + mix(home(tall), -0.08, ease(u / 0.12)));
    if (u < 2.4) return look[0] + (tall ? -0.4 : 1.4) + 14 * ease((u - 1.8) / 0.15);
    return LAST + (tall ? -1.2 : -3.1);
  }
  const slip = (u) => SLIPS.reduce((sum, at) => sum + 1.7 * exp(-(((u - at) / 0.02) ** 2)), 0);
  const out = (wide) => wide / 2 + 1.7; // so far from the middle nobody sees him
  function dogGoal(u, look, tall, wide) {
    if (u >= CAUGHT) return LAST + (tall ? 0.26 : 0.3);
    // he waits a little way up until somebody comes by, and after his last try he stays behind
    return max(WAITS, look[0] + (tall ? 0.5 : 0.3)) - slip(u) - (out(wide) + 0.4) * ease((u - 3.785) / 0.05);
  }
  function trail(who, hits, u) {
    for (const hit of hits) {
      const wet = hit.at[0] > 97 && hit.at[0] < 176;
      if (hit.tail) {
        if (who === fox) loose.fire(hit.at, 0.8 + min(1, hit.power / 14), 7);
        else if (me.catches < 0.02) {
          loose.ember(hit.at, 1, 5);
          noise('spark');
        }
        loose.snow(hit.at, [-1.2 * who.side, 0, 0.3], 0.9, 4);
      } else {
        loose.snow(hit.at, [-hit.power * 0.22 * who.side, 0, 0.4], hit.foot < 2 ? 0.9 : 0.7, 4);
        if (!wet)
          me.prints.push([
            hit.at[0],
            ground(hit.at[0], hit.at[2]) + 0.012,
            hit.at[2],
            who === fox ? 0.06 : 0.075,
          ]);
        if (me.prints.length > 80) me.prints.shift();
      }
    }
    return u;
  }
  // whoever is far behind comes in from the edge of the picture
  const closer = (who, goal, most) => {
    if (abs(goal - who.x) > most) who.x = goal - most * Math.sign(goal - who.x);
  };
  me.jump = (s, look, tall, dawn, wide) => {
    const { u, t } = s;
    was = u;
    me.catches = u >= CAUGHT ? 1 : 0;
    me.lap = 0;
    ran = 9;
    const how = { still: true, clock: t, depth: u > 2.4 ? -0.95 : u > 1.08 ? FLOE.z : 0 };
    if (dawn < 0.2 && u < 0.2) fox.x = tall ? -12.3 : -16.2;
    else fox.step(0, foxGoal(u, look, tall), how);
    dog.step(0, dogGoal(u, look, tall, wide), { still: true, clock: t });
    // a picture from the way shows somebody who runs, not somebody who waits
    const on = (u > 0.05 && u < LEAP[0]) || (u > 1.2 && u < 1.9);
    if (on) Object.assign(fox, { v: 11, going: 1, x: fox.x - 1.1 });
    if (u > 3.1 && u < CAUGHT - 0.04) Object.assign(dog, { v: 8, going: 1, x: dog.x - 0.9 });
    me.prints.length = 0;
    for (const who of [fox, dog])
      for (let i = 26; i > 0; i--) {
        const x = who.x - i * 0.36 - 0.2,
          z = 0.07 * (i % 2 ? 1 : -1);
        if (u < 1 || u > 3) me.prints.push([x, ground(x, z) + 0.012, z, who === fox ? 0.06 : 0.075]);
      }
  };
  me.step = (s, dt, look, tall, dawn, wide) => {
    const { u, t } = s;
    // the fox
    const k = (u - LEAP[0]) / (LEAP[1] - LEAP[0]);
    me.leap = clip(k);
    const flies = k > 0 && k < 1;
    if (flies) {
      fox.step(dt, 0, { leap: leapAt(k), clock: t });
      if (dt) loose.fire(fox.end(), 0.7, 3);
    } else {
      const how = { clock: t, look: 1, depth: u > 2.4 ? -0.95 : u > 1.08 ? FLOE.z : 0 };
      if (dawn < OPENING.from + OPENING.run && u < 0.1) {
        const a = clip((dawn - OPENING.from) / OPENING.run);
        how.led = mix(tall ? -12.3 : -16.2, home(tall), 1 - (1 - a) ** 1.35);
      }
      const goal = foxGoal(u, look, tall);
      if (u < LEAP[0] && (dawn > OPENING.over || u > 0.1)) closer(fox, goal, 9);
      me.late = fox.x - goal;
      // where nobody sees it he takes a short cut
      if (abs(goal - fox.x) > 24 || (u > 0.74 && u < 1.12) || (u > 2.5 && u < 3.7))
        fox.step(dt, goal, { ...how, still: true });
      else fox.step(dt, goal, how);
    }
    // he is in the water a little before the leap is over
    const now = (was - LEAP[0]) / (LEAP[1] - LEAP[0]),
      WET = 0.86;
    if ((k - WET) * (now - WET) < 0 && abs(k - now) < 1.5) {
      const { x, z } = leapAt(0.93);
      loose.drops([x - 0.5, 0.1, z], 0.9, 6.5, w.how.drops);
      loose.bubbles([x + 0.5, -2.2, z - 3], 1.1, 26);
      pool.ring(x - 0.5, z, 1);
      noise('splash');
    }
    me.foxSeen = u < LEAP[1] || (u > 1.12 && u < 1.96) || u > 3.7;
    // the dog
    me.dogSeen = u > 2.86;
    if (!me.dogSeen) me.catches = 0;
    if (me.dogSeen) {
      // every slip strikes a bigger spark than the one before
      SLIPS.forEach((at, i) => {
        if (was < at && u >= at && u - was < 0.3) {
          w.tries.go(i);
          loose.fire(dog.end(), 0.5 + 0.16 * i, 5 + 4 * i, 1);
          noise('spark');
        }
      });
      if (u >= CAUGHT) {
        ran += dt;
        if (me.catches === 0) {
          ran = 0;
          noise('catch');
          w.tries.go(4);
        }
        me.catches = min(1, max(me.catches, 0.001, ran / 2.1));
      } else {
        ran = 9;
        if (u < 3.84) me.catches = max(0, me.catches - dt / 0.5);
      }
      dog.limp += ((me.catches > 0.02 ? 0 : 1) - dog.limp) * (1 - exp(-dt * 5));
      dog.lift = 1.7 * ease((me.catches - 0.4) / 0.4) * (1 - dog.going) + 0.18 * dog.limp;
      dog.sway = me.catches > 0.5 ? 1.6 * sin(t * 9) * (1 - dog.going) : 0.5 * sin(t * 2.2);
      const how = { clock: t, look: 1 },
        end = dogGoal(u, look, tall, wide);
      if (u < CAUGHT) closer(dog, end, out(wide) + 1.4);
      if (u < 3.79) me.late = 0.8 * (dog.x - end - slip(u));
      // the run of the fox, once more, and this time it is his
      if (u >= CAUGHT && ran < RUN)
        how.led = mix(look[0] - out(wide), end, 1 - (1 - min(1, (ran + 0.02) / RUN)) ** 1.35);
      if (me.lap > 0) {
        // once more round: out to the right, and in again from the left
        me.lap = max(0, me.lap - dt);
        const a = 1 - me.lap / 2.6;
        how.led = a < 0.36 ? end + 9 * (a / 0.36) ** 1.6 : end - 11 * (1 - ((a - 0.36) / 0.64) ** 0.8);
      }
      dog.step(dt, end, how);
      if (me.catches > 0.01) {
        due += dt * (dog.going > 0.4 ? 46 : 20);
        for (; due > 1; due--) loose.fire(dog.end(), 0.75, 1, floor(due * 7 + t * 31) % 2);
      }
    }
    was = u;
    trail(fox, me.foxSeen ? fox.hits : [], u);
    trail(dog, me.dogSeen ? dog.hits : [], u);
  };
  me.round = () => {
    if (me.catches >= 1 && !me.lap) me.lap = 2.6;
  };
  me.since = () => ran;
  return me;
}
