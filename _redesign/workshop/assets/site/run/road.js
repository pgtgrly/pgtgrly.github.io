/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where on the road the visitor is: 0 at the first place, 1 at the second, and between them on the bridge.
import { clamp, ease } from '../art/sheet.js';
import { root, stops } from './page.js';

let marks = [];
export function measure() {
  const vh = innerHeight;
  marks = stops.map((el) => {
    const top = Math.min(el.getBoundingClientRect().top + scrollY, root.scrollHeight - vh);
    return { el, copy: el.querySelector('.copy'), top, end: Math.max(top, top + el.offsetHeight - vh) };
  });
}

// where the road is for a place, and for a point between two (used for photographs)
export const mark = (u) => {
  const i = Math.min(marks.length - 1, Math.floor(u));
  const next = marks[i + 1];
  return next ? marks[i].top + (next.top - marks[i].top) * (u - i) : marks[i].top;
};

export function where(y = scrollY) {
  let p = 0;
  for (let i = 0; i < marks.length; i++) {
    const next = marks[i + 1];
    if (y >= marks[i].top) p = i;
    if (next && y > marks[i].end && y < next.top)
      p = i + ease(clamp((y - marks[i].end) / (next.top - marks[i].end)));
  }
  return p;
}

// on a wide window the words of a place fade while the view moves on
export function fade(y = scrollY) {
  const wide = !root.classList.contains('tall');
  const most = { v: 0, copy: null };
  for (const { copy, top, end } of marks) {
    const off = Math.max(top - y, y - end, 0) / innerHeight;
    const v = wide ? clamp(1.6 - off * 2) : 1;
    if (wide && v > most.v) Object.assign(most, { v, copy });
    if (copy.dataset.v !== v.toFixed(2)) {
      copy.dataset.v = v.toFixed(2);
      copy.style.opacity = v;
      copy.style.pointerEvents = v < 0.1 ? 'none' : '';
    }
  }
  return most;
}
// Tab can bring a distant stop back even while it is faded.
document.addEventListener('focusin', ({ target }) => {
  if (!target.matches?.(':focus-visible') || root.classList.contains('tall')) return;
  const item = marks.find((m) => m.copy.contains(target));
  if (item && (scrollY < item.top || scrollY > item.end)) {
    scrollTo({ top: item.top, behavior: 'instant' });
    fade();
  }
});
