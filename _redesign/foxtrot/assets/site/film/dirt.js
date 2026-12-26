/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a print collects in a few hundred showings: specks, now and then a hair, and the mark in the corner before a change of reel.
import { rng } from '../kit/shape.js';

export class Dirt {
  constructor(u) {
    this.u = u;
    this.r = rng(33);
    this.hair = 0;
    this.cue = 0;
  }
  // the mark that says: the next reel is ready
  mark() {
    this.cue = 8;
  }
  step(frame) {
    const { u, r } = this;
    if (frame % 2) return;
    u.speck.value.forEach((v) =>
      r() < 0.12
        ? v.set((r() - 0.5) * 1.5, r() - 0.5, (0.0014 + 0.004 * r() ** 3) * (r() < 0.6 ? 1 : -1))
        : v.set(0, 0, 0),
    );
    if (this.hair > 0) this.hair--;
    else if (r() < 0.004) {
      this.hair = 14 + Math.floor(r() * 30);
      this.at = [(r() - 0.5) * 1.2, (r() - 0.5) * 0.16, 0.12 + 0.2 * r()];
    }
    if (this.hair) u.hair.value.set(this.at[0] + 0.002 * Math.sin(frame), this.at[1], 0.55, this.at[2]);
    else u.hair.value.z = 0;
    if (this.cue > 0) this.cue--;
    u.cue.value.set(0.42 * (innerWidth / innerHeight) - 0.02, 0.4, this.cue ? 0.022 : 0, 0.85);
  }
}
