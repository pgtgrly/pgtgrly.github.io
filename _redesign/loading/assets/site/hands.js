/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap the tube or follow a link to one of its letters.
import { state } from './state.js';
import { clamp, SPAN } from './tube.js';
import { onPage } from './glass.js';
import { root, STOPS } from './loading.js';
import { canvas, fixed, still, W, stops, bell, pl, folk, show, look } from './stage.js';
import { front } from './places.js';
import { taps4, draw } from './draw.js';
import { text } from './text.js';
import { tick } from './scene.js';

const letterAt = (x, y) => {
  let b = -1,
    d = 1.4;
  for (const L of pl.L)
    for (const s of L.strokes)
      for (let i = 0; i < s.P.length - 1; i++) {
        const [ax, ay] = s.P[i],
          [bx, by] = s.P[i + 1],
          dx = bx - ax,
          dy = by - ay,
          k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
          e = Math.hypot(x - ax - dx * k, y - ay - dy * k);
        if (e < d) {
          d = e;
          b = L.k;
        }
      }
  return b;
};
export function tap(x, y) {
  const k = letterAt(x, y);
  if (k < 0) return false;
  W.hand[0] = x;
  W.hand[1] = y;
  W.hand[2] = 1;
  state.taps.unshift({ x, y, at: state.now });
  state.taps.length = Math.min(state.taps.length, 6);
  taps4.fill(0);
  folk.knock(x, y);
  bell.ring(
    k,
    clamp((state.p - SPAN[k][0]) / (SPAN[k][1] - SPAN[k][0])),
    clamp((x - state.cam.x) / state.cam.wide, -0.8, 0.8),
  );
  if (state.p > SPAN[k][0]) {
    state.told.push({ p: Math.max(SPAN[k][0], Math.min(state.p, SPAN[k][1])), at: state.now });
    state.told = state.told.slice(-60);
    try {
      localStorage.setItem('loading:taps', JSON.stringify(state.told.map((a) => +a.p.toFixed(3))));
    } catch {}
  }
  settle(1.1);
  return true;
}
// someone who asked for no motion gets the next photograph instead
function settle(s = 1) {
  if (!still || fixed) return;
  for (let i = 0; i < s * 20; i++) tick(0.05);
  draw(0.6);
  text();
}
canvas.addEventListener('click', (e) => {
  if (!state.cam) return;
  tap(...onPage(state.cam, (e.clientX / state.w) * 2 - 1, 1 - (e.clientY / state.h) * 2));
});
// A close look lasts until the reader moves on.
const leave = () => {
  if (state.closer) DO.near(document.querySelector('[data-do="near"]'));
};
addEventListener('scroll', leave, { passive: true });
document.querySelector('main').addEventListener('focusin', leave);
export const DO = {
  light() {
    if (show.light(state.now)) {
      bell.fuse();
      settle(9.6);
    }
  },
  tap() {
    if (!state.cam) return;
    const q = front(clamp(state.p, 0.01, 0.966)),
      a = [state.cam.x, state.cam.y],
      L = letterAt(...a) >= 0 ? a : q;
    let best = null;
    for (const l of pl.L)
      if (state.p > l.t0)
        for (const s of l.strokes)
          for (const P of s.P) {
            const d = Math.hypot(P[0] - state.cam.x, P[1] - state.cam.y);
            if (!best || d < best[2]) best = [...P, d];
          }
    tap(...(best || L));
  },
  near(b) {
    if (!state.cam) return;
    state.closer = !state.closer;
    root.classList.toggle('near', state.closer);
    b.setAttribute('aria-pressed', state.closer);
    look.at = state.closer ? [state.cam.x, state.cam.y - 0.5] : look.at;
    if (still) {
      look.z = state.closer ? 2.5 : 1;
      draw(0.05);
    }
  },
  sound(b) {
    b.setAttribute('aria-pressed', bell.turn());
  },
};
addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (b) DO[b.dataset.do]?.(b);
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    const i = stops.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (i >= 0) {
      e.preventDefault();
      goTo(i);
      history.replaceState(null, '', '#' + stops[i].id);
      stops[i].querySelector('h1,h2')?.setAttribute('tabindex', '-1');
      stops[i].querySelector('h1,h2')?.focus({ preventScroll: true });
    }
  }
});
export const goTo = (i, smooth_ = true) =>
  scrollTo({
    top: state.pages?.[i]?.start ?? (i / (STOPS.length - 1)) * (root.scrollHeight - innerHeight),
    behavior: still || !smooth_ ? 'instant' : 'smooth',
  });
