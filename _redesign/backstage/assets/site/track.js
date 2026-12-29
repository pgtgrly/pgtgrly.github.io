/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { clamp, mix } from './kit/shape.js';

// The travelling stage. A phone on its side can be shorter than a
// single painted flat. Let the audience read all the way down the set
// before the change of scene. Move boards, actors and print together,
// reusing the same frame as the reader scrolls in reduced motion.
// Show the back of the page long enough to tug on the ropes, then
// roll it away within the next swipe. The later acts carry full lists.
const AT = [0, 1.22, 1.82, 3.22, 4.62, 6.02];
const REST = 0.315;
const front = document.body;
const points = AT.slice();
let view = 0;
let pan = 0;
let spill = 0;
let short = false;
const reading = (i) => (i === 0 && short ? 0 : spill);

function slide(y) {
  const top = Math.round(y);
  if (top === pan) return;
  pan = top;
  front.style.setProperty('--pan', -pan + 'px');
}
export function measure(height, visible, compact) {
  short = compact;
  slide(0);
  view = visible;
  spill = Math.max(0, height - view);
  // In landscape the title and the links fit on the first page.
  // Travel down the back of the set only after the page has turned.
  // Count any scrolling needed to read the title towards its approach
  // to the turn. Keep room to see the turn itself on very short screens.
  const approach = Math.min(reading(0), view * 0.4);
  for (let i = 1; i < AT.length; i++) {
    points[i] = AT[i] * view + (i - Number(short)) * spill - approach;
  }
  front.style.setProperty('--track', Math.ceil(points.at(-1) + spill + view) + 'px');
}
export const onStage = (y) => y + pan;
export function position(u, board) {
  const i = Math.min(AT.length - 2, Math.floor(u)),
    f = u - i;
  if (Number.isInteger(u)) {
    if (!spill || !board) return points[u];
    const edge = board.y0 + board.ph;
    // Keep the chosen card together, just above the controls.
    const pad = front.closest('.still') ? 12 : 68;
    return points[u] + clamp((edge + pad - view) / spill) * spill;
  }
  return mix(points[i] + reading(i), points[i + 1], REST + f * (1 - 2 * REST));
}
export function where() {
  const y = scrollY;
  let i = 0;
  while (i < AT.length - 1 && y >= points[i + 1]) i++;
  const length = reading(i);
  const travel = Math.min(length, Math.max(0, y - points[i]));
  if (i === AT.length - 1 || travel < length) {
    slide(travel);
    return i;
  }
  const change = points[i] + length,
    distance = (y - change) / (points[i + 1] - change),
    f = clamp((distance - REST) / (1 - 2 * REST));
  slide(length * (1 - f));
  return i + f;
}
