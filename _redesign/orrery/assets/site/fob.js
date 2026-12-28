/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tiny gilt watch fob keeps the engraver company while the letter dies are in place.
import { place, oval, brush, sin, cos, wash } from './paintbox.js';
import { night, bone, gold, garnet, ivory, shade, turn, bolt, plate, lens, sheet, dash } from './forge.js';

function charm(c) {
  oval(c, 0, 1, 38, 43, night, 0, turn(c, 0, 0), 5);
  oval(c, 0, 15, 29, 23, wash(c, 0, -25, 9, 36, bone, ivory, '#b7712c'));
  for (const side of [-1, 1]) {
    oval(c, side * 14, -10, 16, 22, bone, side * 0.08);
    oval(c, side * 13, -9, 5, 8, night, -0.03);
    oval(c, side * 11, -12, 1.5, 2, bone);
    oval(c, side * 19, 42, 16, 8, gold[2], -0.17 * side, shade, 2);
  }
  brush(c, 'M-12 5L0 1L12 5L0 13Z', gold[4], shade, 2);
  plate(c, -33, 12, 66, 11, 5, wash(c, -29, 5, 27, 20, ...gold), shade, 2);
  lens(c, 0, 20, 8, garnet);
  bolt(c, 0, 34, 4, 0.48);
}
let body;
export function guest(c, t, lift) {
  body ??= sheet(91, 107, charm, 1.27);
  // A small enamel watch fob checks the action of the mainspring.
  place(c, 0, -351 - 5 * lift, 0.06 * cos(t * 2.3) + 0.13 * lift, 0.93, () => {
    for (const side of [-1, 1]) {
      place(c, 33 * side, -6, -side * (0.49 + 0.47 * sin(3 * t) + 0.58 * lift), 1, () => {
        oval(c, 0, 17, 9, 22, night, 0, gold[2], 2.4);
        dash(c, -5, 9, -5, 23, '#baf4fc', 1.9);
      });
    }
    body(c);
  });
}
