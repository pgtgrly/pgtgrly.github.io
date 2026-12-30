/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How large everything in the lantern is. Its wall is one away from the middle on every side, and y goes up.
// Around it an angle of 0 is where the name stands, and it grows to the right for somebody who sits inside.
export const TAU = Math.PI * 2,
  FOOT = -1.18, // where the paper ends below
  HEAD = 1.66, // and above
  RIB = 0.158, // from one hoop of bamboo to the next
  TRAY = [-0.52, 0.66], // the lacquer tray that the candle stands on: how high, how wide
  WICK = [0, -0.33, 0],
  RING = [0.55, -0.42, 0.88], // the wire with the paper animals: how far out, where it begins, how tall
  VANES = [1.16, 0.84], // the paper wheel in the hot air: how high, how wide
  REACH = 0.06; // how far around a cut the map of cuts knows about it
export const wall = (a, y, r = 1) => [Math.sin(a) * r, y, -Math.cos(a) * r];
export const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
