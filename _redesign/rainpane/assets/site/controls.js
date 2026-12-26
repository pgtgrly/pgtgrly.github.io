/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page's own ways around: the buttons, the skip link, and a keyboard that walks from link to link.
import { now, still, STUDIO, $ } from './page.js';

export function controls(w, acts, place) {
  const { water, dice, say, go } = w;
  addEventListener('focusin', (e) => {
    const part = e.target.closest?.('.part');
    if (!part || !e.target.closest('.note, .top')) return;
    const k = +part.dataset.part;
    if (Math.abs(place() - k) > 0.3) go(k);
  });
  $('.skip').addEventListener('click', (e) => {
    e.preventDefault();
    go(1);
    const h = $('#h1');
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  });
  $('a[href="#top"]').addEventListener('click', (e) => {
    e.preventDefault();
    go(0);
  });
  $('[data-breathe]').addEventListener('click', () => {
    w.breathing = 1.6;
    for (let i = 0; i < 260; i++) {
      const x = dice() * now.A,
        y = dice();
      if (!water.dry(x, y)) water.bead(x, y, 0.0008 + dice() ** 3 * 0.002);
    }
    say('breath');
    if (still) w.run(12);
  });
  $('[data-boom]')?.addEventListener('click', () => {
    acts[STUDIO].bang();
    if (still) w.run(4);
  });
}
