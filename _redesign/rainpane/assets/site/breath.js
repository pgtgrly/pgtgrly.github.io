/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Breath on the glass: it comes slowly, soft at its edge, and it fades. Some of it lies on ordinary mist, some on glass that is kept clear.
import { clamp, smooth } from './kit/shape.js';

const MOST = 60;

export class Breath {
  constructor() {
    this.puffs = [];
    this.out = new Float32Array(MOST * 8);
    this.n = 0;
  }
  // at x, y, as wide as R. on: seconds that it grows, stay: seconds that it lasts. clear: it lies where the glass is kept clear
  puff(x, y, R, { on = 1.1, stay = 2, strength = 1, clear = false, drift = [0, 0] } = {}) {
    const p = { x, y, R, on, stay, strength, clear, drift, t: 0 };
    if (this.puffs.length >= MOST) this.puffs.shift();
    this.puffs.push(p);
    return p;
  }
  step(dt) {
    this.n = 0;
    for (const p of this.puffs) {
      p.t += dt;
      const grown = smooth(0, p.on, p.t),
        x = p.x + p.drift[0] * grown,
        y = p.y + p.drift[1] * grown,
        // on clear glass a breath is only there while it is put there, so it has to fade by itself
        k = p.clear
          ? grown * (1 - smooth(p.on, p.on + p.stay, p.t)) * p.strength
          : p.t < p.on + p.stay
            ? clamp(dt * 5 * p.strength)
            : 0;
      this.out.set([x, y, x + 0.0001, y, p.R * (0.45 + 0.55 * grown), k, 0, 1], this.n++ * 8);
    }
    this.puffs = this.puffs.filter((p) => p.t < p.on + p.stay);
  }
}
