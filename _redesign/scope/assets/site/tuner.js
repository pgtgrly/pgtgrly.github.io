/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which channel is on, and the way from one to the next.
import { state } from './state.js';
import { N } from './box.js';
import { band, reduced } from './page.js';
import { clamp } from './kit/shape.js';

import { dwell } from './dwell.js';
export const step = () => {
  const a = document.querySelectorAll('.ch');
  return a[1] ? a[1].offsetTop - a[0].offsetTop : innerHeight;
};
export const where = () => {
  const v = state.pin ?? dwell(scrollY / step(), 0.38);
  return band ? 0 : clamp(reduced && state.pin == null ? Math.round(v) : v, 0, N - 1);
};
state.shown = 0;
export const go = (i) => {
  i = clamp(i, 0, N - 1);
  const y = i * step();
  scrollTo({ top: y, behavior: reduced ? 'instant' : 'smooth' });
};
