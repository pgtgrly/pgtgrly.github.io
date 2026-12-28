/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What this page is: where it is drawn, what the visitor asked for, and the names of its channels.
export const root = document.documentElement,
  spare = root.hasAttribute('data-low-power'),
  live = new AbortController(),
  signal = live.signal,
  canvas = document.querySelector('.tube'),
  band = canvas.dataset.tube === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  FIGS = ['name', 'studio', 'radar', 'wave', 'contact'],
  MAJOR = [24, 27, 30, 32, 36, 40, 45, 48];
