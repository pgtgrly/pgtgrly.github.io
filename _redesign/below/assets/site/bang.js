/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens when the thing in the stove goes off. A puff of soot runs through the whole shaft, sheet after sheet, and blows the mist away:
// for ten seconds one can see all the way down. Then the mist comes back, and somebody has put another one in the stove.
import { mixed } from './words.js';
import { KIND } from './paint.js';
import { thing } from './place.js';

const FAST = 26; // units a second the soot runs
const CLEAR = 10; // seconds without mist
const BACK = 3; // and so many until it is all there again
const PUFFS = 3;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class Bang {
  constructor(place, ends) {
    Object.assign(this, { place, ends, t: null, times: 0, items: [] });
    this.puffs = [0, 1, 2].map((k) => thing(['puff', k + 1]));
  }
  select(at, hot = false) {
    const { place } = this;
    this.items.length = 0;
    this.times = 0;
    this.t = null;
    this.elapsed = 0;
    this.hot = hot;
    this.heat = Number(hot);
    const line = place.lines[at] ?? place.lines[0];
    this.letters = line.tiles.length > 0;
    this.line = line;
    place.bomb.gone = !this.letters;
    place.warm.much = 0.62;
    for (const group of place.lines) {
      const gone = group !== line;
      group.wire.gone = gone;
      for (const tile of group.tiles) {
        const { it, x, y, late } = tile;
        Object.assign(it, { x, y, turn: 0, gone: gone || late });
        tile.was = x;
      }
      for (const { it, air } of group.glass) {
        air.gone = it.gone = gone;
      }
    }
    document.querySelector('[data-hint]').textContent = this.letters
      ? 'That isn’t firewood in the stove.'
      : 'The stove lights the glass.';
    this.label();
  }
  label() {
    document.querySelector('[data-bomb]').textContent = this.letters
      ? 'Set it off'
      : this.hot
        ? 'Cool it'
        : 'Stoke it';
  }
  go(still) {
    if (!this.letters) {
      this.hot = !this.hot;
      this.label();
      return true;
    }
    if (this.t !== null && this.t < 2) return false;
    this.t = 0;
    this.places = mixed(this.times++, this.line.tiles);
    if (still) return true;
    this.items = [];
    const { bomb } = this.place;
    bomb.gone = true;
    // one lot of puffs at every few units, on the line from the stove to the last letter
    for (let z = bomb.z - 5; z < this.ends.o[2] + 24; z += z < bomb.z + 24 ? 3.2 : 6) {
      const k = clamp((z - bomb.z) / (this.ends.o[2] - bomb.z));
      for (let i = 0; i < PUFFS; i++) {
        const a = i * 2.1 + z;
        this.items.push({
          kind: KIND.painted,
          thing: this.puffs[i],
          x0: bomb.x + (this.ends.o[0] - bomb.x) * k,
          y0: bomb.y + (this.ends.o[1] - bomb.y) * k,
          z,
          a,
          big: 1 + 0.35 * i,
          s: 1,
          flip: i % 2 > 0,
          turn: a,
          sway: 0,
          dark: 0.3,
          foot: null,
          head: null,
          most: 0.75,
          shine: 1,
          wait: Math.abs(z - bomb.z) / FAST,
        });
      }
    }
    return true;
  }
  update(dt, still) {
    const { place } = this;
    if (!this.letters) {
      this.heat += (Number(this.hot) - this.heat) * (still ? 1 : 1 - Math.exp(-8 * dt));
      this.elapsed += dt;
      const heat = this.heat;
      place.warm.much = 0.44 + heat * 0.76;
      for (const { it, air, side, x, y } of this.line.glass) {
        const swing = still ? 0 : Math.sin(this.elapsed * 2.8 + side * 1.55) * (0.042 + 0.13 * heat);
        it.shine = 0.11 + 0.98 * heat;
        air.much = heat * 0.48;
        it.turn = swing;
        it.x = x + swing * it.s * 0.88;
        it.y = y + swing * swing * it.s * 0.45;
      }
      return;
    }
    if (this.t === null) return;
    this.t = still ? CLEAR + BACK + 1 : this.t + dt;
    const { t } = this;
    // the letters: the late ones drop in, all of them swing
    for (const tile of this.line.tiles) {
      const slot = this.places.indexOf(tile.i);
      const to = this.line.tiles[slot];
      const e = still ? 1 : 1 - Math.exp(-3.2 * Math.max(0, t - 0.25));
      tile.it.gone = tile.late && this.times === 1 && t < 0.25;
      tile.was ??= tile.it.x;
      if (t < 0.25) tile.was = tile.it.x;
      tile.it.x = tile.was + (to.x - tile.was) * e;
      tile.it.y =
        to.y +
        (still
          ? 0
          : Math.exp(-1.6 * t) * 0.8 * Math.abs(Math.sin(t * 5 + tile.i)) +
            (tile.late && this.times === 1 ? 5 * (1 - e) : 0));
      tile.it.turn = still ? 0 : Math.sin(t * 7 + tile.i * 1.3) * 0.7 * Math.exp(-0.9 * t);
    }
    for (const p of this.items) {
      const age = t - p.wait;
      p.gone = age < 0 || age > 2.6 || still;
      if (p.gone) continue;
      const grow = 1 - Math.exp(-age * 3.4);
      p.s = p.big * (0.3 + 1.9 * grow);
      p.x = p.x0 + Math.cos(p.a) * grow * 3.4;
      p.y = p.y0 + Math.sin(p.a) * grow * 2 + age * 0.8;
      p.turn = p.a + age * 0.5;
      p.fade = clamp(1.25 - age / 2);
    }
    if (t > CLEAR + BACK) {
      this.t = null;
      this.items = [];
      place.bomb.gone = false;
    }
  }
  // how much soot is on a sheet at `z` just now
  soot(z) {
    if (this.t === null) return 0;
    const age = this.t - Math.abs(z - this.place.bomb.z) / FAST;
    return age < 0 ? 0 : 0.75 * Math.exp(-age * 2.2) + 0.12 * Math.exp(-age * 0.5);
  }
  // 0: as always, 1: no mist at all
  get clear() {
    if (this.t === null) return 0;
    return clamp((this.t - 0.5) / 1.4) * clamp((CLEAR + BACK - this.t) / BACK);
  }
  get shake() {
    return this.t === null ? 0 : 0.16 * Math.exp(-this.t * 5) * Math.sin(this.t * 60);
  }
  get flash() {
    return this.t === null ? 0 : Math.exp(-this.t * 5);
  }
}
