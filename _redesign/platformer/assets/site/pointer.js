/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tap and the link that gets the focus.
import { canvas, still } from './page.js';
import { Z, hero, G } from './stage.js';
import { boxes } from './writing.js';
import { stepOf, where, glide } from './scrolling.js';
import { A, hop } from './runner.js';
import { E } from './eraser.js';
import { flat } from './pencil.js';
import { later } from './clocks.js';
import { joy } from './errands.js';
const { hypot } = Math;

const tap = (e) => {
  const [x, y] = flat(e.clientX, e.clientY, hero.z),
    z = Z[A.i];
  if (hypot(x - hero.x, y - hero.y - 0.8) < 1.1) {
    if (A.mode === 'auto' && !A.hop && !A.run && !A.gone && !still) hop(hero.x + 0.01, hero.y);
    G.poke = G.time;
    if (!A.gone && !still) G.ask(() => joy(0.7)); // Fetch has something to say to that
  } else if (z.i === 0 && hypot(x - E.x, y - E.y) < 1.8) {
    if (E.state === 'rest') E.next = -1;
  } else z.tap?.(x, y, G);
  if (still) later();
};
export const pointer = () => canvas.addEventListener('click', tap);
export const page = () => {
  document.addEventListener('focusin', (e) => {
    const b = boxes.find((box) => box.el.contains(e.target));
    if (!b || b.zone.i === Math.round(where())) return;
    scrollTo({ top: b.zone.i * stepOf(), behavior: 'instant' });
    if (still) later();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]');
    if (e.target.closest?.('a[href="#top"]')) {
      e.preventDefault();
      glide(0);
    }
    if (!b) return;
    for (const z of Z) z.act?.(b.dataset.do, G);
    if (still) later();
  });
};
