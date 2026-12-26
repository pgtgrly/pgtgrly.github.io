/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What was asked of this page: how it was opened, and how calm it should be.
import * as T from './kit/three.min.js';

export const root = document.documentElement,
  q = new URLSearchParams(location.search),
  slow = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still'),
  pin = q.has('u') ? +q.get('u') : null,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  KEEP = 'trip-calm';
