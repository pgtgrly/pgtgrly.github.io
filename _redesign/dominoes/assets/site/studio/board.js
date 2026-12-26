/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's field. Every fall and every rise brings up another picture, because the side nobody can see is painted just before it is needed.
import { Tiles } from '../tiles.js';
import { PITCH, FAR } from '../topple.js';
import { COLUMN } from '../course/course.js';
import { Stones, spots } from '../course/lines.js';
import { RGB, code } from '../course/ink.js';
import { RATE } from '../live.js';
import { picture } from './pictures.js';

const PACE = 0.5; // how long the wave takes from one row to the next here, in ordinary stones

export class Board {
  constructor(narrow, font, list) {
    const [cols, rows] = narrow ? [84, 62] : [112, 64];
    Object.assign(this, {
      cols,
      rows,
      font,
      list,
      now: 0,
      busy: 0,
      down: false,
      leadDown: false,
      late: false,
      i: 0,
    });
    this.x = 1.9;
    this.z = 9.1;
    this.x0 = this.x - (cols * COLUMN) / 2;
    this.x1 = this.x + (cols * COLUMN) / 2;
    this.z0 = this.z - (rows * PITCH) / 2;
    this.z1 = this.z + (rows * PITCH) / 2;
    this.gap = [cols - Math.round(cols * (narrow ? 0.22 : 0.23)), 0]; // the one place that is still empty: the last stone goes there
    const show = this.#read();
    const set = new Stones();
    this.cells = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (i === this.gap[0] && j === this.gap[1]) continue;
        const [x, z] = [this.x0 + (i + 0.5) * COLUMN, this.z0 + (j + 0.5) * PITCH];
        this.cells.push([i, j, x, z]);
        set.add(x, 0, z, 0, 1e8, rows - 1 - j, 1, show(i, j), code('ivory'));
      }
    // a short row of stones that leads to it, and ends where a tail can reach
    this.touch = [this.x0 + cols * COLUMN * 0.42, this.z0 - 0.54];
    const [tx, tz] = this.touch;
    const lead = spots([
      [tx, tz],
      [tx + 0.01, tz + 0.08],
      [tx + 0.08, tz + 0.19],
      [tx + 0.18, tz + 0.31],
      [tx + 0.22, tz + 0.52],
    ]);
    this.enter = [tx + 0.22, this.z0];
    this.lead = lead.map(([x, z, turn], i) => {
      set.add(x, 0, z, turn, 1e8, 99, 0.12, code(['red', 'yellow', 'blue'][i % 3]), code('ivory'));
      return this.cells.length + i;
    });
    this.set = set.done();
    this.tiles = new Tiles(this.set);
    this.slots = this.cells.map((_, k) => this.tiles.slot[k]);
  }
  #read() {
    const app = this.list[this.i];
    return app ? picture(app, this.i, this.late, this.cols, this.rows, this.font) : () => code('ivory');
  }
  get resting() {
    return this.now >= this.busy;
  }
  /* goes over, or stands up, and shows app i. from: where on the floor it begins. Resolves when most of it has gone */
  turn(i, late, from = this.enter, wait = 0) {
    this.i = i;
    this.late = late;
    if (!this.resting) {
      // one run at a time: the newest wish is the one that counts
      this.wish = { i, late, from };
      return new Promise((done) => setTimeout(done, 500));
    }
    const show = this.#read();
    const { cells, slots, tiles, now } = this;
    const colour = new Map(cells.map(([a, b], k) => [slots[k], [...RGB[show(a, b)], 255]]));
    tiles.dye(this.down ? 'uFrontC' : 'uBackC', slots, (s) => colour.get(s));
    let long = 0;
    const when = new Map(
      cells.map(([, , x, z], k) => {
        const d = wait + (Math.hypot(x - from[0], z - from[1]) / PITCH) * PACE;
        long = Math.max(long, d);
        return [slots[k], d];
      }),
    );
    tiles.stir(slots, (s) =>
      this.down ? [-1e8, now + when.get(s) + FAR, -1, 0] : [now + when.get(s), 1e9, -1, 0],
    );
    this.down = !this.down;
    this.from = from;
    this.began = now + wait;
    this.busy = now + long + FAR + 2;
    return new Promise((done) => setTimeout(done, ((wait + long * 0.7) / RATE) * 1000));
  }
  /* the short row on its own: it runs, and stands again when the field does */
  run(up = false) {
    const { lead, tiles, now } = this;
    const order = new Map(lead.map((k, i) => [tiles.slot[k], i]));
    tiles.stir([...order.keys()], (s) =>
      up ? [-1e8, now + 14 + (lead.length - order.get(s)) * 0.8, -1, 0] : [now + order.get(s), 1e9, -1, 0],
    );
    this.leadDown = !up;
    return lead.length;
  }
  /* everything as it is right after the last run, for a still picture */
  rest() {
    this.now = Math.max(this.now, this.busy) + 200;
  }
  tick(dt) {
    this.now += dt * RATE;
    if (this.wish && this.resting) {
      const { i, late, from } = this.wish;
      this.wish = null;
      this.turn(i, late, from);
    }
  }
}
