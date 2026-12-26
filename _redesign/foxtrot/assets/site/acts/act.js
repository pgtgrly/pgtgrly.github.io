/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every scene has: its place on the street, and a clock that starts when the visitor gets there.
import { STOPS } from '../town/places.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
// past the end and back again
export const back = (t, k = 1.7) => ((t = clamp(t) - 1), 1 + t * t * ((k + 1) * t + k));

export class Act {
  constructor(film, k) {
    Object.assign(this, { film, k, t: 0 }); // t: beats since the scene began
  }
  // how far to the side of the picture its place is now
  get off() {
    return this.film.off(this.k);
  }
  // a point of its set, seen on the glass: [x, y, how much smaller things are there]
  at(x, y, z, there) {
    return this.film.stage.seen(STOPS.indexOf(this.film.names[this.k]), x, y, z, there);
  }
  get here() {
    return Math.abs(this.film.u - this.k) < 0.12;
  }
  // his words: left, top, right, bottom, in the units of the drawings, when they are where they belong
  get card() {
    return this.film.box(this.k);
  }
  // the lens: see Stage.frame()
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.6, 2.7)
      : { unit: Math.min(h * 0.262, w / 5), feet: 0.7, eye: 1.5, away: 8.2, x: 0 };
  }
  // a wide window: the scene has whatever room there is to the right of the card with his words. high: how much of the window one
  // unit is; left, right: how many units the scene needs on either side of its middle
  beside(w, h, high, left, right, { feet, eye = 1.4 }) {
    const from = (this.film.words(this.k)?.[2] ?? 0) + 24,
      free = w - from - 8,
      unit = Math.min(h * high, free / (left + right));
    return { unit, feet, eye, away: 8.2, x: (w / 2 - from - (free * left) / (left + right)) / unit };
  }
  // a tall window: the street has whatever room there is above the card with his words. wide, tall: how many units must fit in it;
  // under: how many units of street are seen in front of everybody's feet
  above(w, h, wide, tall, { under = 0.3, eye = 1.5 } = {}) {
    const top = this.film.top(this.k),
      unit = Math.min(w / wide, (top - 14) / (tall + under));
    return { unit, feet: (top - 8 - under * unit) / h, eye, away: 8.2, x: 0 };
  }
  step() {}
  back() {} // what is drawn behind Botch and Fetch
  front() {} // and in front of them
}
