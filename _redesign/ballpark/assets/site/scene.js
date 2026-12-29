/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game moves down from the roof, past the mound and dugout,
// to the line score. The captions always remain in the document.
import { journey } from './journey.js';
import { loaded } from './faces.js';
import { painted } from './surface.js';
import { place, min, max, sin, cos, ease } from './paintbox.js';
import { grounds, gold } from './grounds.js';
import { ball, fastball } from './pitch.js';
import { marquee } from './sign.js';
import { dugout, mitt } from './dugout.js';
import { innings, salute, burst } from './innings.js';

const narrow = matchMedia('(max-width:47.5rem), (max-aspect-ratio:82/100)');
const sounds = ['release', 'spin', 'crack', 'clack', 'salute'];
const events = sounds.map(() => ({ time: -12, count: 0 }));

function size(s) {
  s.field?.release();
  s.letters?.release();
  s.field = grounds(s);
  s.letters = null;
}

function trigger(s, i) {
  const e = events[i];
  e.time = s.t;
  e.count++;
}
function age(s, i) {
  const e = events[i];
  if (s.calm || s.held) return e.count % 2 ? [0.47, 0.34, 0.53, 3, 0.61][i] : 12;
  return s.t - e.time;
}
function first(s, c, t, k) {
  const moment = age(s, 0),
    side = events[0].count % 2 ? 1 : -1;
  if (!s.letters || s.boardSize !== k) {
    s.letters?.release();
    s.letters = marquee(s, k);
    s.boardSize = k;
  }
  s.letters(c, t);
  burst(c, -309 * side, -183, 177, moment * 0.96, gold, s.low ? 22 : 46);
  place(c, 0, 255, 0, 1, () => fastball(c, 1, moment, side, t));
}

function mound(s, c, t) {
  const e = events[1],
    ageNow = age(s, 1);
  const rise = ease(ageNow * 2.3) * (1 - ease((ageNow - 0.5) * 1.84));
  const phase = e.count * 0.97 + 0.84 * t + ease(ageNow * 0.68) * 12.566;
  place(c, -56, 105 + rise * 22, -0.27 + 0.065 * sin(t * 2), 1.25, () => mitt(c));
  ball(c, 52 + 38 * cos(t) * rise, -82 - 48 * rise + sin(t * 2) * 15, 126 + 32 * rise, phase, 0.4);
}
function draw(s) {
  const { c, t, H } = s;
  const moving = narrow.matches;
  s.field(c, t, s.u);
  const view = (i, paint) => {
    const f = s.frame(i);
    const y = f.y + (moving || !i ? f.top - s.scroll : 0);
    const height = max(104, min(f.h, H));
    const k = i ? min(f.w / 703, height / 612) : min(f.w / 1090, height / 731);
    const r = i ? 337 * k : 410 * k;
    if (y + r < 0 || y - r > H || (!moving && i && s.at(i) === 0)) return;
    const opacity = moving ? 1 : i ? s.at(i) : 1 - ease(s.u);
    if (opacity <= 0.001) return;
    c.globalAlpha = opacity;
    const slide = !moving && i ? (s.u - i) * H * 0.18 : 0;
    place(c, f.x, y - (i ? 0 : 52 * k) - slide, 0, k, () => paint(s, c, t, k));
  };
  view(0, first);
  view(1, mound);
  view(2, (_s, c) => dugout(c, s, age(s, 2), events[2].count));
  view(3, (_s, c) => innings(c, t, age(s, 3), events[3].count));
  view(4, (_s, c) => salute(c, t, age(s, 4), events[4].count, s.low));
  c.globalAlpha = 1;
}

await Promise.all([painted(), loaded]);
journey({
  topInset: 56,
  size,
  draw,
  density: 1.92,
  pixels: 2240000,
  settle: 0,
  still(s) {
    s.t = 3.14;
  },
  tap(s, x, y, i) {
    trigger(s, i);
    document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
  },
  change(s) {
    trigger(s, 2);
  },
});
