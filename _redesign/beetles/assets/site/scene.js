/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cross a lined cabinet from drawer to drawer. An insect and its label always scroll together.
import { journey } from './journey.js';
import { whenVisible, whenIdle } from './visible.js';
import { min, place } from './paintbox.js';
import { velvet } from './cabinet.js';
import { lid } from './cover.js';
import { duel } from './duel.js';
import { study } from './study.js';
import { glass } from './glass.js';
import { departure } from './flight.js';
import { prepare, portrait } from './beetle.js';

await Promise.all([document.fonts.load('180px "Marcellus SC"'), document.fonts.load('800 43px "Alegreya"')]);
await whenVisible();
const backing = velvet(),
  make = [lid, duel, study, glass, departure],
  art = [];
const sizes = [null, [840, 688], [850, 646], [856, 676], null];
const get = (i) => (art[i] ??= make[i]());
const sounds = ['lift', 'spar', 'lift', 'turn', 'fly'];
function center(s, b) {
  const fixed = b.w < s.W * 0.65;
  const drift = b.top > s.scroll ? b.top - s.scroll : min(0, b.end - s.scroll);
  return fixed ? min(s.H * 0.5, b.y) + drift : b.y + b.top - s.scroll;
}
function scale(i, b) {
  const box = sizes[i];
  return box ? min(b.w / box[0], b.h / box[1]) : 1;
}
function start(s, i, x, y) {
  const b = s.frame(i);
  const k = scale(i, b);
  // Pressing the caption advances through the whole drawer. A direct
  // tap can choose a specimen, even while the label scrolls beside it.
  const caption = x === b.x && y === b.top + b.y - s.scroll;
  get(i).tap(s, caption ? null : (x - b.x) / k, caption ? null : (y - center(s, b)) / k);
  document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
}
function draw(s) {
  backing.draw(s);
  for (let i = 0; i < s.frames.length; i++) {
    const b = s.frame(i);
    const y = center(s, b);
    // Leave enough room for the tips of outspread wings without
    // preparing the next tray while it is still offscreen.
    const buffer = b.h * (i === 0 ? 0.54 : i === 4 ? 0.52 : 0.5);
    if (y + buffer < 0 || y - buffer > s.H) continue;
    place(s.c, b.x, y, 0, scale(i, b), () => get(i).draw(s, b.w, b.h));
  }
}
const page = journey({
  size: backing.fit,
  draw,
  pixels: 2240000,
  // A long jump can skip entire drawers. Make one directly ahead.
  prepare(s, next) {
    get(next);
    // Leave a frame between species, and stop if the visitor has moved on.
    const colours =
      next === 1
        ? ['ruby', 'lapis']
        : next === 2
          ? ['pool', 'honey']
          : next === 3
            ? ['honey', 'jade', 'ruby', 'lapis', 'pool']
            : [];
    function tint(index) {
      if (index >= colours.length) return;
      whenIdle(() => {
        if (s.i !== next - 1 || s.u !== s.i) return;
        if (next === 3) portrait(colours[index]);
        else prepare(colours[index]);
        tint(index + 1);
      });
    }
    tint(0);
  },
  tap: (s, x, y, i) => start(s, i, x, y),
  change: (s, d) => art[2]?.change(s, d),
});
document.querySelector('[data-spread]')?.addEventListener('click', () => page?.act((s) => start(s, 2, 0, 0)));
