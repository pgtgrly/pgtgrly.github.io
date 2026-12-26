/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same by keyboard: arrows go from pane to pane, Enter does what a tap does, Escape steps back.
import { $, canvas, say } from './page.js';
import { w } from './world.js';
import { go, use } from './hands.js';

const WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
let on = null;

const panes = () => w.car.panes.filter((p) => p && !p.gone);
const called = (p) => {
  if (p.g === 'studio') return 'The studio’s bomb';
  if (p.g === 'orb') return p.x < 0 ? 'The sun' : 'The moon';
  return `${p.c} glass${w.loose.isOut(p) ? ', lifted out' : ''}`;
};
function stand(p) {
  on = p;
  w.glassy.uHot.value = p ? p.id : -1;
  if (p) say(called(p));
  if (w.still) w.draw();
}
// the next pane that way: near, and not too far to the side
function next([dx, dy]) {
  let best = null,
    least = 1e9;
  for (const p of panes()) {
    if (p === on || p.g === 'edge' || p.g === 'slab' || p.area < 0.004) continue;
    const x = p.x - on.x,
      y = p.y - on.y,
      ahead = x * dx + y * dy,
      aside = Math.abs(x * dy) + Math.abs(y * dx);
    if (ahead < 0.03 || aside > ahead * 1.6 || ahead + aside * 1.7 >= least) continue;
    least = ahead + aside * 1.7;
    best = p;
  }
  return best;
}
const start = () => stand(on && !on.gone ? on : panes().find((p) => p.g === 'letter'));

export function keys() {
  canvas.removeAttribute('aria-hidden');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute(
    'aria-label',
    'The window. The arrow keys go from pane to pane, and Enter does what a tap does.',
  );
  canvas.addEventListener('focus', () => {
    if (canvas.matches(':focus-visible')) start();
  });
  canvas.addEventListener('blur', () => {
    w.glassy.uHot.value = -1;
  });
  canvas.addEventListener('keydown', (e) => {
    if (w.near) return;
    const way = WAY[e.key];
    if (way) {
      e.preventDefault();
      if (!on || on.gone) start();
      else {
        const p = next(way);
        if (p) stand(p);
      }
    } else if ((e.key === 'Enter' || e.key === ' ') && on && !on.gone) {
      e.preventDefault();
      use(on);
      if (!on.gone && on.g !== 'studio') stand(on);
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !w.near) return;
    const k = w.near;
    go(null);
    $(`[data-k=${k}] h2 button`).focus({ preventScroll: true });
  });
}
