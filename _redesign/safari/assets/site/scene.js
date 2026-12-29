/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four views through the field glass after a wide view of the plain.
// A small screen carries each picture above its own block of type.
import { journey } from './journey.js';
import { loaded } from './faces.js';
import { painted } from './surface.js';
import { place, min, ease, TAU } from './paintbox.js';
import { dark } from './reserve.js';
import { migration } from './sun.js';
import { plates } from './disk.js';
import { water } from './water.js';
import { rover } from './rover.js';
import { lion } from './lion.js';
import { stars } from './stars.js';

const narrow = matchMedia('(max-width:47.5rem), (max-aspect-ratio:82/100)');
const cue = ['herd', 'sip', 'splash', 'roar', 'wish'];
const views = [null, water, rover, lion, stars];
const moments = cue.map(() => ({ time: -12, turn: 0 }));
const peak = [1.1, 1.71, 0.92, 1.05, 0.87];
function mark(s, i) {
  moments[i].time = s.t;
  moments[i].turn++;
}
function age(s, i) {
  const e = moments[i];
  if (s.held || s.calm) return e.turn % 2 ? peak[i] : 12;
  return s.t - e.time;
}
function draw(s) {
  const { c, t, W, H } = s;
  const y = s.frame(0).top - s.scroll;
  c.fillStyle = dark;
  c.fillRect(0, 0, W, H);
  c.lineJoin = c.lineCap = 'round';
  if (y > -H && y < H) {
    place(c, 0, y, 0, 1, () => {
      c.globalAlpha = 1 - ease(s.u);
      s.title(c, t, age(s, 0), moments[0].turn);
    });
  }
  const small = narrow.matches;
  for (let i = 1; i < views.length; i++) {
    const f = s.frame(i);
    const opacity = small ? 1 : s.at(i);
    if (opacity <= 0.001) continue;
    const k = min(f.w / 644, f.h / 642);
    const middle = f.y + (small ? f.top - s.scroll : (i - s.u) * H * 0.17);
    if (middle - 320 * k > H || middle + 320 * k < 0) continue;
    place(c, f.x, middle, 0, k, () => {
      c.globalAlpha = opacity;
      c.drawImage(s.eye(i), -325, -325, 650, 650);
      c.beginPath();
      c.arc(0, 0, 299, 0, TAU);
      c.clip();
      views[i](c, t, age(s, i), s);
    });
  }
}
await Promise.all([painted(), loaded]);
journey({
  topInset: 56,
  draw,
  size(s) {
    s.title?.release();
    s.eye?.release();
    s.title = migration(s);
    s.eye = plates(s);
  },
  prepare(s, i) {
    s.eye(i);
  },
  settle: 0,
  density: 1.88,
  pixels: 1920000,
  still(s) {
    s.t = 2.37;
  },
  tap(s, x, y, i) {
    mark(s, i);
    document.dispatchEvent(new CustomEvent('noise', { detail: cue[i] }));
  },
  change(s) {
    mark(s, 2);
  },
});
