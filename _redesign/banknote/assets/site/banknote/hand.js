/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Taps on the engraving, and on the buttons under the note.
import { $, note, pinned, still, stops, toNote } from './note.js';
import { DO } from './doings.js';
import { live } from './scenes.js';

export function tap(x, y) {
  const [a, b] = toNote(x, y);
  if (live(note.shown).tap?.(a, b, still)) note.again();
}

const effects = $('.effects');
document.addEventListener('click', (e) => {
  if (!note.ready) return;
  const button = e.target.closest?.('[data-do]');
  if (button) DO[button.dataset.do]?.();
  else if (!e.target.closest?.('a,button,.copy,.desk,.exits')) tap(e.clientX, e.clientY);
  if (effects.open && (button || !effects.contains(e.target))) {
    effects.open = false;
    if (button && effects.contains(button)) effects.querySelector('summary').focus({ preventScroll: true });
  }
});
addEventListener(
  'scroll',
  () => {
    effects.open = false;
  },
  { passive: true },
);
addEventListener('focusin', ({ target }) => {
  if (!effects.contains(target)) effects.open = false;
  const i = stops.findIndex((s) => s.contains(target));
  if (!note.ready || i < 0 || pinned || !target.matches(':focus-visible')) return;
  const { top, extra, block } = note.path[i];
  if (extra || Math.round(note.uAim) !== i) {
    const offset = target.getBoundingClientRect().top - block.getBoundingClientRect().top + block.scrollTop;
    scrollTo({
      top: top + Math.max(0, Math.min(extra, offset - block.offsetHeight * 0.4)),
      behavior: 'instant',
    });
  }
});
