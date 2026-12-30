/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the visitor's eye is, and where a point of the valley is seen from there. It always looks straight into the picture:
// x goes to the right, y down, and the way leads towards smaller z. Lengths are metres, more or less.
import { clip } from './paintbox.js';

export function eye([x, y, z], F, W, H) {
  const cx = W / 2,
    cy = H / 2;
  return {
    x,
    y,
    z,
    F,
    W,
    H,
    // px for a metre at this depth. 0 when it is behind the eye
    scale: (at) => (z - at > 0.05 ? F / (z - at) : 0),
    px: (a, at) => cx + ((a - x) * F) / (z - at),
    py: (b, at) => cy + ((b - y) * F) / (z - at),
    // the other way round: what lies under a dot of the window, at that depth
    under: (px, py, at) => [x + ((px - cx) * (z - at)) / F, y + ((py - cy) * (z - at)) / F],
  };
}
// 0 right before the eye, 1 at the horizon
export const far = (metres) => clip(Math.log(Math.max(1.2, metres) / 1.2) / Math.log(75));
