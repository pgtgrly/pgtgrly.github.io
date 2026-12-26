/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every file here wants to know about the page it is on.
import { loaded } from './faces.js';
await loaded;

const root = document.documentElement,
  canvas = document.querySelector('.book'),
  band = canvas.dataset.book === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  PI = Math.PI;

export { root, canvas, band, q, reduced, still, PI };
