/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor's hands do: take hold of a creature and turn it, touch it, look through the lens, rub the ink off the copper.
import { wiping } from './book.js';

const TURN = 0.0085; // how far a creature turns for each point the hand moves
const SLIP = 6; // further than this and it was a turn, not a touch
const PRESS = 380; // ms a finger rests before the lens comes out

export function hands({ book, sheets, lens, rag, newt, marble, play, wake, heard }) {
  const of = (el) => sheets.find((s) => s.el === el);
  // the first sheet has left its copper: there is nobody on it any more
  const gone = (el) => book.first?.el === el && wiping(book.peel(scrollY));
  let hold = null;
  let inside = null;

  for (const { el } of sheets) {
    const place = (e) => {
      const b = el.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button || gone(el)) return;
      if (e.target.closest('a, button')) return;
      const sheet = of(el);
      const [x, y] = place(e);
      const it = sheet.who(x, y);
      hold = { sheet, it, x: e.clientX, y: e.clientY, far: 0, touch: e.pointerType !== 'mouse' };
      if (hold.touch)
        hold.wait = setTimeout(() => {
          if (!hold || hold.far > SLIP) return;
          hold.looking = true;
          lens.over(sheet, x, y - 70);
          wake();
        }, PRESS);
      if (it?.holds) {
        it.held = true;
        el.setPointerCapture(e.pointerId);
      }
    });
    el.addEventListener('pointermove', (e) => {
      const sheet = of(el);
      const [x, y] = place(e);
      if (hold) {
        const [dx, dy] = [e.clientX - hold.x, e.clientY - hold.y];
        hold.far = Math.max(hold.far, Math.hypot(dx, dy));
        if (hold.looking) lens.over(sheet, x, y - 70);
        else if (hold.it?.holds && hold.far > SLIP) {
          const { it } = hold;
          const [mx, my] = [e.clientX - (hold.lx ?? hold.x), e.clientY - (hold.ly ?? hold.y)];
          it.spin[1] += mx * TURN;
          it.spin[0] += my * TURN;
          it.fall = [my * TURN * 30, mx * TURN * 30];
          it.pulled = true;
          lens.away();
          if (Math.abs(mx) + Math.abs(my) > 1) heard('turn');
        }
        [hold.lx, hold.ly] = [e.clientX, e.clientY];
      } else if (e.pointerType === 'mouse' && !gone(el)) {
        lens.over(sheet, x, y);
        const it = sheet.who(x, y);
        if (it !== inside) {
          inside = it;
          if (it && sheet.done) it.live = Math.max(it.live, 0.7);
        }
      }
      wake();
    });
    const let1 = (e) => {
      if (!hold) return;
      clearTimeout(hold.wait);
      const { it, sheet, far, looking } = hold;
      hold = null;
      if (looking) lens.away();
      if (it) {
        it.held = false;
        if (e.type === 'pointerup' && far <= SLIP && !looking) {
          sheet.touch(it);
          const pan = (e.clientX / innerWidth) * 1.4 - 0.7;
          if (it.voice) play(it.voice, { pan });
          else play('note', { step: it.note ?? 0, pan });
        }
      }
      wake();
    };
    el.addEventListener('pointerup', let1);
    el.addEventListener('pointercancel', let1);
    el.addEventListener('pointerleave', () => {
      if (!hold) lens.away();
      inside = null;
      wake();
    });
  }

  // the one that got out runs when it is touched
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button') || !newt.touch(e.clientX, e.clientY + scrollY)) return;
    play('scurry', { pan: (e.clientX / innerWidth) * 1.4 - 0.7 });
    wake();
  });

  // a stylus in the marbled bath
  const last = document.querySelector('.last');
  let from = null;
  last?.addEventListener('pointermove', (e) => {
    if (!marble.rect || e.target.closest('.label')) return void (from = null);
    const to = [e.clientX / marble.rect[3], 1 - (e.clientY + scrollY - marble.rect[1]) / marble.rect[3]];
    if (from) {
      const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (far < 0.008) return;
      // no further in one go than the liquid can follow
      const n = Math.min(12, Math.ceil(far / 0.03));
      let drawn = false;
      for (let i = 0; i < n; i++) {
        const at = (k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
        drawn = marble.draw(...at(i / n), ...at((i + 1) / n)) || drawn;
      }
      if (drawn) {
        heard('swirl');
        wake();
      }
    }
    from = to;
  });
  last?.addEventListener('pointerleave', () => (from = null));

  // the first plate is rubbed clean by hand
  const stage = document.querySelector('.stage');
  stage?.addEventListener('pointermove', (e) => {
    if (!wiping(book.peel(scrollY))) return;
    book.lamp = [e.clientX, e.clientY];
    const b = book.first.el.getBoundingClientRect();
    if (rag.rub((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, b.width / b.height))
      heard('rub');
    wake();
  });
}
