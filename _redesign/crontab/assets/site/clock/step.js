/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of the whole clock, and the same step for everything that hangs on it.
import { clamp, mix, smooth } from '../kit/shape.js';
import { fall } from '../jobs/set.js';
import '../jobs/tinkerer.js';
import '../jobs/stage.js';
import '../jobs/speaker.js';
import '../jobs/writer.js';
import '../jobs/post.js';
import { light } from './daylight.js';
import { turnHands, turnSeconds } from './dials.js';
import { it } from './it.js';
import { key } from './moon.js';
import { ride } from './name.js';
import { HOUR, pinned, still, w } from './page.js';
import { roof, strike } from './roof.js';
import { cue, lightStage, once, turnDoors } from './rooms.js';
import { mood, play } from './sound.js';
import { clock, first, jobAt } from './time.js';
import { place, shoot } from './tour.js';
import { lay } from './words.js';
import { cam, look, scene } from './workshop.js';
import { dropWheel, turnWorks } from './works.js';

const last = { scroll: 0, idle: 0, tick: -1, minute: -1, extra: 0, stop: -1, crashed: false };

// where the page is; left between two jobs, it drops into the nearest, like a detent
function follow(dt) {
  if (scrollY !== last.scroll) Object.assign(last, { scroll: scrollY, idle: 0 });
  else last.idle += dt;
  let to = place();
  if (last.idle > 0.4 && it.pin == null) to = Math.round(to);
  const was = it.u;
  const way = to - it.u;
  const most = Math.max(1.5, Math.abs(way) * 1.6) * dt;
  it.u = it.seen < -1 || still ? to : it.u + clamp(way * Math.min(1, dt * 5), -most, most);
  // A cut starts at rest. A jump is not a fling past the target door.
  it.vu = still || pinned || it.seen < -1 ? 0 : (it.u - was) / Math.max(dt, 0.001);
  it.seen = it.u;
  const stop = Math.round(it.u);
  if (stop !== last.stop) mood((last.stop = stop));
}
// it strikes the hour of a job when it comes to one, and once at every full minute
function strikes(at, now) {
  if (at && at !== it.struck) {
    it.struck = at;
    strike(((new Date(jobAt(at)).getHours() + 11) % 12) + 1);
  }
  if (!at && Math.abs(it.u - it.struck) > 0.4) it.struck = 0;
  const minute = Math.floor(now / 6e4);
  if (minute === last.minute) return;
  if (last.minute > 0 && !pinned) {
    strike(1);
    if (it.u < 0.3) Object.assign(it, { cue: (it.cue + 1) % 5, cueT: 0 });
  }
  last.minute = minute;
}
// blind: nothing is drawn, only moved on
export function step(dt, blind, elapsed = dt) {
  const fresh = it.seen < -1;
  w.t += dt;
  w.time.value = w.t;
  look.time += dt;
  follow(Math.min(0.6, elapsed));
  const now = clock();
  const next = first();
  const shown = it.u < 1 ? mix(now, next, smooth(0, 1, it.u)) : next + (it.u - 1) * HOUR;
  const stop = Math.round(it.u);
  const at = it.u > 0.5 && Math.abs(it.u - stop) < 0.06 ? stop : 0;
  it.chaos = Math.max(0, it.chaos - dt * 0.34);
  it.parade = Math.max(0, it.parade - dt);
  it.power = Math.max(0.04, it.power - dt * 0.003);
  it.flash *= Math.exp(-dt * 7);
  turnHands(dt, shown, { fresh, at, free: Math.abs(it.vu) < 0.05 });
  const tick = Math.floor((now / 1000) % 60);
  if (tick !== last.tick) play(tick % 2 ? 'tock' : 'tick');
  last.tick = tick;
  last.extra += dt * clamp(Math.abs(it.vu) * 40 + it.chaos * 60 + (it.parade > 0 ? 8 : 0), 0, 46);
  turnWorks(turnSeconds(now), last.extra);
  strikes(at, now);
  light(shown);
  cue(dt);
  turnDoors(dt, fresh || elapsed > 0.26 || (still && blind === undefined));
  last.crashed = once(last.crashed);
  lightStage(dt);
  fall(dt);
  dropWheel(dt);
  ride(dt);
  roof(dt, it.u < 0.5);
  key.rotation.z += (it.keyTo - key.rotation.z) * Math.min(1, dt * 7);
  look.lens.haze = it.flash * 0.55;
  shoot(dt);
  if (blind) return;
  scene.updateMatrixWorld();
  lay();
  look.render(scene, cam);
}
