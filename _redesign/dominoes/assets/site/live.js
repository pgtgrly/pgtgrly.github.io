/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's own runs. A push goes from stone to stone by who stands within reach of whom; after a while they all stand up again, the last one first.
import { H, PITCH, FAR } from './topple.js';

export const RATE = 42; // stones a second, for a run that is started by hand
const REST = 1.7 * RATE; // how long everything lies there
const CELL = 0.06;
const key = (x, z) => Math.floor(x / CELL + 400) * 4096 + Math.floor(z / CELL + 800);

export class Live {
  constructor(tiles, set) {
    this.tiles = tiles;
    this.set = set;
    this.until = new Float32Array(set.n);
    this.cells = new Map();
    this.held = null;
    for (let i = 0; i < set.n; i++) {
      const k = key(set.at[i * 4], set.at[i * 4 + 2]);
      this.cells.has(k) ? this.cells.get(k).push(i) : this.cells.set(k, [i]);
    }
    this.now = 0;
    this.end = 0; // when the last of them stands again
  }
  *#round(x, z) {
    for (const a of [-1, 0, 1])
      for (const b of [-1, 0, 1]) yield* this.cells.get(key(x + a * CELL, z + b * CELL)) ?? [];
  }
  // the standing stone nearest to a place on the floor
  near(x, z, wave, most = 0.045) {
    const { now } = this;
    let [best, least] = [-1, most];
    const { at, when } = this.set;
    for (const i of this.#round(x, z)) {
      const d = Math.hypot(at[i * 4] - x, at[i * 4 + 2] - z);
      if (d < least && when[i * 4] > wave + 0.5 && this.until[i] < now) [least, best] = [d, i];
    }
    return best;
  }
  /* pushes it, and with it everything it reaches. Gives back how many went, and how long it takes */
  push(first, wave) {
    const { now } = this;
    const { at, when } = this.set;
    const list = [first];
    const time = new Map([[first, now]]);
    const after = new Map();
    const free = (i) =>
      !time.has(i) && when[i * 4] > wave + 1 && this.until[i] < now && i !== this.held?.stone;
    for (let q = 0; q < list.length; q++) {
      const i = list[q];
      const [x, y, z, turn] = at.subarray(i * 4, i * 4 + 4);
      const [fx, fz] = [Math.sin(turn), Math.cos(turn)];
      for (const j of this.#round(x + fx * PITCH, z + fz * PITCH)) {
        if (!free(j)) continue;
        const [dx, dz] = [at[j * 4] - x, at[j * 4 + 2] - z];
        const on = dx * fx + dz * fz;
        if (on < 0.006 || on > H || Math.abs(dx * fz - dz * fx) > 0.031) continue;
        const other = at[j * 4 + 3];
        if (Math.cos(other - turn) < 0.2 || Math.abs(at[j * 4 + 1] - y) > 0.04) continue;
        time.set(j, time.get(i) + Math.max(0.5, on / PITCH));
        after.set(i, j);
        list.push(j);
      }
    }
    const last = Math.max(...[time.get(list.at(-1)), time.get(first)]);
    const up = last + FAR + REST;
    const ends = new Map();
    for (let q = list.length - 1; q >= 0; q--) {
      const next = after.get(list[q]);
      ends.set(list[q], next === undefined ? 0 : Math.min(99, (ends.get(next) ?? 98) + 1));
    }
    const { slot } = this.tiles;
    const by = new Map(list.map((i) => [slot[i], i]));
    this.tiles.stir([...by.keys()], (s) => {
      const i = by.get(s);
      const t = time.get(i);
      const rise = up + (last - t) * 0.55;
      this.until[i] = rise;
      return [t, rise, ends.get(i), 0];
    });
    this.end = Math.max(this.end, up + (last - now) * 0.55 + FAR);
    return { n: list.length, last, up };
  }
  /* takes one out, or puts it back */
  lift(stone) {
    const { now } = this;
    if (stone < 0) return;
    this.held = { stone, from: now };
    this.end = Math.max(this.end, now + RATE * 9);
  }
  tick(dt) {
    const now = (this.now += dt * RATE);
    if (!this.held) return;
    const { stone, from } = this.held;
    const t = (now - from) / RATE;
    const high =
      Math.min(1, t * 5) * (0.09 + 0.012 * Math.sin(t * 3)) * Math.min(1, Math.max(0, (8 - t) * 3));
    this.tiles.stir([this.tiles.slot[stone]], () => (t < 8 ? [1e9, 1e9, -1, high] : null));
    if (t >= 8) this.held = null;
  }
}
