/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drifting through a continuous channel. Air travels up, the reader travels down.
import { journey } from './journey.js';
import { whenIdle, whenVisible } from './visible.js';
import { place, ease, min } from './paintbox.js';
import { channel } from './lagoon.js';
import { nameplate } from './reef-title.js';
import { nursery } from './nursery.js';
import { clam } from './clam.js';
import { field } from './eels.js';
import { shelterFish } from './anemone.js';
import { manta } from './manta.js';

await document.fonts.load('800 268px "Baloo Bhai 2"');
await whenVisible();
const water = channel(),
  lettering = nameplate(),
  garden = nursery();
const make = [null, clam, field, shelterFish, manta],
  art = [];
const get = (i) => (art[i] ??= make[i]());
const sounds = ['grow', 'open', 'dive', 'dive', 'bank'];
const sizes = [null, [987, 728], [951, 694], [954, 714], [973, 623]];
function shallows(s) {
  const b = s.frame(0);
  const tr = b.top - s.scroll;
  if (s.u < 0.93) {
    s.c.save();
    const dissolve = ease(s.u / 0.93);
    s.c.globalAlpha = 1 - dissolve;
    garden.draw(s, b.y + b.h * 0.5 + tr, s.frame(1).top + s.H * dissolve * 0.27);
    s.c.restore();
  }
  if (b.y + tr + b.h > 0) {
    place(s.c, b.x, b.y + tr, 0, 1, () => lettering(s, b.w, b.h));
  }
}
function scale(i, b) {
  const [w, h] = sizes[i];
  return min(b.w / w, b.h / h);
}
// Keep the surrounding water and wildlife still when the reader
// changes an app or activates a drawing under reduced motion.
let still;
function draw(state) {
  const s = state.calm ? (still ??= Object.create(state, { t: { value: 0.84 } })) : state;
  water.draw(s);
  shallows(s);
  for (let i = 1; i < make.length; i++) {
    const b = s.frame(i),
      fixed = b.w < s.W * 0.65;
    const drift = b.top > s.scroll ? b.top - s.scroll : min(0, b.end - s.scroll);
    const y = fixed ? min(s.H * 0.5, b.y) + drift : b.y + b.top - s.scroll;
    const k = scale(i, b),
      reach = k * sizes[i][1];
    if (y + 0.83 * reach < 0 || y - 0.71 * reach > s.H || drift <= -s.H || drift >= s.H) continue;
    // The last shadow of a limestone ledge dissolves into the channel.
    const fade = 1 - ease((Math.abs(drift) / s.H - 0.56) / 0.39);
    if (!fade) continue;
    place(s.c, b.x, y, 0, k, () => {
      s.c.globalAlpha *= fade;
      get(i).draw(s);
    });
  }
  water.near(s);
}
function tap(s, x, y, i) {
  if (i === 0) garden.grow(s, x, y);
  else {
    const b = s.frame(i);
    get(i).tap(s, (x - b.x) / scale(i, b));
  }
  document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
}
journey({
  topInset: 56,
  draw,
  tap,
  pixels: 2110000,
  change: (s, d) => art[1]?.change(s, d),
  prepare(s, next) {
    // Prepare the next shelf one piece at a time, between frames.
    const parts = get(next).pieces;
    function piece(j) {
      if (!parts || j >= parts.length) return;
      if (s.u !== next - 1) return;
      parts[j].prepare();
      if (j + 1 < parts.length) whenIdle(() => piece(j + 1));
    }
    piece(0);
  },
});
