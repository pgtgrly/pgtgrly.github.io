/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scroll drives. The dash and Tab take the same road.
import { clamp } from './kit/shape.js';
import { $, canvas, KINDS, PIN, still } from './page.js';

const last = KINDS.length - 1;
const span = () => Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
// where the page has to stand for a truck, or for a place between two
export function park(p) {
  scrollTo({ top: (p / last) * span(), behavior: 'instant' });
}

export function hands(w, drive, { tap, draw }) {
  const { signal } = w;
  const read = () => clamp((scrollY / span()) * last, 0, last);
  // straight there, without the road between
  function jump(i) {
    if (w.i === i && w.p === i) return;
    drive.start(i);
    draw();
  }
  function choose(p) {
    if (still || PIN) jump(Math.round(p));
    else drive.go(p);
  }
  function go(i, instant = false) {
    park(i);
    if (instant) jump(i);
    else choose(i);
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
