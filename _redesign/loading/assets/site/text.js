/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words: which of them show, where people can sit on them, and what size they are.
import { state } from './state.js';
import { clamp, smooth } from './tube.js';
import { lens, onPage } from './glass.js';
import { root, $, $$, STOPS, HOLD } from './loading.js';
import { canvas, reduced, fixed, still, words, count, pl, out, tall, make } from './stage.js';
import { views, aim } from './places.js';

export const PAGE = [0.862, 0.879, 0.886];

/* the words */
let shown = -1;
export const text = () => {
  root.classList.toggle('deep', !!state.cam && state.cam.flat < 0.3);
  let best = -1;
  words.forEach((e, i) => {
    const d = Math.abs(state.at - STOPS[i]),
      a = reduced || still ? +(d < 0.02) : 1 - smooth(HOLD * 0.62, HOLD, d),
      v = i === 6 ? smooth(0.982, 0.992, state.at) : i ? a : 1 - smooth(0.017, 0.03, state.at);
    if (v > 0.4) best = i;
    const o = v.toFixed(2);
    if (e.dataset.o !== o) {
      e.dataset.o = o;
      e.style.opacity = o;
      e.classList.toggle('here', v > 0.4);
    }
  });
  if (best !== shown) {
    shown = best;
  }
  root.classList.toggle('away', state.at > 0.022);
  const c = Math.round(state.p * 100) + '%';
  if (count.textContent !== c) count.textContent = c;
  for (const e of mini) {
    const k = clamp((state.p - e.a) / (e.b - e.a)),
      s = k.toFixed(2);
    if (e.s !== s) {
      e.s = s;
      e.el.style.strokeDasharray = s + ' 2';
      e.el.style.visibility = k > 0 ? '' : 'hidden';
    }
  }
};
const mini = $$('.name0 .wide .fill g:last-child path').map((e) => {
  const el = e.cloneNode();
  $('.mini .fill').append(el);
  return { el, a: +el.dataset.a, b: +el.dataset.b, s: '' };
});
export const raw = () =>
  fixed
    ? STOPS[clamp(Math.round(state.pin), 0, 6)] +
      (state.pin % 1
        ? (STOPS[Math.min(6, Math.floor(state.pin) + 1)] - STOPS[Math.floor(state.pin)]) * (state.pin % 1) -
          (Math.round(state.pin) > state.pin
            ? STOPS[Math.round(state.pin)] - STOPS[Math.floor(state.pin)]
            : 0)
        : 0)
    : scrollY / Math.max(1, root.scrollHeight - innerHeight);
// where people can sit: the tops of the letters at the last stop
export function ledges() {
  const V = views()[6],
    L = lens({ ...V, pitch: 0.03 }, state.w, state.h),
    list = [],
    px = clamp(state.h * 0.03, 19, 28),
    put = (l, r, t) => {
      const a = onPage(L, (l / state.w) * 2 - 1, 1 - (t / state.h) * 2, 1.6),
        b = onPage(L, (r / state.w) * 2 - 1, 1 - (t / state.h) * 2, 1.6);
      list.push([a[0], b[0], a[1]]);
    };
  $$('[data-ledge]').forEach((e) => {
    const g = document.createRange();
    g.selectNodeContents(e);
    const f = parseFloat(getComputedStyle(e).fontSize),
      seen = {};
    for (const r of g.getClientRects()) {
      const k = Math.round(r.top);
      if (seen[k] || r.width < 6) continue;
      seen[k] = 1;
      put(r.left, r.right, r.top + (r.height - f) / 2 + f * 0.145);
    }
  });
  out.places(list, px / L.px);
  out.floor = pl.y0 - (tall ? 1.4 : 1.2);
}

/* moving on */
// longer words than there is room for get a little smaller, so that none slide under the line at the foot
export function room() {
  $$('.words').forEach((e) => {
    let k = 1;
    e.style.removeProperty('--fit');
    const over = () => {
      const lines = [...e.children].map((c) => c.getBoundingClientRect());
      return Math.max(...lines.map((r) => r.bottom)) - Math.min(...lines.map((r) => r.top)) - e.clientHeight;
    };
    while (over() > -16 && k > 0.82) e.style.setProperty('--fit', (k = +(k - 0.03).toFixed(2)));
  });
}
export function fit() {
  state.w = canvas.clientWidth;
  state.h = canvas.clientHeight;
  if (!state.w || !state.h) return false;
  make();
  aim();
  room();
  ledges();
  return true;
}
