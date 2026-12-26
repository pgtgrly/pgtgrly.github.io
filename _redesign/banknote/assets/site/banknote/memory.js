/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the note looks like by now, kept in the visitor's browser until the next visit.
import { clamp } from './gl.js';
import { note, pinned, still } from './note.js';

const store = 'banknote-worn';
export const keep = (clear) => {
  if (pinned || still) return;
  try {
    clear
      ? localStorage.removeItem(store)
      : localStorage.setItem(
          store,
          JSON.stringify({
            w: +note.worn.toFixed(2),
            c: note.creases.length > 0,
            s: note.spills.map((s) => [s.x / note.NW, s.y / note.NH, s.R, s.s].map((v) => +v.toFixed(3))),
          }),
        );
  } catch {
    /* private window */
  }
};
export function recall(crease) {
  try {
    const k = JSON.parse(localStorage.getItem(store));
    if (!k) return;
    note.worn = clamp(+k.w || 0);
    if (k.c) note.creases = crease().lines;
    note.spills = (k.s || [])
      .slice(0, 6)
      .map(([x, y, R, s]) => ({ x: x * note.NW, y: y * note.NH, R, s, t: 9 }));
  } catch {
    /* nothing kept */
  }
}
