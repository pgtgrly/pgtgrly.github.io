/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A nursery of painted shells on a long wooden shelf.
import { journey } from './journey.js';
import { min } from './paintbox.js';
import { room } from './shelf.js';
import { home } from './home.js';
import { companions } from './companions.js';
import { duet } from './duet.js';
import { folio } from './folio.js';
import { winter } from './winter.js';
const family = [home, companions, duet, folio, winter];
function draw(s) {
  const { c, W, H, scroll } = s;
  c.lineJoin = c.lineCap = 'round';
  room(s);
  const b = s.frame(0);
  if (b.y + b.h * 0.52 + b.top > scroll) home.draw(s, b);
  for (let i = 1; i < family.length; i++) {
    const f = s.frame(i);
    const scale = min(f.w / 867, f.h / 658);
    const narrow = f.w > W * 0.7;
    const offset = f.top > scroll ? f.top - scroll : min(0, f.end - scroll);
    const y = narrow ? f.y + f.top - scroll : min(H * 0.54, f.y) + offset;
    if (y + scale * 353 < 0 || y - scale * 370 > H) continue;
    c.save();
    c.translate(f.x, y);
    c.scale(scale, scale);
    family[i].draw(s);
    c.restore();
  }
}
await document.fonts.load('120px "Yeseva One"');
journey({
  topInset: 56,
  pixels: 2180000,
  draw,
  change: companions.change,
  prepare(s, i) {
    family[i]?.prepare?.(s);
  },
  tap(s, x, y, i) {
    document.dispatchEvent(
      new CustomEvent('noise', { detail: ['shell', 'toys', 'duet', 'paint', 'lamp'][i] }),
    );
    family[i]?.tap(s, x, y);
  },
});
