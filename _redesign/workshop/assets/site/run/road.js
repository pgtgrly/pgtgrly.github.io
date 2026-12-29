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
// A short window can show the caption over several screens. The view
// first sticks by its island and then moves until the last line is visible.
export function read(i, el, target) {
  const { top, end } = marks[i];
  let y = top;
  if (target) {
    const view = el.querySelector('.view').getBoundingClientRect();
    const app = target.closest('.apps');
    const group = app?.getBoundingClientRect();
    const link = app?.querySelector('.app[data-on] a')?.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    let bottom = r.bottom;
    if (group && group.height <= innerHeight - 16) bottom = group.bottom;
    else if (link && Math.max(r.bottom, link.bottom) - Math.min(r.top, link.top) < innerHeight - 16)
      bottom = Math.max(r.bottom, link.bottom);
    const extra = bottom - view.top + 8 - innerHeight;
    if (extra > 0) y = Math.min(end, top + el.offsetHeight - view.height + extra);
  }
  scrollTo({ top: y, behavior: 'instant' });
  fade();
}

// Tab can bring a distant stop back even while it is faded.
document.addEventListener('focusin', ({ target }) => {
  if (!target.matches?.(':focus-visible') || root.classList.contains('tall')) return;
  const i = marks.findIndex((m) => m.copy.contains(target));
  if (i < 0) return;
  const item = marks[i],
    r = target.getBoundingClientRect();
  if (scrollY < item.top || scrollY > item.end || r.top < 4 || r.bottom > innerHeight - 4)
    read(i, item.el, target);
});
