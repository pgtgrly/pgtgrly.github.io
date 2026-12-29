/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The switch for what a touch puts down gets out of the way of the words.
import { pinned, above, $, $$ } from './page.js';
import { plate } from './plate/plate.js';

const bar = $('.tools'),
  labels = $$('.stage .say, .stage .spot'),
  treat = $('.treat');
if (bar && pinned) bar.style.transition = 'none';

const overlaps = (r, b) =>
  b.width && b.left < r.right + 4 && b.right > r.left - 4 && b.top < r.bottom + 4 && b.bottom > r.top - 4;

const rest = (k, forest) => {
  // The ground below Talks and Writing still takes salt and oats. Only
  // the dive and spore forest have no feeding. A jump back to the plate
  // can leave the last forest frame in memory until the next dive.
  if (k > 0.1 && (k < 0.9 || forest)) return true;
  const r = bar.getBoundingClientRect();
  if (k > 0.1) return labels.some((el) => overlaps(r, el.getBoundingClientRect()));
  const s = above();
  return (
    (treat && overlaps(r, treat.getBoundingClientRect())) ||
    plate.boxes.some((b) => b[2] > r.left && b[0] < r.right && b[3] - s > r.top && b[1] - s < r.bottom)
  );
};

let y, tilt, boxes, hidden;
export const tuck = (k, forest) => {
  if (!bar) return;
  // The boxes are replaced on resize, font load and every app change.
  // Idle animation leaves the fixed switch and the type in place.
  if (scrollY === y && tilt === k && boxes === plate.boxes && hidden === forest) return;
  y = scrollY;
  tilt = k;
  boxes = plate.boxes;
  hidden = forest;
  const away = rest(k, forest);
  if (bar.inert !== away) bar.inert = away;
  bar.classList.toggle('tuck', away);
};
