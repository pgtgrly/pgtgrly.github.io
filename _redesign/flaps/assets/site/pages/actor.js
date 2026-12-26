/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A drawn figure that moves about on a page: it stands on top of whatever is there, and the cards turn back behind it.
import { groundOf, isLong } from '../wall/paint.js';

/* running: how long the drawn legs stay as they are, in seconds, and how many cards further he is each time */
export const STRIDE = 0.24;
export const reach = (grid) => (grid.tall ? 3 : 4);

export class Actor {
  #over = new Map(); // the modules it stands on now
  /* lift: how far it stands out of the wall, beside how far it was drawn to */
  constructor(wall, lift = 1) {
    this.wall = wall;
    this.lift = lift;
  }
  get gone() {
    return this.#over.size === 0;
  }
  has(n) {
    return this.#over.has(n);
  }
  /* parts: [{ figure, i, x, y, turned }], the first one in front of the others. It never stands on the page's words */
  show(parts) {
    const { cards, grid } = this.wall;
    const { page } = cards;
    const now = new Map();
    for (const { figure, i, x, y, turned = false } of parts)
      for (let b = 0; b < figure.h; b++)
        for (let a = 0; a < figure.w; a++) {
          if (!grid.has(x + a, y + b)) continue;
          const n = grid.id(x + a, y + b);
          const under = page.f[n];
          const f = figure.face(i, a, b, groundOf(under), turned);
          if (f < 0 || now.has(n) || isLong(under)) continue;
          now.set(n, f);
          cards.set(n, f, 0, true);
          cards.to[n] = Math.max(page.r[n] * 0.5, figure.rise(i, a, b, turned) * this.lift);
        }
    for (const n of this.#over.keys()) if (!now.has(n)) cards.rest(n, 0, true);
    this.#over = now;
    const { x, y, figure } = parts[0];
    this.at = { x, y, w: figure.w, h: figure.h };
  }
  leave() {
    const { cards } = this.wall;
    for (const [n, f] of this.#over) if (cards.want[n] === f) cards.rest(n, Math.random() * 0.2);
    this.#over.clear();
  }
  /* the wall has turned to another page, or been laid out again */
  forget() {
    this.#over.clear();
  }
  covers(x, y) {
    const a = this.at;
    return !this.gone && x >= a.x - 0.5 && y >= a.y - 0.5 && x < a.x + a.w && y < a.y + a.h;
  }
}
