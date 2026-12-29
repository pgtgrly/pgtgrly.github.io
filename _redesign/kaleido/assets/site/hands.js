/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap a stone or its reflection. The turn of the tube belongs to the page.
import { $, reduced, still } from './page.js';
import { seenAt } from './tube/mirrors.js';

export function hands(w) {
  const under = (X, Y) => {
    const [x, y] = seenAt(w, X, Y);
    let [best, near] = [null, 0.95];
    for (const t of w.T) {
      const d = Math.hypot(t.x - x, t.y - y) / t.s;
      if (t.k > 0.5 && d < near * (t.set === 'charm' ? 1.5 : 1)) [best, near] = [t, d];
    }
    return best;
  };
  // letters, stones and all jump when they are tapped. A bomb is lit, and the two charms have their own ideas
  const tap = (t) => {
    if (t.set === 'bomb') w.light();
    else if (t.set === 'charm') w.crew.touch(t);
    else {
      t.vy -= 260;
      t.w += 5;
      w.noise('chime', { gain: 0.5 });
    }
  };
  addEventListener(
    'click',
    (e) => {
      if (e.target.closest?.('a,button')) return;
      const t = under(e.clientX, e.clientY);
      if (!t) return;
      w.idle = 0;
      tap(t);
      if (still) {
        w.redraw?.(9);
      }
    },
    { signal: w.signal },
  );
  goTo(w);
}

// links and the Tab key go to a stop, not to a place on the page
function goTo(w) {
  const { secs } = w;
  document.addEventListener(
    'focusin',
    (e) => {
      // Follow Tab to a new part of the page. Keep a tapped selector under the thumb.
      if (!e.target.matches?.(':focus-visible')) return;
      const i = secs.indexOf(e.target.closest?.('.stop'));
      if (i >= 0 && (Math.abs(scrollY - i * w.stopH) > w.stopH * 0.2 || w.shown < 0.75 || w.cur !== i))
        w.snap(i);
    },
    { signal: w.signal },
  );
  for (const a of $('a[href^="#"]'))
    a.addEventListener(
      'click',
      (e) => {
        const to = document.getElementById(a.hash.slice(1));
        if (!to) return;
        e.preventDefault();
        const i = Math.max(0, secs.indexOf(to)),
          jump = reduced || a.classList.contains('skip');
        scrollTo({ top: i * w.stopH, behavior: jump ? 'instant' : 'smooth' });
        if (i) to.focus({ preventScroll: true });
      },
      { signal: w.signal },
    );
}
