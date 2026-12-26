/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What colour the powder is, part by part.
import { glass } from '../stops/work.js';
import { POWDER } from '../page.js';
import { across, radial } from './pour.js';

export const painter = (f) => (x, r, path) => {
  x.fillStyle = f(x, r);
  x.fill(path, 'evenodd');
};
const ROUND = {
  draw: ['yellow', 'orange', 'pink', 'violet'],
  sw: ['yellow', 'orange', 'red', 'pink'],
  nw: ['sky', '#4f8dff', 'violet', 'pink'],
  ne: ['yellow', 'green', 'blue', 'violet'],
  s1: ['yellow', 'orange', 'red'],
  s2: ['sky', 'blue'],
  s3: ['yellow', 'red'],
  s4: ['pink', 'violet'],
  s5: ['yellow', 'orange'],
  s6: ['pink', 'orange'],
  s7: ['yellow', 'green'],
  s8: ['orange', 'pink', 'violet'],
};
const COLOUR = {
  work: glass,
  talks: painter((x, r) => {
    const G = x.createLinearGradient(0, r.z1, 0, r.z2);
    ['yellow', 'orange', 'pink', 'violet'].forEach((c, i) => G.addColorStop(i / 3, POWDER[c]));
    return G;
  }),
  studio: painter(across('sky', '#5aa4ff', 'blue')),
  writing: painter(across('yellow', 'orange', 'pink', 'orange', 'yellow')),
};
// null: that part of the line keeps the bare stone inside it
export const fill = (p) => COLOUR[p.id] || (ROUND[p.id] ? painter(radial(...ROUND[p.id])) : null);
