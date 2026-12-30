/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far down each stretch of the page you set off and arrive. The words of a place slide up and away while the
// city goes past, and the next ones come in from below as you get there: see .words in site.css.
import { smooth } from './kit/shape.js';
const LEG = [0.24, 0.76];
const LEGS = { 0: [0.01, 0.6], 5: [0.24, 0.94] };

// from a place on the page to a place on the walk, both counted in stops
export function pace(u) {
  const i = Math.max(0, Math.min(5, Math.floor(u)));
  return i + smooth(...(LEGS[i] ?? LEG), u - i);
}
