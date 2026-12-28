/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One set of books, two sets of covers. Rebind the set that is behind
// the shelves, then bring it forward as the other volumes fly away.
import { state } from './state.js';
import { apps } from './apps.js';
import { clamp } from './kit/shape.js';
import { XE } from './light.js';
import { stamp } from './binding.js';
import { Pic } from './pics.js';
import { still, pin } from './main.js';
import { P, ans, flock } from './room.js';
import { sound } from './noises.js';

const studio = P.pics[2],
  { b: disc } = studio.where;
const cases = [];
const turn = { leg: null, p: 0, d: 1, alt: false };

export function otherSide() {
  if (!apps.app || apps.app.spell?.length) return;
  turn.alt = !turn.alt;
  turn.d = turn.alt ? 1 : -1;
  state.dirty = true;
  sound.play('slide');
}
apps.on(({ d }) => {
  turn.alt = false;
  turn.d = d;
  state.dirty = true;
});
function binding() {
  const app = apps.app;
  if (!app || app.spell?.length) return studio;
  const hit = cases.find((p) => p.app === app && p.alt === turn.alt);
  if (hit) return hit;
  const size = disc.s * 1.035;
  let pic = cases.find((p) => p !== P.pics[2]);
  if (!pic) {
    pic = new Pic(2, studio.on, disc.x - size / 2, disc.y - size / 2, size, size, studio.k);
    cases.push(pic);
  }
  // Only the two texture uniforms change between non-word apps. The
  // books' sizes, spaces, wave phases and flight paths are identical.
  Object.assign(pic, {
    key: 'cover',
    slots: studio.slots,
    at: studio.at,
    wave: studio.wave,
    app,
    alt: turn.alt,
  });
  return pic.paint((g) => stamp(g, disc, app, turn.alt), false, false);
}
const wanted = (pic) =>
  !apps.app || apps.app.spell?.length ? pic === studio : pic.app === apps.app && pic.alt === turn.alt;
const how = (d) => ({
  g: [XE - 4.6, 5.6, 0.3 + disc.x],
  s: [1.8, 2.4, 2.6],
  v: [0, 5 * d, 12 * d],
  a: d,
  b: -d,
});
function land() {
  P.pics[2] = turn.leg.b;
  turn.leg = null;
}
export function shuffle(dt) {
  if (!state.ready) return false;
  const here = Math.abs(state.u - 2) < 0.12 && !ans.busy;
  if (turn.leg && (!here || !wanted(turn.leg.b))) land();
  if (!turn.leg && !wanted(P.pics[2])) {
    const to = binding();
    if (!here || still) {
      P.pics[2] = to;
      return false;
    }
    turn.leg = flock.leg(P.pics[2], to, how(turn.d));
    turn.p = 0;
    turn.at = performance.now();
  }
  if (!turn.leg) return false;
  // Let the last tap win, even if several frames were missed.
  turn.p = Math.min(1, Math.max(turn.p + dt / 0.58, pin === null ? (performance.now() - turn.at) / 580 : 0));
  if (turn.p >= 1) {
    land();
    return false;
  }
  flock.u.uP.value = clamp(turn.p * turn.p * (3 - 2 * turn.p));
  return true;
}
