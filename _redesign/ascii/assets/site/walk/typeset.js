/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Gives every wall in view its lines, set to the width it has right now; and keeps the newest post being typed.
import { clamp } from '../kit/shape.js';
import { PAGE } from '../letters/kinds.js';
import { PIN, calm } from '../page.js';
import { V } from '../place/mould.js';
import { STREET } from './stops.js';

const LOOSE = 96; // the width of a page that isn't on a wall
const PACE = 46; // signs a second

export function typesetting(w) {
  const { type, place, eyes } = w;
  const slots = type.U.uSlot.value;
  const sun = V();
  const newest = { top: 0, rows: 1 }; // the wall being typed: its first row on the page, and how many there are

  function wall(page, i) {
    let [x0, x1, y0, y1, seen] = [Infinity, -Infinity, Infinity, -Infinity, 0];
    for (const corner of page.corners) {
      const q = eyes.seen(corner, page.node?.matrixWorld);
      if (!q) {
        // a corner behind you: the wall goes past the edge of the page
        [x0, x1, y0] = [Math.min(x0, 0), Math.max(x1, type.cols), Math.min(y0, 0)];
        continue;
      }
      seen++;
      [x0, x1] = [Math.min(x0, q[0]), Math.max(x1, q[0])];
      [y0, y1] = [Math.min(y0, q[1]), Math.max(y1, q[1])];
    }
    if (!seen || x1 < 0 || x0 > type.cols) return;
    x0 = clamp(x0, 0, type.cols);
    x1 = clamp(x1, 0, type.cols);
    const across = Math.max(8, Math.floor(x1 - x0 - 1.6));
    slots[i].set(Math.round(x0 + 0.6), Math.round(Math.max(y0, -0.5) + 0.8), across, 0);
    type.wrap(i, Math.min(250, across));
    if (i === place.newest.page) Object.assign(newest, { top: slots[i].y, rows: Math.max(1, y1 - y0 - 2) });
  }

  return {
    newest,
    done: PIN ? 0.45 : calm ? 1 : 0, // how much of the newest wall is typed
    tick() {
      place.pages.list.forEach((page, i) => {
        if (page.corners) return wall(page, i);
        type.wrap(i, LOOSE);
        slots[i].set(0, 0, LOOSE, 0);
      });
      const q = eyes.seen(sun.copy(eyes.eye).addScaledVector(place.U.uSun.value, 300));
      if (q) slots[PAGE.sun].set(Math.round(q[0]) - 48, Math.round(q[1]) - 20, LOOSE, 0);
      const line = this.done * newest.rows;
      const row = Math.floor(line);
      const column = Math.floor((line - row) * type.long(place.newest.page, row));
      type.U.uTyping.value.set(this.done < 1 ? place.newest.page : -1, row, column);
    },
    // he starts when you come round the corner, and stops when he is done
    type(dt) {
      const [i, , x] = w.at;
      if (this.done >= 1 || i !== STREET || x > 0.3) return false;
      const signs = newest.rows * Math.max(20, slots[place.newest.page].z);
      this.done = Math.min(1, this.done + (dt * Math.max(PACE, signs / 24)) / signs);
      return true;
    },
  };
}
