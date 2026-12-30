/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the light behaves in each place, for lamp.js.
//
//   dim     what a thing looks like that no light reaches: its share of red, green and blue
//   light   the colour of the light
//   far     how far it gets, in windows
//   haze    how much of it hangs in the air, so that rays can be seen
//   glow    how much what burns lights up its surroundings
//   rim     how wide the bright edge is on the side of a thing that faces the light, in px
//   thick   px of a solid thing that stop all light: a small number makes dark shadows
//   shade   how much of the light a shadow takes away. Left out, it is all of it
import { mix } from './draw.js';

export const LIT = {
  plain: { dim: [1, 1, 1], light: [1, 0.86, 0.55], far: 0.5, haze: 0, glow: 0.35, rim: 0, thick: 60 },
  dark: {
    dim: [0.09, 0.07, 0.17],
    light: [1, 0.74, 0.42],
    far: 0.5,
    haze: 0.3,
    glow: 0.7,
    rim: 3,
    thick: 30,
  },
  sun: { dim: [0.6, 0.48, 0.74], light: [1, 0.7, 0.42], far: 0.62, haze: 0.3, glow: 0.62, rim: 4, thick: 60 },
  space: {
    dim: [0.66, 0.6, 0.82],
    light: [1, 0.68, 0.4],
    far: 1.1,
    haze: 0.36,
    glow: 0.55,
    rim: 4,
    thick: 70,
  },
  day: { dim: [0.96, 0.96, 1], light: [1, 0.86, 0.56], far: 1.3, haze: 0.2, glow: 0.45, rim: 3, thick: 90 },
  night: {
    dim: [0.76, 0.72, 0.92],
    light: [1, 0.68, 0.36],
    far: 0.95,
    haze: 0.42,
    glow: 0.8,
    rim: 4,
    thick: 40,
  },
  ground: {
    dim: [0.56, 0.44, 0.62],
    light: [1, 0.74, 0.36],
    far: 0.62,
    haze: 0.32,
    glow: 0.7,
    rim: 5,
    thick: 40,
  },
  cells: {
    dim: [0.66, 0.74, 0.72],
    light: [0.95, 0.95, 0.5],
    far: 0.75,
    haze: 0.22,
    glow: 0.7,
    rim: 4,
    thick: 50,
  },
  works: {
    dim: [0.8, 0.86, 0.92],
    light: [1, 0.86, 0.46],
    far: 0.7,
    haze: 0.2,
    glow: 0.5,
    rim: 4,
    thick: 90,
    shade: 0.8,
  },
  mind: {
    dim: [0.78, 0.72, 0.9],
    light: [1, 0.74, 0.5],
    far: 0.7,
    haze: 0.26,
    glow: 0.7,
    rim: 4,
    thick: 60,
    shade: 0.75,
  },
  edge: {
    dim: [0.78, 0.74, 0.92],
    light: [0.86, 0.66, 1],
    far: 0.95,
    haze: 0.22,
    glow: 0.7,
    rim: 4,
    thick: 80,
    shade: 0.7,
  },
};
// a mood on the way from one to another
export function blended(a, b, k) {
  const some = (p = 1, q = 1) => (Array.isArray(p) ? p.map((v, i) => mix(v, q[i], k)) : mix(p, q, k));
  return Object.fromEntries(Object.keys(a).map((what) => [what, some(a[what], b[what])]));
}
