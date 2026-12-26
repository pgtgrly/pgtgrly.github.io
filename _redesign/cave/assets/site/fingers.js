/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor's hand does on the rock: carry the lamp, tap a thing, hold still, or draw through the clay.
import { canvas, root, touch } from './page.js';
import { hand } from './aim.js';

const LONG = 650; // milliseconds until holding still counts
// spot(px, py): the place on the wall under a pixel. tap, hold, drag, lift, over: told about it
export function fingers({ spot, tap, hold, drag, lift, over }) {
  const free = (e) => !e.target.closest?.('a, button, .words, .exits, .top');
  let down = null;
  const end = () => {
    clearTimeout(down?.timer);
    if (down?.drew) lift();
    down = null;
  };
  const move = (x, y) => {
    Object.assign(hand, { x, y: touch ? y - 60 : y, on: true });
    if (!down) return;
    if (Math.hypot(x - down.x, y - down.y) > 9 && !down.held) {
      clearTimeout(down.timer);
      down.moved = true;
    }
    if (down.moved && drag(...spot(x, y))) down.drew = true;
  };
  addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary || !free(e)) return;
    end();
    const [x, y] = [e.clientX, e.clientY];
    down = { x, y };
    down.timer = setTimeout(() => {
      if (!down || down.moved) return;
      down.held = true;
      hold(...spot(x, y));
    }, LONG);
  });
  addEventListener(
    'pointermove',
    (e) => {
      move(e.clientX, e.clientY);
      if (!touch) root.classList.toggle('press', !down && free(e) && over(...spot(e.clientX, e.clientY)));
    },
    { passive: true },
  );
  addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  addEventListener('pointerup', () => {
    if (down && !down.moved && !down.held) tap(...spot(down.x, down.y));
    end();
    if (touch) hand.on = false;
  });
  addEventListener('pointercancel', () => {
    if (!touch) return end();
    clearTimeout(down?.timer);
    if (down) down.moved = true;
  });
  for (const n of ['touchend', 'touchcancel'])
    addEventListener(n, () => {
      end();
      hand.on = false;
    });
  // holding still must not open a menu
  addEventListener('contextmenu', (e) => touch && free(e) && e.preventDefault());
  addEventListener('blur', end);
  canvas.addEventListener('dragstart', (e) => e.preventDefault());
}
