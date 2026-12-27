/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rest the light at a tap until the walk resumes.
import { hand } from './aim.js';
export function fingers({ spot, tap }) {
  addEventListener('click', (e) => {
    if (e.target.closest?.('a,button,.words,.exits,.top')) return;
    Object.assign(hand, { x: e.clientX, y: e.clientY, on: true });
    tap(...spot(hand.x, hand.y));
  });
  addEventListener(
    'scroll',
    () => {
      hand.on = false;
    },
    { passive: true },
  );
}
