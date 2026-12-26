/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What time it is, and how far each part has turned because of it. Five beats a second, and the right number of teeth.
import { mix, smooth as ease, TAU } from './kit/shape.js';
import { SHIFT } from './parts/letters.js';

const SHOWN = 10 * 3600 + 8 * 60 + 36.4; // eight past ten, as in every photograph of a watch

// a tick is a small jump and a rest
const beatOf = (t) => {
  const b = t * 5;
  return (Math.floor(b) + ease(0, 0.28, b - Math.floor(b))) / 5;
};
const TURNS = {
  second: (t) => (-beatOf(t) / 60) * TAU,
  minute: (t) => (-beatOf(t) / 3600) * TAU,
  hour: (t) => (-t / 43200) * TAU,
  hourwheel: (t) => (-t / 43200) * TAU,
  minutewheel: (t) => (t / 10800) * TAU,
  center: (t) => (-beatOf(t) / 3600) * TAU,
  third: (t) => (beatOf(t) / 450) * TAU,
  escape: (t) => (beatOf(t) / 6) * TAU,
  barrel: (t) => (t / 23400) * TAU,
  fork: (t) => (Math.floor(t * 5) % 2 ? 1 : -1) * mix(-1, 1, ease(0, 0.2, (t * 5) % 1)) * 0.085,
  balance: (t) => Math.sin(t * 5 * Math.PI) * 2.3,
  rotor: (_, w) => w.rotor,
  rotorball: (_, w) => w.rotor * 0.5,
  word: (_, w) => w.word * SHIFT + w.lap,
  more: (_, w) => mix(-2.05, 0, w.word),
};

export class Clockwork {
  /** stopped: tests want the same time every time. */
  constructor(w, stopped) {
    Object.assign(this, { w, stopped, off: 0 }); // off: how many seconds wrong it is
  }
  get time() {
    if (this.stopped) return SHOWN + this.w.t + this.off;
    const d = new Date();
    return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000 + this.off;
  }
  turn(name, time = this.time) {
    return TURNS[name](time, this.w);
  }
  /** After some bangs it runs backwards for a while, and finds its way again. since: seconds since the bang. */
  step(dt, backwards, since) {
    if (backwards) this.off -= dt * 61 * ease(0, 1, since - 4) * (1 - ease(15, 17, since));
    else if (this.off) this.off -= this.off * Math.min(1, dt * 1.5);
  }
}
