/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: a mouse, a finger or a pen, told in dots of the screen. Every place it has been since the last frame is kept,
// so that a quick stroke stays a smooth one.
export class Hand {
  // `where(x, y)` turns a place on the page into dots. `takes(event)` is asked before a press counts; what it hands back is held
  constructor(el, where) {
    this.el = el;
    this.where = where;
    this.x = this.y = -999;
    this.gaze = [0, 0]; // where on the page, -1 to 1
    this.path = [];
    this.held = null;
    this.over = false;
    this.moved = 0;
    this.press = () => null; // set by the scene: (x, y, event) => something with drag(x, y) and drop()
    this.tap = () => {};
    const own = (e) => !e.target.closest?.('a, button, .chin');
    const put = (e) => {
      [this.x, this.y] = this.where(e.clientX, e.clientY);
      this.gaze = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
      this.over = e.pointerType === 'mouse' || e.type !== 'pointerup';
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button || !own(e)) return;
      put(e);
      this.from = [this.x, this.y];
      this.moved = 0;
      this.path.length = 0;
      this.held = this.press(this.x, this.y, e);
      if (this.held && e.pointerType === 'mouse') e.preventDefault();
      this.id = e.pointerId;
    });
    addEventListener('pointermove', (e) => {
      if (this.held && e.pointerId !== this.id) return;
      const all = e.getCoalescedEvents?.() ?? [];
      for (const p of all.length ? all : [e]) this.path.push(this.where(p.clientX, p.clientY));
      const was = [this.x, this.y];
      put(e);
      this.moved += Math.hypot(this.x - was[0], this.y - was[1]);
    });
    // a finger that has got hold of a window pulls it, and does not scroll the page
    el.addEventListener('touchmove', (e) => this.held && e.cancelable && e.preventDefault(), {
      passive: false,
    });
    const end = (e) => {
      if (this.held && e.pointerId === this.id) {
        const held = this.held;
        this.held = null;
        held.drop?.(this.moved);
      }
      if (e.type === 'pointerup' && e.target.closest?.('.view') && own(e) && this.moved < 8)
        this.tap(this.x, this.y, e);
      if (e.pointerType !== 'mouse') {
        this.x = this.y = -999;
        this.over = false;
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    document.documentElement.addEventListener('pointerleave', () => {
      this.x = this.y = -999;
      this.over = false;
    });
  }
  // once a frame: what is held goes where the hand has been
  tick() {
    if (this.held) for (const [x, y] of this.path) this.held.drag(x, y);
    this.path.length = 0;
  }
}
