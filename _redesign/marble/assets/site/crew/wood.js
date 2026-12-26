/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two of them are made of: the workshop's own scraps. Maple, walnut, brass and tins of paint, all in one material.
import { paint, painted } from '../kit/geo.js';

// The roughness says which of them is bare wood, and that gets a grain
const BARE = 0.52;
export const maple = (g) => paint(g, '#d9a05a', BARE);
export const walnut = (g) => paint(g, '#6b3417', BARE);
export const pale = (g) => paint(g, '#f0cf98', BARE);
export const brass = (g) => paint(g, '#e0a043', 0.24, 1);
export const orange = (g) => paint(g, '#ee7413', 0.27);
export const teal = (g) => paint(g, '#23766f', 0.27);
export const red = (g) => paint(g, '#b3261a', 0.25);
export const ink = (g) => paint(g, '#10161f', 0.1);
export const glow = (g) => paint(g, '#cdf5cf', 0.3, 0, 1.9);

export const timber = () =>
  painted({
    coat: 1,
    key: 'toy',
    frag: `if(abs(pr-${BARE})<.02){vec3 q=vO*vec3(7.,1.6,7.);float a=sin(q.x*1.7+sin(q.y*1.9+q.z)*1.3+q.z*2.3),b=fract(sin(dot(floor(vO.xz*90.),vec2(12.9,78.2)))*43758.5);diffuseColor.rgb*=.80+.20*a*a+.10*b;}`,
  });
