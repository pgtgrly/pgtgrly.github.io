/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's field. Every fall and every rise brings up another picture, because the side nobody can see is painted just before it is needed.
import { Tiles } from '../tiles.js';
import { PITCH, FAR } from '../topple.js';
import { COLUMN } from '../course/course.js';
import { Stones, spots } from '../course/lines.js';
import { RGB, code } from '../course/ink.js';
import { RATE } from '../live.js';
import { picture } from './pictures.js';

const PALETTE = RGB.map((rgb) => [...rgb, 255]);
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
    this.cache = new Map();
    const show = this.#read();
    const set = new Stones();
    this.cells = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        if (i === this.gap[0] && j === this.gap[1]) continue;
        const [x, z] = [this.x0 + (i + 0.5) * COLUMN, this.z0 + (j + 0.5) * PITCH];
        this.cells.push([i, j, x, z]);
        set.add(x, 0, z, 0, 1e8, rows - 1 - j, 1, show[j * cols + i], code('ivory'));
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
    this.cellOf = new Uint16Array(this.set.n);
    this.slots.forEach((slot, i) => (this.cellOf[slot] = i));
    this.leadSlots = this.lead.map((k) => this.tiles.slot[k]);
  }
  #read() {
    const app = this.list[this.i];
    const key = this.i * 2 + Number(this.late);
    if (!this.cache.has(key)) {
      if (this.cache.size === 8) this.cache.delete(this.cache.keys().next().value);
      this.cache.set(key, picture(app, this.i, this.late, this.cols, this.rows, this.font));
    }
    return this.cache.get(key);
  }
  get resting() {
    return this.now >= this.busy;
  }
  // Paint a new game on both faces immediately, including while the
  // previous course is falling. Ordinary turns reveal the hidden paint.
  turn(i, late, from = this.enter, wait = 0) {
    const changed = this.i !== i;
    this.i = i;
    this.late = late;
    const show = this.#read();
    const { cells, slots, tiles, now, cols, rows, cellOf } = this;
    const colour = (slot) => {
      const c = cells[cellOf[slot]];
      return PALETTE[show[c[1] * cols + c[0]]];
    };
    if (changed || this.down) tiles.dye('uFrontC', slots, colour);
    if (changed || !this.down) tiles.dye('uBackC', slots, colour);
    const role = this.list[i]?.motion;
    let long = 0;
    const drop = [-1e8, 1e9, -1, 0];
    tiles.stir(slots, (slot) => {
      const c = cells[cellOf[slot]];
      const x = c[0] - cols / 2,
        y = c[1] - rows / 2;
      let d;
      if (role === 'attract') d = Math.min(c[0], cols - 1 - c[0]) * 0.245 + Math.abs(y) * 0.114;
      else if (role === 'orbit') d = Math.hypot(x, y) * 0.206 + (Math.atan2(y, x) + Math.PI) * 0.93;
      else if (role === 'pour') d = c[1] * 0.218 + Math.sin(x * 0.33) * 1.45 + 1.45;
      else d = (Math.hypot(c[2] - from[0], c[3] - from[1]) / PITCH) * (changed ? 0.17 : PACE);
      d += wait;
      long = Math.max(long, d);
      if (this.down) drop[1] = now + d + FAR;
      else drop[0] = now + d;
      return drop;
    });
    this.down = !this.down;
    this.from = from;
    this.began = now + wait;
    this.busy = now + long + FAR + 2;
  }
  /* the short row on its own: it runs, and stands again when the field does */
  run(up = false) {
    const { lead, tiles, now, leadSlots } = this;
    let i = 0;
    tiles.stir(leadSlots, () =>
      up ? [-1e8, now + 14 + (lead.length - i++) * 0.8, -1, 0] : [now + i++, 1e9, -1, 0],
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
  }
}
