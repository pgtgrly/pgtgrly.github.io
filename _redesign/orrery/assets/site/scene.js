/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The five movements of the planetary clock share one case, with a winding action at each stop.

import { journey } from './journey.js';
import { min, max, abs, sin, place } from './paintbox.js';
import { fit, tool } from './forge.js';
import { whenVisible } from './visible.js';
import { cabinet } from './cabinet.js';
import { eclipse } from './eclipse.js';
import { globe } from './globe.js';
import { movement } from './movement.js';
import { rete } from './rete.js';
import { observatory } from './observatory.js';

const arrivals = { attract: 'catch', orbit: 'orbits', pour: 'hourglass' };
const chime = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const letters = Promise.allSettled([
  document.fonts.load('800 136px Cinzel'),
  document.fonts.load('500 19px Bitter'),
]);
let scene;
await letters;
await whenVisible();
const pieces = [eclipse, globe, movement, rete, observatory],
  built = [];
function stop(i) {
  tool(i);
  return (built[i] ??= pieces[i](1.23));
}
// Allow a little more room for the corner cranks and the diagonal
// satellite wheels on a narrow case. Keep every gear clear of the rail.
const span = [1018, 1008, 1111, 1153, 1050];
function scale(s, i) {
  const f = s.frame(i);
  const one = abs(f.x - s.W * 0.5) < s.W * 0.1;
  return min(
    f.w / (one ? span[i] : i === 1 ? 956 : 1050),
    (one ? f.h : min(f.h, s.H)) / (i === 0 ? 993 : one && i === 1 ? 887 : 841),
  );
}
const voices = ['moon', 'meridian', 'key', 'stars', 'bars'];
function stage(s, i) {
  const f = s.frame(i);
  const one = abs(f.x - s.W * 0.5) < s.W * 0.1;
  const position = one ? f.top : min(f.end, max(f.top, s.scroll));
  const y =
    f.y +
    position -
    s.scroll -
    (one ? 0 : (f.end - f.top) * 0.5) +
    // Centre the watch faces between the shortcut row and the chapter rule.
    (one && (i === 1 || i === 3) ? min(6, f.h * 0.025) : 0);
  const k = scale(s, i);
  const r = (i === 0 ? 523 : 426) * k;
  if (y + r < 0 || y - r > s.H) return;
  const angle = s.calm ? 0 : min(1, max(-1, s.u - i));
  const tilt = (i % 2 ? 0.088 : -0.054) * angle;
  const size = 1 - 0.044 * angle * angle;
  const x = f.x + angle * min(f.w, 0.23 * s.W) * 0.063;
  const dy = s.calm ? 0 : 3 * sin(s.t * 0.91 + i);
  scene.pool(s, x, y, r, i);
  place(s.c, x, y + dy, tilt, k * size, () => stop(i).draw(s));
}
function wind(s, i) {
  stop(i).press(s);
  chime(voices[i]);
}
const clock = journey({
  settle: 0,
  pixels: 2820000,
  size(s) {
    for (let i = 0; i < pieces.length; i++) fit(i, s.sharp * scale(s, i));
    tool(0);
    scene ??= cabinet();
  },
  prepare(_, i) {
    stop(i);
  },
  tap(s, x, y, i) {
    wind(s, i);
  },
  change(s, d) {
    built[2]?.change(s, d);
    chime(arrivals[s.app?.motion] ?? 'change');
  },
  draw(s) {
    s.c.lineCap = s.c.lineJoin = 'round';
    scene.open(s);
    for (let i = 0; i < 5; i++) stage(s, i);
  },
});
document.querySelector('[data-wind]')?.addEventListener('click', () => clock?.act((s) => wind(s, 2)));
