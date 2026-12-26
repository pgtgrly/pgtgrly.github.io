/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: it tilts the note, holds the loupe over it, and taps what is drawn there.
import { clamp } from './gl.js';
import { hand, lens, note, pinned, root, still, stops, toNote } from './note.js';
import { DO } from './doings.js';
import { live } from './scenes.js';
import { say } from './sound.js';

const over = (e) => e.target.closest?.('a, button, .copy, .desk'),
  at = (e) => {
    hand.x = e.clientX;
    hand.y = e.clientY;
  };
let press = 0;
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse' || hand.on) at(e);
    if (press) hand.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  if (!DO.tilting) hand.x = hand.y = null;
});
addEventListener('pointerdown', (e) => {
  if (e.button || over(e)) return;
  hand.moved = 0;
  hand.finger = e.pointerType !== 'mouse';
  hand.since = performance.now();
  const x = e.clientX,
    y = e.clientY;
  press = setTimeout(
    () => {
      hand.x = x;
      hand.y = y;
      hand.on = true;
      lens.fresh = true;
      root.classList.add('pressing');
      say.tick(0.4);
    },
    hand.finger ? 320 : 130,
  );
});
const up = (e) => {
  clearTimeout(press);
  const quick = press && !hand.on;
  press = 0;
  if (hand.on && hand.finger && !DO.tilting) hand.gone = true;
  hand.on = false;
  root.classList.remove('pressing');
  if (quick && e.type === 'pointerup' && hand.moved < 14 && !over(e)) tap(e.clientX, e.clientY);
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener(
  'touchmove',
  (e) => {
    if (hand.on && e.cancelable) {
      e.preventDefault();
      const p = e.touches[0];
      hand.x = p.clientX;
      hand.y = p.clientY;
    }
  },
  { passive: false },
);
addEventListener('contextmenu', (e) => {
  if (hand.on) e.preventDefault();
});
export function tap(x, y) {
  const [a, b] = toNote(x, y),
    v = live(note.shown);
  if (v.tap?.(a, b, still)) note.again();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) DO[b.dataset.do]?.();
});
addEventListener('focusin', (e) => {
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i >= 0 && !pinned && Math.round(note.uAim) !== i && e.target.matches(':focus-visible'))
    scrollTo({ top: i * note.H, behavior: 'instant' });
});
addEventListener('keydown', (e) => {
  if (e.target.closest?.('a, button, input') || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (d) {
    e.preventDefault();
    scrollTo({
      top: clamp(Math.round(note.uAim) + d, 0, stops.length - 1) * note.H,
      behavior: still ? 'instant' : 'smooth',
    });
  }
});
