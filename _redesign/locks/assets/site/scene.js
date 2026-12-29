/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// As the door opens the view glides inside its mechanism.
import { journey } from './journey.js';
import { ease, min, max } from './paintbox.js';
import { door } from './door.js';
import { escutcheon } from './escutcheon.js';
import { chime } from './chime.js';
import { pins } from './pins.js';
import { bird } from './bird.js';
import { vault } from './vault.js';
const stops = [escutcheon, chime, pins, bird, vault];
function draw(s) {
  const { c, W, H } = s;
  c.lineCap = c.lineJoin = 'round';
  door(s);
  const b = s.frame(0);
  if (b.y + b.h * 0.5 + b.top > s.scroll) escutcheon.draw(s, b, b.x, b.y + b.top - s.scroll, ease(1.9 - s.u));
  else if (s.u > 1.53) escutcheon.drop();
  for (let i = 1; i < stops.length; i++) {
    const f = s.frame(i);
    const k = min(f.w / 850, f.h / 640);
    const tall = f.w > W * 0.68;
    const edge = max(f.top - s.scroll, min(0, f.end - s.scroll));
    const y = tall ? f.y + f.top - s.scroll : min(f.y, H * 0.55) + edge;
    if (y < -330 * k || y > H + 330 * k) continue;
    c.save();
    c.translate(f.x, y);
    c.scale(k, k);
    stops[i].draw(s);
    c.restore();
  }
}
await document.fonts.load('112px "Uncial Antiqua"');
journey({
  pixels: 2100000,
  topInset: 56,
  change: pins.change,
  draw,
  prepare(s, i) {
    stops[i]?.prepare?.(s);
  },
  tap(s, x, y, i) {
    document.dispatchEvent(
      new CustomEvent('noise', { detail: ['turn', 'toll', 'pins', 'sing', 'vault'][i] }),
    );
    stops[i]?.tap(s, x, y);
  },
});
