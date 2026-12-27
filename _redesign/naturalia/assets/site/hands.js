/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap wakes one animal, lifts one spot of ink or sends the newt on its way.
import { wiping } from './book.js';

export function hands({ book, sheets, lens, rag, newt, play, wake, heard }) {
  const plates = new Map(sheets.map((sheet) => [sheet.el, sheet]));
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button') || String(getSelection())) return;
    const pan = (e.clientX / innerWidth) * 1.4 - 0.7;
    if (newt.touch(e.clientX, e.clientY + scrollY)) {
      play('scurry', { pan });
      wake();
      return;
    }
    const el = e.target.closest('[data-plate]');
    const sheet = plates.get(el);
    if (!sheet) return;
    const b = el.getBoundingClientRect();
    const x = e.clientX - b.left,
      y = e.clientY - b.top;
    if (sheet === book.first && wiping(book.peel(scrollY))) {
      book.lamp = [e.clientX, e.clientY];
      rag.dab(x / b.width, y / b.height, b.width / b.height);
      heard('rub');
      wake();
      return;
    }
    const it = sheet.who(x, y);
    if (!it) return;
    sheet.touch(it);
    if (it.holds && !sheet.still) {
      it.fall[1] = x < it.put[0] ? 3.8 : -3.8;
      if (sheet === book.first) lens.over(sheet, x, y);
    }
    if (it.voice) play(it.voice, { pan });
    else play('note', { step: it.note ?? 0, pan });
    wake();
  });
  addEventListener('scroll', () => lens.away(), { passive: true });
}
