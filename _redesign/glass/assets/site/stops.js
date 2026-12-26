/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places for the camera tools: ?u=3 opens the page at the fourth of these, already happening.
import { rng } from './kit/shape.js';
import { ask, root } from './page.js';
import { w } from './world.js';
import { apps } from './apps.js';
import { go } from './hands.js';
import { jump } from './sky/hours.js';
import { weather } from './sky/weather.js';

// a few large panes of sky
function some(n) {
  const r = rng(9),
    from = w.car.panes.filter((p) => p && !p.gone && p.g === 'sky' && p.area > 0.05),
    out = [];
  while (out.length < n && from.length) out.push(from.splice(Math.floor(r() * from.length), 1)[0]);
  return out;
}
const lift = (n) => some(n).map((p) => (w.loose.lift(p, { quiet: true }), p));

// each hands back how long to let it run, in twentieths of a second, if that matters
const STOPS = [
  () => {
    w.hour = 9.7;
  },
  () => {
    w.hour = 17.6;
    w.crew.sees(lift(w.pl.tall ? 5 : 9)[0]);
    return 70;
  },
  () => {
    w.hour = 11;
    go('work');
  },
  () => {
    w.hour = 13.4;
    go('studio');
    w.studio.light();
    return 48;
  },
  () => {
    w.hour = 20.9;
    weather('storm', true);
    w.struck = 0.9;
  },
  () => {
    w.hour = 12;
    go('studio');
    w.studio.light();
    return 150;
  },
  () => {
    w.hour = 22.5;
  },
  () => {
    w.hour = 9;
    weather('snow', true);
  },
  () => {
    w.hour = 15;
    go('posts');
  },
  () => {
    w.hour = 10;
    weather('rain', true);
    const [p] = lift(3);
    w.hall.mat.uniforms.uWet.value.set(p.x, 2.4, 0, 0.7);
  },
];
export function to(u) {
  Object.assign(w, { flow: false, near: null, from: null, pack: 0, flash: 0, struck: 0, fly: 1 });
  root.classList.remove('near');
  weather('clear', true);
  w.hall.own.length = 0;
  const long = STOPS[Math.floor(u) % STOPS.length]();
  jump();
  return long;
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
