/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the lamps do. Bulbs of this age light up quickly and go out slowly, so every lamp has a level that runs after what it is told.
import { lamps } from './art.js';
import { grid, inserts, lanes } from './table.js';
import { near } from './sums.js';

const { cos, sin, PI } = Math;
// where each kind of lamp starts in the list
const from = (what) => lanes.length + inserts.findIndex((i) => i.what === what);
const AT = { row: from('row'), drop: from('drop'), ramp: from('ramp'), cell: from('cell'), out: from('out') };

export class Show {
  constructor() {
    this.level = lamps.map(() => 0);
    this.goal = lamps.map(() => 0);
    this.named = lanes.map(() => true); // which letters of the name are lit
    this.pops = [0.9, 0.9, 0.9];
    this.party = 0; // seconds of all the lamps at once
    this.found = -1; // the lamp that is looked for, once it is found
    this.ramp = 0; // the city that is lit
    this.drops = []; // which targets still stand
    this.next = -1; // the target that is read next
    this.time = 0;
  }
  pop(i, hard = 1) {
    this.pops[i] = Math.min(1.9, this.pops[i] + 0.9 * hard);
  }
  // stop: where the visitor is; playing: the game is on
  tick(dt, { stop, playing }) {
    const { goal, level, party } = this;
    const t = (this.time += dt);
    this.party = Math.max(0, party - dt);
    // waves that run over the table, each lamp less than twice a second
    const wave = (x, z) => 0.5 + 0.5 * sin(t * 7 - z * 0.42 + cos(x * 0.7) * 0.6);
    lanes.forEach((l, i) => {
      goal[i] = this.named[i] ? 0.96 + 0.04 * sin(t * 1.3 + i * 2.1) : 0.05;
      if (party) goal[i] = 0.35 + 0.65 * wave(l.x, l.z);
    });
    inserts.forEach((it, k) => {
      const i = lanes.length + k;
      const slow = 0.5 + 0.5 * sin(t * 2.4 - it.x * 0.9 - it.z * 0.5);
      let to = 0;
      if (it.what === 'row') to = 0.2 + 0.8 * slow;
      else if (it.what === 'drop')
        to = this.drops[it.of] === false ? 0.04 : it.of === this.next ? 0.55 + 0.45 * sin(t * 5) : 0.75;
      else if (it.what === 'ramp')
        to = stop === 2 && !playing ? (it.of === this.ramp ? 1 : 0.08) : 0.35 + 0.65 * slow;
      else if (it.what === 'cell')
        to = k + lanes.length - AT.cell === this.found ? 1.15 : stop === 1 ? 0.02 : 0.55 * slow * slow;
      else to = 0.35 + 0.5 * slow;
      goal[i] = party ? wave(it.x, it.z) : to;
    });
    for (let i = 0; i < level.length; i++)
      level[i] = near(level[i], goal[i], goal[i] > level[i] ? 16 : 7, dt);
    for (let i = 0; i < 3; i++)
      this.pops[i] = near(this.pops[i], party ? 0.7 + 0.5 * wave(i * 3, 0) : 0.82, 5, dt);
  }
  settle(o) {
    for (let i = 0; i < 40; i++) this.tick(0.05, o);
  }
}

// a search light that looks for one lamp among twenty-one
export class Search {
  constructor() {
    this.goal = 9;
    this.x = -3;
    this.z = 7;
    this.level = 0;
    this.wait = 0;
    this.turn = 0;
    this.led = 0; // seconds that a hand still leads it
  }
  lead(x, z) {
    this.led = 2.5;
    [this.tx, this.tz] = [x, z];
  }
  // true when it has just found the lamp
  tick(dt, on) {
    this.level = near(this.level, on ? 1 : 0, 4, dt);
    if (!on && this.level < 0.01) return false;
    this.led -= dt;
    this.turn += dt * (this.wait > 0 ? 0 : 1);
    if (!(this.led > 0)) {
      // by itself it goes along the rows, as one reads
      const t = this.turn * 0.42;
      const row = Math.floor(t) % 3;
      const k = t % 1;
      const right = Math.floor(t) % 2 ? 1 - k : k;
      this.tx = -4.3 + right * 7.2;
      this.tz = grid[row * 7][1];
    }
    if (this.wait > 0 && !(this.led > 0)) [this.tx, this.tz] = grid[this.goal];
    this.x = near(this.x, this.tx, 7, dt);
    this.z = near(this.z, this.tz, 7, dt);
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.goal = (this.goal * 5 + 8) % grid.length;
      return false;
    }
    const [gx, gz] = grid[this.goal];
    if (Math.hypot(this.x - gx, this.z - gz) > 0.5) return false;
    this.wait = 2.6;
    return true;
  }
  get beam() {
    return [this.x, this.z, 1.05, this.level * 2.3];
  }
  get way() {
    const a = PI * 0.62;
    return [cos(a), sin(a), 1.25, 0];
  }
}
