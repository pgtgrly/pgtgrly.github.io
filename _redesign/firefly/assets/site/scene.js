/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A walk through the paddy fields after sunset.
import { journey } from './journey.js';
import { loaded } from './faces.js';
import { painted } from './surface.js';
import { place, min, max, ease } from './paintbox.js';
import { terraces } from './terraces.js';
import { swarm } from './pulse.js';
import { frog } from './frog.js';
import { jar } from './jar.js';
import { flower } from './bloom.js';
import { moth } from './moon.js';

const narrow = matchMedia('(max-width:47.5rem), (max-aspect-ratio:82/100)');
const notices = ['scatter', 'pluck', 'cork', 'bloom', 'flutter'];
const taps = notices.map(() => ({ count: 0, when: -20 }));
const moments = [0.43, 0.43, 0.88, 1.16, 0.94];
const score = (s, i) => {
  const hit = taps[i];
  return s.calm || s.held ? (hit.count % 2 ? moments[i] : 20) : s.t - hit.when;
};
function tap(s, i) {
  const hit = taps[i];
  hit.count++;
  hit.when = s.t;
}
function size(s) {
  s.field?.release();
  s.cache?.forEach((view) => view?.release());
  s.field = terraces(s);
  s.cache = [];
}
function scale(s, i) {
  const f = s.frame(i);
  return min(f.w / 760, max(98, min(f.h, s.H)) / 555);
}
function prepare(s, i) {
  if (s.cache[i]) return;
  if (!i) s.cache[0] = swarm(s, s.frame(0));
  if (i === 3) s.cache[3] = flower(s, scale(s, 3));
  if (i === 4) s.cache[4] = moth(s, scale(s, 4));
}
function draw(s) {
  const { c, t, H } = s,
    y = s.scroll;
  const moving = narrow.matches;
  s.field(c, ease(s.u));
  for (let i = 0; i < 5; i++) {
    const f = s.frame(i);
    const mid = f.y + (moving || !i ? f.top - y : 0);
    const k = i ? scale(s, i) : 1;
    const r = i ? 314 * k : f.h * 0.61;
    if (mid + r < 0 || mid - r > H) continue;
    const alpha = moving ? 1 : i ? s.at(i) : 1 - ease(s.u);
    if (alpha <= 0.0001) continue;
    c.globalAlpha = alpha;
    prepare(s, i);
    const dt = score(s, i);
    const rise = moving || !i ? 0 : (s.u - i) * H * 0.16;
    place(c, f.x, mid - rise, 0, k, () => {
      if (i === 1) frog(c, t, dt);
      else if (i === 2) jar(c, t, s.app, dt);
      else s.cache[i](c, t, dt);
    });
  }
  // A distant field guide shouldn't retain a whole illustrated alphabet.
  // The next close-up is prepared only on devices with the memory for it.
  for (const i of [0, 3, 4]) {
    if (s.cache[i] && Math.abs(s.u - i) > 1.6) {
      s.cache[i].release();
      s.cache[i] = null;
    }
  }
}
await Promise.all([painted(), loaded]);
journey({
  topInset: 59,
  size,
  draw,
  prepare,
  density: 1.92,
  pixels: 2100000,
  settle: 0,
  still(s) {
    s.t = 5.42;
  },
  tap(s, x, y, i) {
    tap(s, i);
    document.dispatchEvent(new CustomEvent('noise', { detail: notices[i] }));
  },
  change(s) {
    tap(s, 2);
  },
});
