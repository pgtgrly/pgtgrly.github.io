/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keeps the page moving on a slow machine: fewer dots while frames are late, all of them again when the picture rests.
const LEAST = 0.4,
  { max, min } = Math;
export class Pace {
  constructor(weak) {
    this.most = weak ? 0.6 : 1; // as sharp as this machine manages while things move
    this.scale = this.most;
    this.slow = 0;
    this.last = 0;
    this.seen = 0;
  }
  // gap: how long the last frame took, in milliseconds. Says if the number of dots has changed
  frame(gap, now) {
    if (++this.seen < 4) return false;
    this.slow += ((gap > 90 ? 2 : gap > 26 ? 1 : 0) - this.slow) * 0.22;
    if (this.slow < 0.62 || now - this.last < 260 || this.scale <= LEAST) return false;
    this.last = now;
    this.scale = max(LEAST, this.scale * (this.slow > 1.2 ? 0.62 : 0.8));
    this.most = max(LEAST, min(this.most, this.scale * 1.25));
    this.slow = 0;
    return true;
  }
  // nothing moves any more: one sharp picture
  rest() {
    this.seen = 0;
    this.slow = 0;
    if (this.scale === 1) return false;
    this.scale = 1;
    return true;
  }
  // something moves again
  move() {
    if (this.scale === this.most) return false;
    this.scale = this.most;
    return true;
  }
}
