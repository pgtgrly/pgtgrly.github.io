/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which rooms of the wide clock have too many words for their two doors. Those get one flap, as the studio has, and it may be as long as its words.
import { L } from './places.js';
import { $, $$, band, tall } from './page.js';

export const LEAST = 17.5; // the smallest size for a list: its notes are 0.86 of that, 15 pixels
const LETTER = 0.6; // every letter of the typeface is this wide
const lines = (text, columns) => {
  let n = 1;
  let x = 0;
  for (const word of text.trim().split(/\s+/)) {
    if (x && x + word.length > columns) {
      n++;
      x = 0;
    }
    x += word.length + 1;
  }
  return n;
};
// how high the words on a door get at that size
const height = (leaf, wide) =>
  [...leaf.children].reduce((sum, e) => {
    const k = e.matches('h2') ? 1.62 : e.matches('.big') ? 1.24 : 1;
    const parts = e.innerHTML.split(/<br>|<span/).map((s) => s.replace(/^[^<]*>|<[^>]*>/g, ''));
    const n = parts.reduce((all, s) => all + lines(s, wide / (LEAST * LETTER * k)), 0);
    return sum + (n * 1.36 * k + 0.72) * LEAST;
  }, 0);
export function full(i) {
  const leaves = $(`[data-job="${i + 1}"] .leaves`);
  if (tall || band || i === 1 || !leaves) return false;
  const s = Math.min(innerWidth / 5.2, innerHeight / 2.9);
  const [w, h] = L.leaves[i];
  const long = $$('.leaf', leaves).some((e) => height(e, w * 0.78 * s) > (h - w * 0.24) * s);
  if (long) leaves.classList.add('flap', 'one');
  return long;
}
