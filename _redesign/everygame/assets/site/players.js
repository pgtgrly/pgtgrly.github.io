/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the rally does to the rest of the page: it is heard, it shakes the glass, and somebody keeps count.
import { clamp } from './place.js';

const HEARD = ['hit', 'bounce', 'miss', 'bark', 'drop', 'fuse', 'bang'];
const JOLT = [[0, 0], [-9, 6], [8, -5], [-5, -4], [3, 3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })); // prettier-ignore

// every sound comes from the place where it is made
export const hear = (rally, sound) =>
  rally.on(
    (what, at) =>
      HEARD.includes(what) && sound.play(what, { pan: clamp((at?.x ?? 0) / rally.X, -1, 1) * 0.6 }),
  );

export const shake = (rally, glass) =>
  rally.on((what) => what === 'bang' && glass.animate(JOLT, { duration: 420, easing: 'linear' }));

export function tally({ best, bestYours }) {
  if (!best) return '';
  if (best === 1) return 'Longest rally: 1 hit.';
  const yours = bestYours ? `, ${bestYours === best ? 'all' : bestYours} of them yours` : '';
  return `Longest rally: ${best} hits${yours}.`;
}
