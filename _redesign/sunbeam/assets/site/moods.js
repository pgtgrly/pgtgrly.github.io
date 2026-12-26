/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the light behaves in each place, for lamp.js.
//
//   dim     what a thing looks like that no light reaches: its share of red, green and blue
//   light   the colour of the light
//   far     how far it gets, in windows
//   haze    how much of it hangs in the air, so that rays can be seen
//   glow    how much what burns lights up its surroundings
//   rim     how wide the bright edge is on the side of a thing that faces the light, in px
//   thick   px of a solid thing that stop all light: a small number makes hard shadows
import { mix } from './draw.js';

export const LIT = {
  plain: { dim: [1, 1, 1], light: [1, 0.86, 0.55], far: 0.5, haze: 0, glow: 0.35, rim: 0, thick: 60 },
  dark: { dim: [0.09, 0.07, 0.17], light: [1, 0.74, 0.42], far: 0.5, haze: 0.3, glow: 0.7, rim: 3, thick: 30 },
  sun: { dim: [0.4, 0.32, 0.5], light: [1, 0.72, 0.4], far: 0.62, haze: 0.42, glow: 0.8, rim: 4, thick: 34 },
};
// a mood on the way from one to another
export function blended(a, b, k) {
  const some = (p, q) => (Array.isArray(p) ? p.map((v, i) => mix(v, q[i], k)) : mix(p, q, k));
  return Object.fromEntries(Object.keys(a).map((what) => [what, some(a[what], b[what])]));
}
