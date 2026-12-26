/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Holds the page’s words still on the stone while the eye moves.
import { places } from './line/place.js';
import { WAY } from './way.js';
import { live } from './live.js';
import { ease } from './page.js';
import { view } from './stage.js';

export function words() {
  for (const p of places) {
    const f = p.frame;
    if (!f) continue;
    const n = WAY.findIndex((n) => n.id === p.id),
      [j, t] = live.leg,
      a = n === j ? 1 - ease(0.015, n ? 0.11 : 0.13, t) : n === j + 1 ? ease(0.84, 0.975, t) : 0,
      k = p.id === 'end' ? 1 : p.w / view.w,
      x = p.id === 'end' ? 0 : ((p.x - view.x) / view.w) * live.W,
      y = p.id === 'end' ? 0 : ((p.y - view.z) / view.w) * live.W,
      s = a > 0 ? `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(4)})` : '';
    if (p.said !== s + a) {
      p.said = s + a;
      f.style.transform = s;
      f.style.opacity = a;
      f.classList.toggle('here', a > 0.6);
    }
  }
}
