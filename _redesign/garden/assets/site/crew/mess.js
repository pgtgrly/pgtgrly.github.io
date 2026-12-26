/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What has been scratched into the sand and still has to be put right: trails of places, the oldest first.
const STEP = 0.28; // how far apart two places of a trail are

export class Mess {
  constructor(w) {
    this.w = w;
    this.trails = [];
  }
  // whose: he starts on it `pause` seconds after the last touch
  begin(pause) {
    const trail = { pause, places: [], last: this.w.t };
    this.trails.push(trail);
    return trail;
  }
  add(trail, x, z) {
    const { w } = this,
      p = trail.places.at(-1);
    trail.last = w.t;
    if (p && Math.hypot(p.x - x, p.z - z) < STEP) return;
    if (Math.abs(x) > w.span * 0.4 || w.quiet(x, z) || w.moss(x, z) > 0.05) return;
    trail.places.push({ x, z, right: false });
  }
  // the next place to put right, or nothing yet
  next() {
    this.trails = this.trails.filter((t) => t.places.some((p) => !p.right) || this.w.t - t.last < t.pause);
    const trail = this.trails.find((t) => this.w.t - t.last >= t.pause);
    return trail?.places.find((p) => !p.right);
  }
  get left() {
    return this.trails.reduce((n, t) => n + t.places.filter((p) => !p.right).length, 0) * STEP;
  }
  // everything this close to the rake is right again
  heal(x, z, reach) {
    for (const t of this.trails)
      for (const p of t.places) if (!p.right && Math.hypot(p.x - x, p.z - z) < reach) p.right = true;
  }
  clear() {
    this.trails = [];
  }
}
