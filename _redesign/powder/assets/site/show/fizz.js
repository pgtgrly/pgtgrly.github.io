/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The penguin who belongs to the letters: snow, blue sand and an orange beak. He is only here while they are.
import { M } from '../look/stuff.js';

export const TALL = 96;
export const OWN = {
  shell: [M.sand, 128, 0.1, 0.75],
  belly: [M.snow, 0, 0.4, 1],
  beak: [M.sand, 22, 0.5, 1],
  eye: [M.iron, 0, 0, 0.3],
  shine: [M.snow, 0, 1, 1],
};
/* pose: roll (waddling), flap, look */
export function draw(b, { roll = 0, flap = 0, look = [0, 0], how = 'open' }) {
  b.clear();
  for (const s of [-1, 1]) b.oval('beak', s * 14, -4 - Math.max(0, s * roll) * 30, 12, 4.6);
  b.place(0, -3, roll);
  for (const s of [-1, 1]) {
    b.place(s * 29, -52, roll - s * (0.25 + flap));
    b.oval('shell', 0, 17, 8, 21);
  }
  b.place(0, -3, roll);
  b.oval('shell', 0, -45, 33, 45);
  b.oval('belly', 0, -30, 24, 28);
  for (const s of [-1, 1]) {
    b.oval('belly', s * 10, -62, 14, 15);
    if (how === 'shut') b.block('eye', s * 9 - 5, -63, 10, 2.6, 1);
    else {
      b.oval('eye', s * 8.5 + look[0], -62 + look[1], 4.6, 6.2);
      b.oval('shine', s * 8.5 + look[0] + 1.4, -64.4 + look[1], 1.7, 2);
    }
  }
  b.oval('beak', 0, -51, 9, 5);
}
export const STAND = { look: [0, 0] };
