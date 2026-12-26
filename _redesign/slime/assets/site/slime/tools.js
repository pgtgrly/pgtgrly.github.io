/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The switch for what a touch puts down gets out of the way of the words.
import { pinned, scroll, $ } from './page.js';
import { plate } from './plate/plate.js';

const bar = $('.tools');
if (bar && pinned) bar.style.transition = 'none';

// k: how far the plate has tipped up. over: the walk has come to where nothing can be put down
export const tuck = (k, over) => {
  if (!bar) return;
  const r = bar.getBoundingClientRect(),
    s = scroll(),
    onWords = plate.boxes.some(
      (b) => b[2] > r.left && b[0] < r.right && b[3] - s > r.top && b[1] - s < r.bottom,
    );
  bar.classList.toggle('tuck', (k > 0.1 && k < 0.9) || over || (k <= 0.1 && onWords));
};
