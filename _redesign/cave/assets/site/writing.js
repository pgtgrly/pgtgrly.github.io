/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of the page, held against the wall: each block stands where the rock was blackened for it, and stays there as one walks by.
import { calm, root, stops } from './page.js';
import { go } from './tour.js';

const blocks = stops.map((el) => el.querySelector('.words'));
const out = blocks.map(() => null);
export function measure(room) {
  root.classList.toggle('tall', room.tall);
  root.style.setProperty('--size', `${room.size}px`);
  blocks.forEach((b, k) => b.style.setProperty('width', `${k ? room.wide : room.first}px`));
  return blocks.map((b) => b.offsetHeight);
}
// e: the eye, as in tour.js. D: how far away it is
export function hang(plan, e) {
  blocks.forEach((b, k) => {
    const { words, s, over } = plan.at[k];
    const z = e.s / s;
    const x = plan.W / 2 + (words.x - e.x) * e.s;
    const y = plan.H / 2 - (words.y - e.y) * e.s;
    const seen = x < plan.W && x + words.w * e.s > 0 && y < plan.H + 40 && y + words.h * e.s > -40;
    if (seen !== out[k]) {
      out[k] = seen;
      b.style.visibility = seen ? '' : 'hidden';
    }
    if (seen) b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(4)})`;
    b.classList.toggle('long', over > 0);
  });
}
// the boxes of the words that can be seen now, in pixels: the lamp keeps out of them
export const boxes = () => blocks.filter((_, k) => out[k]).map((b) => b.getBoundingClientRect());

// a link to another part of the page walks there, and so does the keyboard
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute('href').slice(1);
  const k = id === 'top' ? 0 : stops.findIndex((s) => s.id === id);
  if (k < 0) return;
  e.preventDefault();
  go(k);
  if (k) stops[k].querySelector('h2')?.focus({ preventScroll: true });
});
export const follow = (plan) => (e) => {
  const k = blocks.findIndex((b) => b.contains(e.target));
  if (k < 0 || !e.target.matches(':focus-visible')) return;
  const by = e.target.offsetTop + e.target.offsetHeight + 60 - (plan().H - 120);
  go(k, Math.max(0, by), calm ? 'instant' : 'auto');
};
