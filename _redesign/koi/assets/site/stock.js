/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// In a scroll, the shortest side limits how far a printed detail can be enlarged.
// Keep one set of prints for both orientations, with headroom for the slant of the paper.
import { min, max, paper } from './paintbox.js';

const across = min(innerWidth, innerHeight) * min(2, devicePixelRatio || 1);
const press = min(1, max(0.49, across / 1140));
export const titleScale = min(1, max(0.61, across / 1010));
export function block(w, h, draw, density = 1) {
  return paper(w, h, draw, press * density);
}
