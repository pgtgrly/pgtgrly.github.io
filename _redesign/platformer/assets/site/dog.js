/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch: a few steps behind Botch all day, unless something has to be drawn.
import { clamp, mix } from './kit/shape.js';
import { still } from './page.js';
import { hero, dog, L, Z, G } from './stage.js';
import { A } from './runner.js';
import { trail, forget, mark, along, footing } from './trail.js';
import { leap, heightAt, stool, chase, round } from './errands.js';
const { abs, max, min, hypot } = Math;

const POSE = { run: 'run', up: 'leap', down: 'fall', swing: 'leap', climb: 'climb' };
let s = 0, // how far along Botch's way he is
  calm = 0, // for how long nothing has happened
  errand = null,
  zone = -1;
const next = [];

// asks him to do something. The things he is asked are done in turn; `now` goes before everything else
export const ask = (job, now) => (now ? next.unshift(job) : next.push(job));
export const busy = () => !!errand || next.length > 0;
export const free = () => {
  errand = null;
  next.length = 0;
  Object.assign(dog, { spin: 0, stub: true, stand: null });
};
G.ask = ask;
G.around = (...way) => ask(() => round(...way), true);
G.fetch = (ball) => ask(() => chase(ball), true);

// the ground under a place, or null
const ground = (x, y) => {
  let best = null;
  for (const l of L.ledges.concat(Z[A.i].ledges)) {
    const h = l.has(x) ? l.at(x) : null;
    if (h != null && h < y + 0.3 && (best == null || h > best)) best = h;
  }
  return best;
};
// where he waits when there is no way behind them yet: next to Botch, on something that holds
export const beside = () => {
  const level = ground(hero.x, hero.y) ?? hero.y;
  let at = [hero.x - 0.6 * hero.face, level];
  // as near as he can without standing in front of him, behind him rather than before him
  for (const far of [0.75, 1.05, 1.35])
    for (const side of [-1, 1]) {
      const x = hero.x + side * hero.face * far * dog.hs,
        y = ground(x, level + 1);
      if (y != null && abs(y - level) < 1.3 && (side < 0 || far < 1.3)) at = [x, y];
    }
  forget();
  [dog.x, dog.y] = at;
  dog.z = heightAt(dog.x, dog.y);
  dog.face = Math.sign(hero.x - dog.x) || 1;
  dog.pose = 'sit';
  dog.J = null;
  dog.torn = dog.tear = hero.tear;
  calm = 2;
};

const follow = (dt) => {
  mark();
  if (trail.length < 0.5) {
    s = 0;
    if (hypot(hero.x - dog.x, hero.y - dog.y) > 3.5 * dog.hs) return beside();
  }
  const run = abs(hero.v) > 0.7 || A.on === null,
    want = footing(max(0, trail.length - (run ? 1.75 : 1.3) * dog.hs)),
    here = along(s);
  if (!here) return;
  let v = clamp((want - s) * 7, 0, 24);
  if (here.air) v = max(v, 6);
  s = min(trail.length, s + v * dt);
  if (v < 0.3) return rest(dt);
  const p = along(s);
  calm = 0;
  if (abs(p.x - dog.x) > 0.004) dog.face = Math.sign(p.x - dog.x);
  const k = 1 - Math.exp(-dt * 30);
  dog.x = mix(dog.x, p.x, k);
  dog.y = mix(dog.y, p.y, k);
  dog.pose = POSE[p.pose] ?? 'run';
  dog.v = v * dog.face;
};
const rest = (dt) => {
  calm += dt;
  dog.v = 0;
  if (hypot(hero.x - dog.x, hero.y - dog.y) > 0.4) dog.face = Math.sign(hero.x - dog.x) || dog.face;
  dog.pose = calm < 0.8 ? 'stand' : calm < 9 ? 'sit' : 'lie';
};
// back to Botch after an errand, to the nearest place behind him that can be stood on
function* back() {
  mark();
  s = footing(max(0, trail.length - 1.3 * dog.hs));
  const p = along(s);
  dog.stub = true;
  if (p) yield* leap(p.x, p.y, 1.1);
}

export const doing = (dt) => {
  if (still) {
    if (zone !== A.i || hypot(hero.x - dog.x, hero.y - dog.y) > 4) beside();
    zone = A.i;
  } else if (abs(hero.x - dog.x) > (errand ? 30 : 17) || (hero.shown < 0.5 && zone !== A.i)) {
    // the page has gone far ahead: he is simply there too
    free();
    beside();
    s = 0;
    zone = A.i;
  } else if (errand || next.length) {
    errand ??= next.shift()();
    calm = 0;
    if (errand.next().done)
      errand = next.length || errand.home ? null : Object.assign(back(), { home: true });
  } else {
    zone = A.i;
    follow(dt);
  }
  dog.shown = errand ? 1 : hero.shown;
  dog.tear = Z[A.i].tear?.(dog.x) ?? (A.i === 0 ? 0 : 1);
  dog.z += (heightAt(dog.x, dog.y) - 0.006 - dog.z) * (still ? 1 : min(1, dt * 14));
  dog.lift = dog.pose === 'leap' || dog.pose === 'fall' ? 1 : 0;
  dog.look2 = [clamp((hero.x - dog.x) / 2, -1, 1), clamp((hero.y - dog.y) / 2.5, -1, 1)];
  dog.step(dt);
  stool();
};
