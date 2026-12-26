/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The list of icy things that the moon's shader reads: one row each, with where it is, how it is turned, and its flat sides.
import { COLS, ROWS, SIDES } from '../glsl/moon.js';

export class Table {
  rows = new Float32Array(ROWS * COLS * 4);
  count = 0;
  clear() {
    this.count = 0;
  }
  /* at, far: where, and how far its corners reach. turned: three columns. seed: tells one thing's ice from another's.
     pivot: the point it is held by. glass: how clear. plate: has hills on top. face: half width and height of the words on it, their layer.
     red: 1, or less when the hole has reddened its light */
  put({
    at,
    far,
    turned,
    sides,
    seed = 0,
    pivot = [0, 0, 0],
    glass = 0,
    plate = 0,
    face = [0, 0, 0],
    red = 1,
  }) {
    if (this.count >= ROWS) return;
    const o = this.count++ * COLS * 4;
    const [x, y, z] = turned;
    this.rows.set(
      [...at, far, ...x, seed, ...y, sides.length, ...z, plate, ...pivot, glass, ...face, red],
      o,
    );
    sides.slice(0, SIDES).forEach((side, i) => this.rows.set(side, o + 24 + i * 4));
  }
  get used() {
    return this.rows.subarray(0, this.count * COLS * 4);
  }
}
