/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places for the camera tools: ?u=3 opens the page at the fourth of these, already happening.
import { ask, root } from './page.js';
import { w } from './world.js';
import { apps } from './apps.js';
import { go } from './hands.js';
import { jump } from './sky/hours.js';
import { weather } from './sky/weather.js';

// Each photograph visits a real stop, at a different time of day.
const STOPS = [null, 'about', 'work', 'studio', 'posts', 'links'];
const HOURS = [9.7, 17.6, 11, 13.4, 15, 20.9];
export function to(u) {
  Object.assign(w, { flow: false, near: null, from: null, pack: 0, flash: 0, struck: 0, fly: 1 });
  root.classList.remove('near');
  weather('clear', true);
  w.hall.own.length = 0;
  const at = Math.min(STOPS.length - 1, Math.max(0, Math.floor(u)));
  w.hour = HOURS[at];
  go(STOPS[at], true);
  if (STOPS[at] === 'links') weather('rain', true);
  jump();
}

export function forCameras() {
  window.world = Object.assign(w, { to, apps });
  window.photograph = (u, warm = 30) => {
    const long = to(u) ?? Math.max(warm, 40);
    w.run(long);
    if (w.struck) w.flash = w.struck;
    w.hall.lit.forEach((_, i) => {
      w.hall.lit[i] = w.wanted(i) ? 1 : 0;
    });
    w.draw();
    w.draw();
    return [w.look.tris, w.look.calls];
  };
  if (ask('u') === null) return;
  console.log('parts', window.photograph(+ask('u') || 0, +(ask('warm') || 30)).join());
  document.title += ' ready';
}
