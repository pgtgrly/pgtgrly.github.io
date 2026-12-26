/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s bomb goes off in the library.
import { state } from './state.js';
import { mix, smooth } from './kit/shape.js';
import { before, after } from './words.js';
import { place } from './pics.js';
import { U } from './light.js';
import { apps } from './apps.js';
import { sound, tick } from './noises.js';
import { $, still } from './main.js';
import { P, flock, stops } from './room.js';
import { measure } from './panels.js';
import { stand } from './stand.js';

/* ---------- the bomb goes off in the library ---------- */
const said = $('.after');
export let lit = null,
  more = 0;
export function light() {
  if (lit != null || state.bangAt >= 0) return;
  lit = 0;
  said.textContent = 'Shh.';
  sound.play('fuse');
  $('.fuse').disabled = true;
  if (still) bang();
}
export function bang() {
  lit = null;
  state.bangAt = state.time;
  sound.play('bang');
  state.scare = 1;
  state.hop = 1;
  more = more ? 0 : 1;
  said.innerHTML =
    'Nobody tell the librarian.<span class="vh"> ' +
    (!after || after === before
      ? ''
      : more
        ? `More letters came back with the rest: ${after}.`
        : `Back to ${before}.`) +
    '</span>';
  if (state.tall) {
    measure(stops[2]);
    stand();
  }
  const c = place('E', ...P.pics[2].at);
  U.uBlast.value.set(c.x, c.y, c.z, 0);
  flock.u.uBC.value.copy(c);
  if (still) {
    flock.u.uMore.value = more;
    state.bangAt = -1;
    U.uBlast.value.w = 99;
    $('.fuse').disabled = false;
    state.dirty = true;
  }
}
$('.fuse')?.addEventListener('click', light);
// another app wants the wall: whatever was going on here is over
apps.on(() => {
  lit = null;
  if (state.bangAt >= 0) quiet();
  said.textContent = '';
  if ($('.fuse')) $('.fuse').disabled = false;
});
function quiet() {
  state.bangAt = -1;
  U.uBlast.value.w = 99;
  U.uDim.value = 1;
  flock.u.uBoom.value = 0;
  flock.u.uMore.value = more;
  $('.fuse').disabled = false;
}
export function boom(dt) {
  const w = P.pics[2].wave;
  w.x = lit != null ? 0.05 + lit * 0.09 : 0.05;
  w.y = lit != null ? 0.4 + lit * 1.6 : 0.3;
  if (lit != null) {
    lit += dt / 2.2;
    tick(state.time * (1 + lit * 3), 1);
    if (lit >= 1) bang();
  } else if (Math.abs(state.u - 2) < 0.3) tick(state.time, 0.4);
  if (state.bangAt < 0) {
    flock.u.uBoom.value = 0;
    return;
  }
  const b = state.time - state.bangAt;
  flock.u.uBoom.value = Math.max(0.001, b);
  U.uBlast.value.w = b;
  flock.u.uMore.value = more ? smooth(1.3, 1.9, b) : 1 - smooth(1.3, 1.9, b);
  U.uDim.value =
    b < 0.25
      ? 2.4 - b * 5.6
      : b < 1.6
        ? 1 * (0.88 + 0.12 * Math.sin(b * 41))
        : b < 3
          ? mix(0.5, 1, smooth(1.9, 2.9, b)) * (0.86 + 0.14 * Math.sin(b * 47) * Math.sin(b * 13))
          : 1;
  if (b > 5.6) quiet();
}
