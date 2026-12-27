/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap leaves a brief ripple and gives the desk a place to look.
export class Hand {
  constructor(el, where) {
    this.x = this.y = -999;
    this.gaze = [0, 0];
    this.over = false;
    this.elapsed = 0;
    el.addEventListener('click', (e) => {
      if (!e.target.closest?.('.view') || e.target.closest?.('a,button,.chin')) return;
      [this.x, this.y] = where(e.clientX, e.clientY);
      this.gaze = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
      this.over = true;
      this.elapsed = 0;
      this.tap(this.x, this.y, e);
    });
  }
  tick(dt) {
    if (!this.over) return;
    this.elapsed += dt;
    if (this.elapsed > 0.7) {
      this.over = false;
      this.x = this.y = -999;
      this.gaze = [0, 0];
    }
  }
}
