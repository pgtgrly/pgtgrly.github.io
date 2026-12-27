/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Live type stays on the page. Shade the dark air behind it as the oats pass below.
import { $$ } from '../page.js';
import { trip } from './trip.js';

const PLACES = 8; // as many quiet places as the shader has room for
const labels = $$('.stage .say, .stage .spot');
export const nothing = new Array(PLACES * 4).fill(0);
let words = nothing;
export const quiet = () => words;
export const say = () => {
  const { W, H } = trip;
  words = [];
  for (const el of labels) {
    if (words.length >= PLACES * 4) break;
    const r = el.getBoundingClientRect();
    if (r.width && r.bottom > 0 && r.top < H)
      words.push((r.left - 14) / W, (r.top - 10) / H, (r.right + 14) / W, (r.bottom + 10) / H);
  }
  words = words.concat(nothing).slice(0, PLACES * 4);
};
