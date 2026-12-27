/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The frog. Press its back and let go, and it jumps: the longer, the further. Left alone it hops about a little, and it never stays on the words.
import { TAU, clamp, ease, mix, quiet, ss } from './page.js';
import { about, both } from './turn.js';

const RESTLESS = 7, // seconds until it hops by itself
  HOMESICK = 2.4, // and until it goes back when it landed on the words
  SHORT = 0.35, // the shortest jump
  EDGE = 0.44; // how far from the sides of the window it keeps, for its size

export class Frog {
  constructor({ sound, landed }) {
    Object.assign(this, {
      sound,
      landed,
      x: 0,
      y: 0,
      z: 0,
      r: 0,
      squat: 0,
      stretch: 0,
      leap: null,
      press: 0,
      since: 0,
    });
  }
  // here: is this the stop one is looking at, and settled? place: where the sheet lies there
  tick(d, time, { here, settled, place, aspect, tall }) {
    Object.assign(this, { time, place, aspect, tall });
    this.since += d;
    const j = this.leap;
    this.stretch = 0;
    if (j) this.#fly((time - j.t) / j.d);
    this.squat *= Math.exp(-d * 7);
    if (!here) {
      this.press = 0;
      if (!this.leap) for (const k of ['x', 'y', 'r']) this[k] -= this[k] * ease(5, d);
      return;
    }
    if (this.press) this.squat = Math.min(1.3, (time - this.press) * 2.2);
    if (quiet || this.leap || this.press) return;
    if (this.since > RESTLESS && settled) this.jump(0.4);
    else if (this.since > HOMESICK && this.#onWords) this.jump(0.6, { home: true });
  }
  get #onWords() {
    return this.tall ? this.y < -0.12 : this.x < -0.08;
  }
  #fly(t) {
    const j = this.leap;
    if (t < 1) {
      const c = clamp(t);
      this.x = mix(j.x0, j.x1, c);
      this.y = mix(j.y0, j.y1, c);
      this.r = mix(j.r0, j.r1, ss(0, 1, c));
      this.z = 4 * c * (1 - c) * j.h;
      this.stretch = Math.sin(Math.PI * c);
      return;
    }
    Object.assign(this, { x: j.x1, y: j.y1, r: j.r1, z: 0, squat: 1, leap: null });
    this.landed();
    this.sound.play('pat');
  }
  // power: 0 to 1. free: all over the page, not only on its own side
  jump(power, { home = false, free = false } = {}) {
    if (this.leap || !this.place) return;
    const { place, aspect, tall } = this,
      reach = SHORT + power * 0.9,
      a = Math.random() * TAU,
      edge = place.s * EDGE,
      wide = aspect - edge;
    let x =
        clamp(place.x + this.x + Math.cos(a) * reach, free || tall ? -wide : place.x - 0.05, wide) - place.x,
      y =
        clamp(
          place.y + this.y + Math.sin(a) * reach * 0.8,
          tall ? (free ? -0.1 : place.y - 0.08) : edge - 1,
          tall ? 0.6 : 1 - edge,
        ) - place.y;
    if (home || Math.hypot(x - this.x, y - this.y) < 0.15) x = y = 0;
    let r1 = Math.atan2(y - this.y, x - this.x) - Math.PI / 2;
    while (r1 - this.r > Math.PI) r1 -= TAU;
    while (r1 - this.r < -Math.PI) r1 += TAU;
    this.leap = {
      t: this.time,
      d: 0.52 + power * 0.3,
      h: 0.45 + power * 0.8,
      x0: this.x,
      y0: this.y,
      x1: x,
      y1: y,
      r0: this.r,
      r1,
    };
    this.since = 0;
    this.squat = 0;
    this.sound.play('hop');
  }
  hold() {
    if (!this.leap) this.press = this.time;
  }
  // how long it was held down, in seconds
  release() {
    const long = this.press ? this.time - this.press : 0;
    this.press = 0;
    return long;
  }
  get pose() {
    return {
      amp: { back: 1 - 1.1 * this.squat + 0.55 * this.stretch },
      off: [this.x, this.y, this.z - 0.22],
      turn: both(about(0, 0, 1, this.r), about(1, 0, 0, 0.35 * this.stretch)),
      grow: 1 + 0.06 * this.squat,
    };
  }
}
