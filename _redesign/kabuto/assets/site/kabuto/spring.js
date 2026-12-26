/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that swing: a number that is pulled towards where it should be, goes a little past, and settles.
export class Spring {
  constructor({ stiff = 60, loss = 5, at = 0 } = {}) {
    Object.assign(this, { stiff, loss, at, to: at, v: 0 });
  }
  kick(v) {
    this.v += v;
    return this;
  }
  tick(dt) {
    // small steps, so a slow machine sees the same movement and not an explosion
    const n = Math.ceil(dt / 0.012),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((this.to - this.at) * this.stiff - this.v * this.loss) * h;
      this.at += this.v * h;
    }
    return this.at;
  }
  snap(to = this.to) {
    this.at = this.to = to;
    this.v = 0;
    return this;
  }
}
