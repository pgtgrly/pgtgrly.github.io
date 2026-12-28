/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At the edge of a small blanket the same labels hang free. The scroll
// still belongs to the page. Take up a long label before knitting on.
import { readingApp } from './reader.js';
import { state } from './state.js';

export function labels(parts) {
  const ends = parts.map((p) => p.querySelector('[data-roll]'));
  const rise = ends.map(() => 0);
  const spill = ends.map(() => 0);

  function roll() {
    if (!state.fold) return;
    const y = scrollY;
    ends.forEach((end, i) => {
      const dy = Math.min(spill[i], Math.max(0, Math.round(y - state.tops[i])));
      if (rise[i] === dy) return;
      rise[i] = dy;
      end.scrollTop = dy;
    });
  }

  function measure() {
    const root = document.documentElement;
    const small =
      root.classList.contains('lit') &&
      (innerWidth > innerHeight * 0.95
        ? innerHeight < 765 || innerWidth < 1096
        : innerWidth < 365 || innerHeight < 740);
    state.fold = small;
    root.classList.toggle('fold', small);
    const heights = ends.map((e) => (small ? Math.max(0, e.scrollHeight - e.clientHeight) : 0));
    heights.forEach((h, i) => {
      rise[i] = -1;
      if (spill[i] === h) return;
      spill[i] = h;
      parts[i].style.setProperty('--extra', h ? h + 'px' : '');
    });
    state.tops = parts.map((p) => p.offsetTop);
    roll();
  }

  function page(i, y) {
    const start = state.tops[i] + spill[i];
    return i + Math.max(0, y - start) / Math.max(1, state.tops[i + 1] - start);
  }

  function read(i, control) {
    const top = state.tops[i],
      end = ends[i];
    if (!spill[i] || !control || !end.contains(control)) return top;
    const nav = control.closest('.apps-nav'),
      c = end.getBoundingClientRect(),
      group = nav?.parentElement.getBoundingClientRect(),
      r = group && group.height < c.height - 24 ? group : (nav ?? control).getBoundingClientRect();
    let dy = 0;
    if (r.bottom > c.bottom - 5) dy = r.bottom - c.bottom + 12;
    else if (r.top < c.top + 5) dy = r.top - c.top - 12;
    return top + Math.max(0, Math.min(spill[i], end.scrollTop + dy));
  }
  function go(i, control) {
    if (!parts[i]) return;
    scrollTo({ top: read(i, control), behavior: 'instant' });
    roll();
  }
  const turn = (i) => go(i, readingApp(false) ?? document.activeElement);
  return { measure, roll, page, go, turn };
}
