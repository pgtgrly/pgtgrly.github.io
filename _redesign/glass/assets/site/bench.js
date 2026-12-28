/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glazier's bench along the foot of the page: jars of colour, the time of day, the weather; and the buttons in the slabs.
import { $, $$, say, root, known } from './page.js';
import { w } from './world.js';
import { go } from './hands.js';
import { jump } from './sky/hours.js';
import { weather } from './sky/weather.js';

const hours = $$('[data-hour]');
let shown = -1;
export function tellTime() {
  const t = w.goal ?? w.hour;
  const index = t < 5.5 || t >= 20 ? 3 : t < 10 ? 0 : t < 16 ? 1 : 2;
  if (index === shown) return;
  hours.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  shown = index;
}
function pick(tool) {
  w.tool = tool;
  $('.note').textContent = tool === 'out' ? 'Tap a pane to lift it out.' : 'Tap a pane to change its colour.';
  if (root.classList.contains('tools-open')) $('[data-bench]').click();
  for (const b of $$('[data-glass]')) b.setAttribute('aria-pressed', b.dataset.glass === tool);
  say(tool === 'out' ? 'Tap a pane to lift it out.' : `Tap a pane to change it to ${tool} glass.`);
}

export function bench() {
  $('.tip').hidden = $('[data-bench]').hidden = $('.bench').hidden = false;
  $('[data-bench]').onclick = (e) => {
    const open = root.classList.toggle('tools-open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
    e.currentTarget.textContent = open ? 'Close bench' : 'Glazier’s bench';
    known();
  };

  for (const b of $$('[data-glass]')) b.onclick = () => pick(b.dataset.glass);
  for (const b of $$('[data-sky]'))
    b.onclick = () => {
      weather(b.dataset.sky, w.still);
      w.settle();
    };
  $('[data-mend]').onclick = () => {
    w.loose.mend([w.sheet, w.crew.sheet]);
    w.settle();
  };
  $('[data-back]').onclick = () => go(null);
  $('[data-fuse]').hidden = false;
  $('[data-fuse]').onclick = () => {
    w.studio.light();
    w.settle();
  };
  for (const b of hours)
    b.onclick = () => {
      if (w.still) {
        w.hour = Number(b.dataset.hour);
        w.goal = null;
        jump();
      } else w.goal = Number(b.dataset.hour);
      tellTime();
      w.settle();
    };
  // a slab comes close when its name is pressed, or when the keyboard gets to something in it
  for (const b of $$('.slab h2 button')) {
    const { k } = b.closest('.slab').dataset;
    b.onclick = () => go(w.near === k ? null : k);
  }
  document.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const text = e.target.closest?.('.slab .text');
    if (text && text.parentElement.dataset.k !== w.near) go(text.parentElement.dataset.k, true);
    else if (e.target.matches('.slab h2 button') && w.near && w.near !== e.target.closest('.slab').dataset.k)
      go(null, true);
  });
}
