/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of every lamp that stays where it is, added up on a small map: how strong, from where, and how cool.
// When a lamp is switched only the part around it is added up again, so a hundred windows cost nothing while you look.
import { clamp } from '../art/sheet.js';

export const CELL = 3; // pixels of the picture to one of the map

export class LightMap {
  constructor(w, h) {
    this.w = Math.ceil(w / CELL);
    this.h = Math.ceil(h / CELL);
    this.sum = new Float32Array(this.w * this.h * 4); // strength, pull to the right, pull down, cool share
    this.px = new Uint8Array(this.w * this.h * 4);
    this.changed = null;
  }

  add([x, y, reach, power, cool = 0], share) {
    const { w, h, sum, px } = this;
    const x0 = Math.max(0, Math.floor((x - reach) / CELL));
    const x1 = Math.min(w - 1, Math.ceil((x + reach) / CELL));
    const y0 = Math.max(0, Math.floor((y - reach) / CELL));
    const y1 = Math.min(h - 1, Math.ceil((y + reach) / CELL));
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const [dx, dy] = [x - (i + 0.5) * CELL, y - (j + 0.5) * CELL];
        const d = Math.hypot(dx, dy) / reach;
        if (d >= 1) continue;
        const v = power * (1 - d) * (1 - d) * share;
        const k = (j * w + i) * 4;
        const len = Math.hypot(dx, dy, 9);
        sum[k] += v;
        sum[k + 1] += (v * dx) / len;
        sum[k + 2] += (v * dy) / len;
        sum[k + 3] += v * cool;
        const all = Math.max(0.0001, sum[k]);
        px[k] = clamp(sum[k] / 4) * 255;
        px[k + 1] = clamp(sum[k + 1] / all / 2 + 0.5) * 255;
        px[k + 2] = clamp(sum[k + 2] / all / 2 + 0.5) * 255;
        px[k + 3] = clamp(sum[k + 3] / all) * 255;
      }
    const c = this.changed;
    this.changed = c
      ? [Math.min(c[0], x0), Math.min(c[1], y0), Math.max(c[2], x1 + 1), Math.max(c[3], y1 + 1)]
      : [x0, y0, x1 + 1, y1 + 1];
  }

  // what a pixel gets, for pictures made without a graphics card
  at(x, y, nx, ny) {
    const k =
      (Math.min(this.h - 1, Math.floor(y / CELL)) * this.w + Math.min(this.w - 1, Math.floor(x / CELL))) * 4;
    const all = this.sum[k];
    return all < 0.001
      ? 0
      : all * Math.max(0.15, 0.62 + 0.6 * ((nx * this.sum[k + 1] + ny * this.sum[k + 2]) / all));
  }
}

// lamps that come on and go off softly
export class Switches {
  constructor(lamps, map) {
    this.lamps = lamps;
    this.map = map;
    this.state = lamps.all.map((lamp) => (lamp.on ? 1 : 0));
    this.going = new Set();
    this.dirty = []; // boxes of the sheet whose pixels have changed
    for (const lamp of lamps.all) if (lamp.on) for (const light of lamp.lights) map.add(light, 1);
  }

  turn(lamp, on = !lamp.on) {
    if (!this.lamps.turn(lamp, on)) return;
    this.dirty.push(lamp.box);
    this.going.add(lamp);
  }

  step(dt, at_once = false) {
    for (const lamp of this.going) {
      const was = this.state[lamp.i];
      const to = lamp.on ? 1 : 0;
      const now = at_once ? to : clamp(was + Math.sign(to - was) * dt * 4);
      for (const light of lamp.lights) this.map.add(light, now - was);
      this.state[lamp.i] = now;
      if (now === to) this.going.delete(lamp);
    }
  }
}
