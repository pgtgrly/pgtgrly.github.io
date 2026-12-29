/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera travels with a train, following the quay out to the headland.
import { journey } from './journey.js';
import { clip, ease, min } from './paintbox.js';
import { tide } from './water.js';
import { quay } from './quay.js';
import { tug } from './tug.js';
import { loading } from './loading.js';
import { mail } from './mail.js';
import { beacon } from './beacon.js';
const stops = [quay, loading, tug, mail, beacon];
function draw(s) {
  const { u, c, H, W } = s;
  c.lineJoin = c.lineCap = 'round';
  tide(s, ease(clip(u - 3)));
  if (u < 1.23) {
    const b = s.frame(0);
    const k = ease(clip(u / 1.12));
    quay.draw(s, b.x - k * W * 1.64, b.y + k * H * 0.11, b);
  } else if (u > 1.7) quay.drop();
  for (let i = 1; i < stops.length; i++) {
    const stop = stops[i];
    const b = s.frame(i);
    // The raised rail is higher than the tug, bridge or lantern. In
    // portrait both striped blocks must clear the site links above it.
    const narrow = b.w > W * 0.72;
    const crane = narrow && i === 1;
    const k = min(b.w / 846, b.h / (crane ? 681 : 642));
    const offset = b.top > s.scroll ? b.top - s.scroll : min(0, b.end - s.scroll);
    const X = b.x + (narrow ? 0 : offset * 0.42);
    const y = narrow ? b.y + b.top - s.scroll : min(H * 0.56, b.y) + offset;
    if (y + 366 * k < 0 || y - 376 * k > H) continue;
    c.save();
    c.translate(X, y + (crane ? 15 * k : 0));
    c.scale(k, k);
    stop.draw(s);
    c.restore();
  }
}
await document.fonts.load('132px "Black Ops One"');
journey({
  pixels: 2240000,
  topInset: 56,
  draw,
  change: loading.change,
  prepare(s, i) {
    stops[i]?.prepare?.(s);
  },
  tap(s, x, y, i) {
    document.dispatchEvent(
      new CustomEvent('noise', { detail: ['hoist', 'load', 'horn', 'signal', 'lamp'][i] }),
    );
    stops[i].tap(s, x, y);
  },
});
