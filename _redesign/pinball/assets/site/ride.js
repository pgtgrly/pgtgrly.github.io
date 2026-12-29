/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Scrolling is the ride. Every part of the page is a stop: the camera stands still there for as long as the part lasts, and then goes on to the next.
// `way` counts it: at stop i the visitor is between 2i (just arrived) and 2i + 1 (about to leave), and between 2i + 1 and 2i + 2 on the road.
import { clamp, mix, smooth } from './sums.js';

export class Ride {
  constructor(stops) {
    this.stops = stops;
    this.way = 0;
    this.measure();
  }
  measure() {
    this.tops = this.stops.map((s) => s.offsetTop);
    this.spare = this.stops.map((s) => Math.max(1, s.offsetHeight - innerHeight));
  }
  // where the page has been scrolled to
  wanted() {
    const y = scrollY;
    const last = this.tops.length - 1;
    for (let i = last; i >= 0; i--) {
      if (y < this.tops[i] - 1 && i) continue;
      const left = this.tops[i] + this.spare[i];
      if (y <= left || i === last) return 2 * i + clamp((y - this.tops[i]) / this.spare[i]);
      return 2 * i + 1 + clamp((y - left) / (this.tops[i + 1] - left));
    }
    return 0;
  }
  index(way = this.wanted()) {
    return clamp(Math.round(way / 2 - 0.25), 0, this.tops.length - 1);
  }
  // Inverse of wanted, including time on the connecting road.
  offset(way) {
    const i = clamp(Math.floor(way / 2), 0, this.tops.length - 1);
    const part = way - 2 * i;
    const top = this.tops[i] + this.spare[i] * clamp(part);
    return part <= 1 || i === this.tops.length - 1 ? top : mix(top, this.tops[i + 1], part - 1);
  }
  // the stop we are at or have just left, and how far along the road to the next one we are
  get stop() {
    return Math.min(this.stops.length - 1, Math.floor(this.way / 2));
  }
  get road() {
    return clamp(this.way - 2 * this.stop - 1);
  }
  // how far into the stay at stop i: below 0 on the way there, 0 to 1 during it, above 1 after it
  stay = (i) => this.way - 2 * i;
  // how close to stop i: 1 there, 0 when half a road away
  here(i) {
    const s = this.stay(i);
    return s < 0 ? smooth(-0.42, -0.04, s) : 1 - smooth(1.04, 1.42, s);
  }
  tick(dt) {
    const goal = this.wanted();
    this.way = mix(this.way, goal, 1 - Math.exp(-dt * 14));
    if (Math.abs(goal - this.way) < 0.0005) this.way = goal;
  }
}
