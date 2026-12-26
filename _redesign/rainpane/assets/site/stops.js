/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each of the six stops adds to its heading. A stop can have: open(glass) → lines to draw, step(dt, w), draw(light), uniforms for the pane,
// press(x, y) → true when it answered, or 'hold' when it wants move(x, y) and leave() as well, and breathe(x, y).
import { Drop } from './drop.js';
import { Studio } from './studio.js';
import { Talks } from './talks.js';
import { Race } from './race.js';
import { Hello } from './hello.js';

export const stops = (w) => [
  { open: () => [] },
  new Drop(w),
  new Studio(w),
  new Talks(w),
  new Race(w),
  new Hello(w),
];
