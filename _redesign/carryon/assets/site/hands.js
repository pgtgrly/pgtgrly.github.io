/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap on the illuminated belt brings the glass to that spot.
export class Hands {
  constructor(el, on) {
    this.x = innerWidth / 2;
    this.y = innerHeight / 2;
    this.until = 0;
    el.addEventListener('click', (e) => {
      this.x = e.clientX;
      this.y = e.clientY;
      this.until = performance.now() + 2400;
      on.tap(this.x, this.y);
    });
  }
  get here() {
    return performance.now() < this.until;
  }
}
