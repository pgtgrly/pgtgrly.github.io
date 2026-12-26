/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's bat: the one on the right. A mouse moves it from anywhere, a finger drags the bat itself, and the arrow keys work once it has the focus.
// Whoever lets go for a while gets their player back.
import { BAT, clamp } from './place.js';

const LET_GO = 4.5; // seconds
const KEYS = { ArrowUp: -1, w: -1, ArrowDown: 1, s: 1 };

export class Hands {
  constructor(el, rally) {
    Object.assign(this, { el, rally, idle: 99, push: 0, touch: null, flat: true });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && e.isPrimary) this.to(e.clientY);
    });
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      el.setPointerCapture(e.pointerId);
      const [, y] = this.place();
      this.touch = e.clientY - y; // it doesn't jump under the finger
      this.to(e.clientY - this.touch);
    });
    el.addEventListener('pointermove', (e) => {
      if (this.touch !== null) this.to(e.clientY - this.touch);
    });
    for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, () => (this.touch = null));
    el.addEventListener('keydown', (e) => {
      if (!(e.key in KEYS) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!rally.hand) rally.wish = rally.bats[1].z;
      this.push = KEYS[e.key];
      this.take();
    });
    el.addEventListener('keyup', (e) => {
      if (e.key in KEYS) this.push = 0;
    });
    el.addEventListener('blur', () => (this.push = 0));
  }

  take() {
    this.idle = 0;
    if (!this.rally.hand) {
      this.rally.hand = 1;
      this.taken?.();
    }
  }
  // the bat goes to this height of the window
  to(py) {
    const { view } = this;
    if (!view) return;
    const m = (py - view.cy) / view.f;
    this.rally.wish = this.flat ? (py - view.mid) / view.sy : (m * view.d) / (view.sin + m * view.cos);
    this.take();
  }
  place() {
    const { view, rally, flat } = this;
    const { z } = rally.bats[1];
    return flat ? view.flat(rally.X, z) : view.see(rally.X, 0.15, z);
  }
  // every picture: hold the keys, get tired, and keep the handle where the bat is
  step(dt, flat) {
    const { rally, el, view } = this;
    this.flat = flat;
    this.idle += dt;
    if (this.push) {
      const reach = rally.Z - BAT.half;
      rally.wish = clamp(rally.wish + this.push * dt * 9, -reach, reach);
      this.idle = 0;
    }
    if (this.idle > LET_GO && this.touch === null) rally.hand = 0;
    const [x, y, s] = this.place();
    const high = BAT.half * 2 * (flat ? view.sy : s * view.sin) + 34;
    el.style.height = `${Math.round(high)}px`;
    el.style.transform = `translate(${Math.min(x + 6, view.W - 34).toFixed(1)}px, ${(y - high / 2).toFixed(1)}px)`;
    const value = Math.round((-rally.bats[1].z / (rally.Z - BAT.half)) * 100);
    if (value !== this.said) el.setAttribute('aria-valuenow', (this.said = value));
  }
}
