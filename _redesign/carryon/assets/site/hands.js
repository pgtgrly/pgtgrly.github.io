/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand does on the machine: a tap picks something, a drag turns a bag, and a mouse that only passes over tilts it.
const SLOP = 6; // dots a finger may slip and still be tapping

export class Hands {
  // on: { tap(x, y), hold(x, y) starts a drag and says if there is anything to turn, drag(dx, dy), drop(), over(x, y) }
  constructor(el, on) {
    this.x = innerWidth / 2;
    this.y = innerHeight / 2;
    this.here = false; // is there a mouse over the picture
    this.id = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      this.id = e.pointerId;
      this.from = this.at = [e.clientX, e.clientY];
      this.turning = false;
      [this.x, this.y] = this.at;
    });
    addEventListener(
      'pointermove',
      (e) => {
        [this.x, this.y] = [e.clientX, e.clientY];
        this.here = e.pointerType === 'mouse';
        if (this.id === null) on.over(e.clientX, e.clientY, e.target === el);
        if (e.pointerId !== this.id) return;
        const [dx, dy] = [e.clientX - this.from[0], e.clientY - this.from[1]];
        if (!this.turning && Math.hypot(dx, dy) > SLOP) {
          this.turning = true;
          this.can = on.hold(...this.from);
          if (this.can && this.here) document.documentElement.classList.add('turning');
        }
        if (this.turning && this.can)
          on.drag(e.clientX - this.at[0], this.here ? e.clientY - this.at[1] : 0, e.clientX, e.clientY);
        this.at = [e.clientX, e.clientY];
      },
      { passive: true },
    );
    const end = (e, lost) => {
      if (e.pointerId !== this.id) return;
      this.id = null;
      document.documentElement.classList.remove('turning');
      if (this.turning) on.drop();
      else if (!lost) on.tap(e.clientX, e.clientY);
    };
    addEventListener('pointerup', (e) => end(e, false));
    addEventListener('pointercancel', (e) => end(e, true));
    document.addEventListener('mouseleave', () => (this.here = false));
  }
}
