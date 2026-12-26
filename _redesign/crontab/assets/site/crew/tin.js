/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Printed tin, as wind-up toys are made of it: bright varnish, folded seams, rivets, and scratches down to the bare metal.
import { TAU } from '../kit/shape.js';
import { V, at, ball, can, join, ring, pipe, paint, painted } from '../kit/geo.js';
import { GRAIN } from '../parts/dolls.js';

const INK = {
  orange: '#ee5a1c',
  deep: '#a63a0e',
  cream: '#f8ecd2',
  dark: '#16262b',
  brass: '#e0ab4a',
  steel: '#aeb4ba',
  red: '#c8281c',
  mint: '#9ff7c4',
};
export const TIN = painted({
  coat: 0.9,
  head: GRAIN,
  frag: 'float w1=cn(vO*13.),w2=cn(vO*41.+3.);diffuseColor.rgb*=.92+.13*w1;float worn=smoothstep(.775,.79,w1*.55+w2*.5)*step(vM.y,.01)*step(vM.z,.01);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.61,.63),worn);pr=mix(pr,.36,worn);pm=mix(pm,1.,worn);',
  key: 'tin',
});
export const tin = (g, c, rough = 0.3) => paint(g, INK[c], rough);
export const metal = (g, c = 'steel', rough = 0.28) => paint(g, INK[c], rough, 1);
export const lit = (g, c = 'mint', glow = 1.5) => paint(g, INK[c], 0.25, 0, glow);
export const rivet = (x, y, z) => metal(at(ball(0.017, 10, 8), x, y, z), 'brass');

// a coil standing on y = 0, one unit high: stretched, it is a spring
export const coil = (r, turns, thick = 0.013) =>
  pipe(
    Array.from({ length: turns * 10 + 1 }, (_, i) => {
      const a = (i / 10) * TAU;
      return V(Math.cos(a) * r, i / (turns * 10), Math.sin(a) * r);
    }),
    thick,
    6,
    turns * 18,
  );

// the key that winds a toy up: its stem comes out along z
export const windKey = (s = 1) =>
  metal(
    join([
      at(can(0.022, 0.022, 0.17, 12), 0, 0, 0.085, Math.PI / 2),
      at(ring(0.085, 0.024, 26, 10), 0.105, 0, 0.17),
      at(ring(0.085, 0.024, 26, 10), -0.105, 0, 0.17),
      at(ball(0.036, 12, 10), 0, 0, 0.17),
    ]).scale(s, s, s),
    'brass',
    0.22,
  );
