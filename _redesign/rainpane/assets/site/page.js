/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page this window is in, how it is being looked at, and what everybody needs to know about this moment.
export const root = document.documentElement,
  spare = root.hasAttribute('data-low-power'),
  canvas = document.querySelector('.pane'),
  band = canvas.dataset.pane === 'band', // the strip of wet glass on the blog's pages
  query = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || query.has('still'), // nothing moves by itself
  pinned = query.has('u'), // one moment, held for a photograph
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  parts = $$('.part');

export const NAME = 0,
  JOB = 1,
  STUDIO = 2,
  TALKS = 3,
  WRITING = 4,
  HELLO = 5;

// W, H: the pane in pixels. A: its width when its height is 1; every place on the glass is measured like that, from the top left.
export const now = {
  W: 0,
  H: 0,
  A: 1,
  t: 0, // seconds since the start
  u: 0, // where the page is, from 0 to 5
  flash: 0, // lightning
  dark: 0, // the power is out: 0 to 1
};
export const tall = () => now.W < now.H * 0.95;
export const calm = () => still || pinned;
