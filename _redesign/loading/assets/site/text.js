/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words: which of them show, where people can sit on them, and what size they are.
import { state } from './state.js';
import { clamp, smooth } from './tube.js';
import { lens, onPage } from './glass.js';
import { root, $, $$, STOPS } from './loading.js';
import { canvas, fixed, words, stops, count, pl, out, tall, make } from './stage.js';
import { views, aim } from './places.js';

export const PAGE = [0.862, 0.879, 0.886];

/* the words */
export const text = () => {
  root.classList.toggle('deep', !!state.cam && state.cam.flat < 0.3);
  words.forEach((e, i) => {
    const v = 1 - smooth(0.13, 0.41, Math.abs(state.step - i));
    const o = v.toFixed(2);
    if (e.dataset.o !== o) {
      e.dataset.o = o;
      e.style.opacity = o;
      e.classList.toggle('here', v > 0.4);
    }
  });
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
export const raw = () => {
  const last = STOPS.length - 1;
  if (fixed) return clamp(state.pin, 0, last);
  if (state.pages) {
    // Hold the current letter while reading a long column. The space
    // between the last line and the next heading takes us to the next one.
    const y = scrollY;
    for (let i = 0; i < last; i++) {
      const { end } = state.pages[i],
        next = state.pages[i + 1].start;
      if (y <= end) return i;
      if (y < next) return i + (y - end) / (next - end);
    }
    return last;
  }
  return clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)) * last;
};
// where people can sit: the tops of the letters at the last stop
export function ledges() {
  const V = views().at(-1),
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
  // In a narrow pane the visitors sit on the ledge under the tube.
  if (state.side) {
    list.length = 0;
    put(state.w * 0.06, state.w * 0.94, state.h * 0.96);
  }
  out.places(list, px / L.px);
  out.floor = pl.y0 - (tall ? 1.4 : 1.2);
}

/* moving on */
// Size the picture to the copy at that stop. Leave room for the footer
// and for the glass above even when a post or app wraps over extra lines.
export function room() {
  if (state.side) {
    state.pages = stops.map((e) => {
      const start = e.offsetTop;
      return { start, end: start + Math.max(0, e.offsetHeight - innerHeight) };
    });
    return;
  }
  state.pages = null;
  state.room = words.map((e) => {
    const boxes = [...e.children].map((c) => c.getBoundingClientRect());
    const h = Math.ceil(Math.max(...boxes.map((r) => r.bottom)) - Math.min(...boxes.map((r) => r.top)));
    e.style.setProperty('--room', h + 16 + 'px');
    return e.getBoundingClientRect().top / state.h;
  });
}
export function fit() {
  state.stack = innerWidth < innerHeight && innerHeight <= 705;
  state.side = state.stack || (innerWidth >= 480 && innerWidth >= innerHeight && innerHeight <= 630);
  root.classList.toggle('side', state.side);
  root.classList.toggle('stack', state.stack);
  state.w = canvas.clientWidth;
  state.h = canvas.clientHeight;
  if (!state.w || !state.h) return false;
  make();
  room();
  aim();
  ledges();
  return true;
}
