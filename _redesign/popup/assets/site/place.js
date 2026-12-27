/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which spread lies open, and how far the page has turned.
import { dwell } from './dwell.js';
import { SPREADS } from './spreads.js';
import { w, scene } from './lamp.js';
import { band, reduced } from './page.js';
import { state } from './state.js';
import { clamp } from './kit/shape.js';

/* the spreads. Made one at a time, the first before anything is shown */
export const pops = [];
export const build = (i) => {
  if (pops[i]) return pops[i];
  const p = SPREADS[i](w);
  p.i = i;
  p.group.scale.setScalar(p.S);
  p.group.position.set(0, 0, p.Z0);
  p.group.visible = false;
  scene.add(p.group);
  pops[i] = p;
  return p;
};
export const N = band ? 1 : SPREADS.length;
/* where we are: 0 is the first spread, 1.5 is half way through turning the second page */
export const light = 1;
const acts = [...document.querySelectorAll('.spread')];
export const step = () => (acts[1] ? acts[1].offsetTop - acts[0].offsetTop : innerHeight);
export const where = () => {
  const v = state.pin ?? dwell(scrollY / step(), 0.3);
  return clamp(reduced && state.pin == null ? Math.round(v) : v, 0, N - 1);
};
