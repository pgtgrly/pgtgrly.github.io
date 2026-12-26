/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glazier's bench along the foot of the page: jars of colour, the time of day, the weather; and the buttons in the slabs.
import { $, $$, say } from './page.js';
import { w } from './world.js';
import { go } from './hands.js';
import { clock, jump } from './sky/hours.js';
import { weather } from './sky/weather.js';

const slider = $('#hour');
let sliding = 0,
  shown = -1;

// the slider goes along with the sun, unless a hand is on it
export function tellTime() {
  const h = Math.round(w.hour * 4) / 4;
  if (h === shown || performance.now() < sliding) return;
  shown = h;
  slider.value = h;
  slider.setAttribute('aria-valuetext', clock(w.hour));
}
function pick(tool) {
  w.tool = tool;
  for (const b of $$('[data-glass]')) b.setAttribute('aria-pressed', b.dataset.glass === tool);
  say(tool === 'out' ? 'Tap a pane to lift it out.' : `Tap a pane to change it to ${tool} glass.`);
}

export function bench() {
  $('.bench').hidden = false;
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
  slider.oninput = () => {
    sliding = performance.now() + 600;
    w.goal = null;
    w.hour = +slider.value % 24;
    slider.setAttribute('aria-valuetext', clock(w.hour));
    if (w.still) jump();
    w.settle();
  };
  // a slab comes close when its name is pressed, or when the keyboard gets to something in it
  for (const b of $$('.slab h2 button')) {
    const { k } = b.closest('.slab').dataset;
    b.onclick = () => go(w.near === k ? null : k);
  }
  document.addEventListener('focusin', (e) => {
    const text = e.target.closest?.('.slab .text');
    if (text) go(text.parentElement.dataset.k);
  });
}
