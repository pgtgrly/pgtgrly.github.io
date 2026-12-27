/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is on the plate right now. One object, so that everybody who works on it sees the same plate. Places are in page pixels.
import { above } from '../page.js';
export const MARGIN = 48; // the trail reaches this far past the edges of the screen

export const plate = {
  t: 0, // seconds since the start
  W: 0,
  H: 0,
  top: 0, // how far down the page we are
  long: 0, // how long the plate is
  net: null, // the mould: see mould/
  boxes: [], // words, which it goes round
  shapes: [], // what it has grown into: see letters.js and mark.js
  oats: [], // oats that belong to a link
  given: [], // oats that somebody put down
  salt: [],
  dust: [], // drops in the air
  bomb: null,
  guest: null,
  word: null, // the featured app's letters
  sign: null, // the word or the picture that belongs to the app being shown
  tool: 'oat',
  ptr: null, // where the pointer was last, and when
};
// the point where something is, in the page
export const at = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top + (el.closest('.studio') ? above() : scrollY), w: r.width, h: r.height };
};
export const tight = (el) => {
  const r = document.createRange();
  r.selectNodeContents(el);
  return r.getBoundingClientRect();
};
// drops thrown out from a point. o: how many, how fast, how big, which colours
export const splash = (
  x,
  y,
  { n = 7, fast = 120, up = 35, big = 5, last = 0.5, inks = [[1, 0.72, 0.1]] } = {},
) => {
  for (let i = 0; i < n; i++)
    plate.dust.push({
      x,
      y,
      z: 4,
      vx: (Math.random() - 0.5) * fast,
      vy: (Math.random() - 0.5) * fast,
      vz: up + Math.random() * up * 1.2,
      s: 2.5 + Math.random() * big,
      a: 0,
      life: 0.5 + Math.random() * last,
      c: inks[i % inks.length],
    });
};
