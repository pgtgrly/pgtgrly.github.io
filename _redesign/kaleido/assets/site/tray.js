/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A copy of this moment in the tube, and the studio fuse.
import { $, canvas, still } from './page.js';
import { sideways } from './tube/mirrors.js';

const button = (what) => $(`[data-do="${what}"]`)[0];

export function buttons(w) {
  const after = $('.after')[0];
  let quiet = 0;
  w.say = (text) => {
    after.textContent = text;
    if (w.hint) w.hint.hidden = !!text;
    clearTimeout(quiet);
    if (text) quiet = setTimeout(() => w.say(''), 9000);
  };
  // with reduced motion nothing moves by itself: things are put where they would end up
  const now = (steps) => {
    if (!still) return;
    w.open = w.openTo;
    sideways(w);
    w.settle(steps);
    w.redraw();
  };

  button('keep').addEventListener('click', () => {
    w.render(false);
    canvas.toBlob((picture) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(picture);
      a.download = 'kaleidoscope.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      w.say('Kept. It is in your downloads.');
    });
  });
  button('fuse')?.addEventListener('click', () => {
    if (!still) {
      w.light();
      return;
    }
    w.blow();
    w.crack = w.flash = 0;
    now(120);
  });
}
