/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brass bar. Every hole that reaches it lets some air through, and that presses the key: nothing else plays the tune.
import { TRACKS } from './pictures.js';
import { OFF } from './roll.js';

const MOST = 12; // notes that may start at one moment

export class Bar {
  constructor(w) {
    this.w = w;
    this.open = new Uint8Array(TRACKS);
    this.which = new Int16Array(TRACKS).fill(-1);
    this.again = true; // read it even though the paper has not moved
  }
  read(from, to) {
    if (from === to && !this.again) return;
    this.again = false;
    const { w, open, which } = this,
      { keys, roll, tape, stage } = w,
      y0 = from + OFF,
      y1 = to + OFF,
      rush = Math.abs(y1 - y0) > 260,
      starts = [];
    keys.held.fill(0);
    if (tape.quiet) return open.fill(0);
    for (let t = 0; t < TRACKS; t++) {
      const i = roll.under(t, y1),
        s = roll.tracks[t][i],
        inside = s && s.a <= y1 && s.b >= y1,
        crossed = s && !inside && !rush && y1 > y0 && s.a > y0 && s.a <= y1;
      if (!inside && !crossed) {
        open[t] = 0;
        continue;
      }
      if (inside) {
        keys.held[keys.fold(s.n + this.slip)] = 1;
        keys.puff[t] = 1;
      }
      if (!open[t] || which[t] !== i) starts.push(s);
      open[t] = inside ? 1 : 0;
      which[t] = i;
    }
    this.#strike(starts, rush);
    if (!rush) this.#row(stage?.crossed(y0, y1));
  }
  // how many tracks the paper has slipped sideways: the whole tune slips with it
  get slip() {
    return Math.round(this.w.bang?.slip ?? 0);
  }
  #strike(starts, rush) {
    if (!starts.length) return;
    const { keys, roll, r } = this.w,
      once = new Map();
    // the loudest first: that is the tune, or the hole of a picture that lies on it
    for (const s of starts.sort((a, b) => b.v - a.v)) if (!once.has(s.n)) once.set(s.n, s);
    const all = [...once.values()].slice(0, rush ? 5 : MOST).sort((a, b) => a.n - b.n),
      soft = Math.min(1, Math.sqrt(5 / all.length));
    all.forEach((s, i) => {
      const n = s.n + this.slip,
        len = Math.min(2.4, Math.max(0.16, (s.b - s.a) / roll.speed));
      keys.swing(n, s.v);
      keys.puff[s.t] = 1;
      keys.sound(n, s.v * (s.k ? soft : 1) * (0.9 + r() * 0.2), len, i * 0.006);
    });
  }
  // a row of the moving picture has come under the bar: a few of its slots, spread out, make a soft chord
  #row(lit) {
    if (!lit?.length) return;
    const { keys, punch, pos } = this.w,
      n = Math.min(6, lit.length);
    for (let i = 0; i < n; i++)
      keys.tap(
        punch.tuned(21 + lit[Math.floor(((i + 0.5) / n) * lit.length)], pos + OFF) + this.slip,
        0.11,
        0.5,
      );
  }
}
