/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A festival on the river. One stretch of bank melts into the next as the page drifts downstream.
import { journey } from './journey.js';
import { min, max, mix, place, ease } from './paintbox.js';
import { parade } from './procession.js';
import { banks } from './village.js';
import { river } from './river.js';
import { lamps, festival } from './sky.js';
import { cords } from './name.js';
import { regatta } from './regatta.js';
import { tiger } from './tiger.js';
import { phoenix } from './phoenix.js';
import { lotus } from './lotus.js';

const town = banks(),
  reflect = river(),
  flight = festival(),
  barge = regatta(),
  cat = tiger(),
  bird = phoenix(),
  blossom = lotus();
const names = ['dragon', 'barge', 'tiger', 'phoenix', 'lotus'];
// Each puppet has a frame and a height at which it meets the water.
const puppets = [null, barge, cat, bird, blossom];
const frame = [null, [960, 709, 283], [957, 746, 357], [984, 794, 377], [878, 736, 220]];
const size = (i, b) => (i ? min(b.w / frame[i][0], b.h / frame[i][1]) : 1);
const depth = (i, b) => (i ? size(i, b) * frame[i][2] : b.h * 0.504);
const over = (s, b) => b.w < s.W * 0.7;
const center = (s, b) => (over(s, b) ? min(s.H * 0.5, b.y) : b.y);
let wake = -8,
  lit = false,
  from = 0;
function breathe(s) {
  const age = s.t - wake;
  return s.calm ? (lit ? 0.94 : 0) : mix(from, 1, ease(age / 0.23)) * ease((3.5 - age) / 1.7);
}
function dragon(s, b, t) {
  const fire = breathe(s);
  const room = cords(s, b.w, b.h, t, fire);
  place(s.c, 0, (room - b.h) * 0.5, 0, 1, () => parade(s.c, b.w, room, t, fire));
}
function scene(s, i, y, t) {
  const b = s.frame(i);
  place(s.c, b.x, y, 0, size(i, b), () => {
    if (i) puppets[i].draw(s, t);
    else dragon(s, b, t);
  });
}
function offset(s, b) {
  const sticky = over(s, b);
  if (!sticky) return b.top - s.scroll;
  return b.top > s.scroll ? b.top - s.scroll : min(0, b.end - s.scroll);
}
function draw(s) {
  const { c, H, u } = s;
  const a = Math.floor(u),
    b = min(4, a + 1);
  const line = (i) => center(s, s.frame(i)) + depth(i, s.frame(i));
  const water = Math.round(min(H * 0.89, max(H * 0.31, mix(line(a), line(b), u - a))));
  const t = s.calm ? 1 : s.t;
  reflect.sample(s, water, t);
  town(s, water, t);
  lamps(s, water, t);
  flight.draw(s, t);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < names.length; i++) {
      const f = s.frame(i);
      const shift = offset(s, f);
      const alpha = ease(1.4 - Math.abs(shift / H) * 1.7);
      if (!alpha) continue;
      const y = center(s, f) + shift;
      if (y + f.h * 0.69 < 0 || y - f.h * 0.69 > H) continue;
      const arriving = y + depth(i, f) > water + 1;
      if (arriving !== !!pass) continue;
      c.save();
      c.globalAlpha *= alpha;
      scene(s, i, y, t);
      c.restore();
    }
    if (!pass) reflect(s, water, t);
  }
}
function tap(s, x, y, i) {
  if (i === 0) {
    from = breathe(s);
    wake = s.t;
    lit = !lit;
  } else puppets[i]?.tap(s);
  // At a tall stop the scene may have settled alongside the words.
  // A keyboard action still sends its sparks up from the puppet.
  const b = s.frame(i);
  if (x === b.x && y === b.top + b.y - s.scroll) y = center(s, b) + offset(s, b);
  flight.light(s, x, y, i);
  document.dispatchEvent(new CustomEvent('noise', { detail: names[i] }));
}
journey({
  topInset: 56,
  draw,
  tap,
  pixels: 2030000,
  change(s, d) {
    flight.clear(1);
    barge.change(s, d);
  },
  prepare(s, next) {
    puppets[next].prepare?.();
  },
});
