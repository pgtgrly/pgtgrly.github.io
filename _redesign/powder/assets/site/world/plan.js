/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole page, filled in cell by cell before the first frame: rock, letters, and then each chamber in its own way.
import { Grid } from './grid.js';
import { lay } from './letters.js';
import { carve } from './rock.js';
import { end } from './rooms/end.js';
import { first } from './rooms/first.js';
import { inner } from './rooms/inner.js';
import { studio } from './rooms/studio.js';
import { talks } from './rooms/talks.js';
import { writing } from './rooms/writing.js';

/* page: what measure() found. full(n, height, shade): for the hills, see rooms/end.js */
export function plan(page, full) {
  const grid = new Grid(page.W, page.H, page.S, page.tall);
  const of = carve(grid, page);
  for (const word of page.words) lay(grid, word);
  const made = { of, bomb: null, hills: null };
  const room = (i, build, ...more) => page.caves[i] && build(grid, { ...page, cave: page.caves[i] }, ...more);
  if (page.band) room(0, inner);
  else {
    room(0, first);
    made.bomb = room(1, studio) ?? null;
    room(2, talks);
    room(3, writing);
    made.hills =
      room(4, end, (n, height, shade) => {
        const cell = full(height, shade);
        if (cell) grid.st.set(cell, n);
      }) ?? null;
  }
  return Object.assign(grid, made);
}
