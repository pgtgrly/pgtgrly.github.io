/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours of the town, as four printing inks each.

export const N = [0, 0, 0, 0],
  I = {
    paper: N,
    cream: [0.22, 0, 0, 0],
    sand: [0.45, 0.06, 0, 0],
    sun: [1, 0, 0, 0],
    amber: [1, 0.3, 0, 0],
    blush: [0, 0.24, 0, 0],
    rose: [0.05, 0.55, 0, 0],
    pink: [0, 1, 0, 0],
    coral: [0.55, 0.72, 0, 0],
    red: [1, 1, 0, 0],
    ice: [0, 0, 0.2, 0],
    sky: [0, 0, 0.48, 0],
    blue: [0, 0, 1, 0],
    mint: [0.42, 0, 0.34, 0],
    leaf: [0.95, 0, 0.72, 0],
    lilac: [0, 0.12, 0.1, 0.36],
    violet: [0, 0.3, 0.3, 0.9],
  },
  shade = (c, k = 0.42) => [c[0], c[1], Math.min(1, c[2] + 0.1), Math.min(1, (c[3] || 0) + k)],
  tint = (c, k) => c.map((v) => v * k);
export const WALLS = [I.cream, I.blush, I.sand, I.ice, I.amber, I.coral, I.mint, I.paper, I.sun, I.rose],
  ROOFS = [I.red, I.blue, I.coral, I.violet, I.leaf, I.amber];
// Where the five stops are along the street.
export const X = [0, 62, 128, 196, 262];
