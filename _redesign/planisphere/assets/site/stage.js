/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the page gives the picture: its canvas, its stops, the room the words take, and what the visitor asked for.
import { rad } from './sky.js';

export const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
export const root = document.documentElement,
  scope = new AbortController(),
  signal = scope.signal,
  spare = root.hasAttribute('data-low-power'),
  canvas = $('.sky'),
  band = canvas.dataset.sky === 'band', // the strip at the top of the blog and the posts
  query = new URLSearchParams(location.search),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still'),
  pinned = query.has('u'), // held at one stop, for photographs
  phone = Math.min(innerWidth, innerHeight) < 560,
  stops = $$('[data-at]');

// the picture: small pixels across and down, how many to a pixel of the page, and how wide it is for its height.
// boxes: where the words of each stop stand (middle and half size, the picture being 2 by 2). tops: where each stop starts on the page
export const pic = { W: 0, H: 0, dpr: 1, scale: 1, asp: 1, boxes: [], tops: [] };
export const tall = () => pic.asp < 0.8;

// half the height of the picture, on the sheet the sky is unrolled on
export const fovAt = (f) => {
  const k = 2 * Math.tan((f * rad) / 4);
  return tall() ? k * 0.94 : k;
};
// a point of the window, on that sheet
export const onSheet = (x, y, K) => [
  ((x / canvas.clientWidth) * 2 - 1) * K * pic.asp,
  (1 - (y / canvas.clientHeight) * 2) * K,
];

export function measure() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  pic.tops = stops.map((s) => s.getBoundingClientRect().top + scrollY);
  pic.boxes = stops.map((s) => {
    const c = s.querySelector('.copy');
    if (!c) return null;
    const kids = [...c.children].filter((e) => e.offsetHeight),
      box = (e) => e.getBoundingClientRect(),
      // on a phone the note under the words may lie on the picture: it does not count
      all = kids.filter((e) => !tall() || !e.matches('.aside')).map(box),
      x0 = Math.min(...all.map((r) => r.left)),
      x1 = Math.max(...all.map((r) => r.right)),
      foot = Math.max(...all.map((r) => r.bottom)),
      high = Math.max(20, foot - Math.min(...all.map((r) => r.top))),
      under = Math.max(...kids.map((e) => box(e).bottom)) - foot,
      y1 = innerHeight - parseFloat(getComputedStyle(c).paddingBottom) - under,
      y0 = y1 - high;
    return [(x0 + x1) / w - 1, 1 - (y0 + y1) / h, ((x1 - x0) / w) * 0.92, (high / h) * 0.8];
  });
}
