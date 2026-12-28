/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five boards, each a screen apart. The dash and Tab take the same road as a scroll.
import { $, CALL, canvas, KINDS, PIN, say, still } from './page.js';

const last = KINDS.length - 1;
const span = () => Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
export function park(i) {
  scrollTo({ top: (i / last) * span(), behavior: 'instant' });
}

export function hands(w, drive, { tap, draw }) {
  const { signal } = w;
  const read = () => Math.max(0, Math.min(last, Math.round((scrollY / span()) * last)));
  function choose(i, instant = false) {
    if (w.i === i) return;
    if (instant || still || PIN) drive.jump(i);
    else drive.go(i);
    if (instant || still || PIN) draw();
    say(CALL[KINDS[i]]);
  }
  function go(i, instant = false) {
    park(i);
    choose(i, instant);
  }
  canvas.addEventListener('click', (e) => tap(e.clientX, e.clientY), { signal });
  for (const b of document.querySelectorAll('[data-go]'))
    b.addEventListener('click', () => go(KINDS.indexOf(b.dataset.go)), { signal });
  $('[data-pass]').addEventListener('click', () => go((w.i + 1) % KINDS.length), { signal });
  document.addEventListener(
    'focusin',
    (e) => {
      // Follow Tab to a new part of the page. Keep a tapped selector under the thumb.
      if (!e.target.matches?.(':focus-visible')) return;
      const kind = e.target.closest?.('.load')?.dataset.kind;
      if (kind && e.target.matches('a,button')) go(KINDS.indexOf(kind), true);
    },
    { signal },
  );
  if (!PIN) addEventListener('scroll', () => choose(read()), { signal, passive: true });
}
