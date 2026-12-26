/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand on the disc: drag it, flick it, hold it still, or tap it to make everybody jump.
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { HIGH, RC } from './turntable.js';

const GRIP = 3.6, // how far out on the disc it is held
  FASTEST = 6,
  TAP = 7; // pixels a finger may slip and still have tapped
const p = new T.Vector3();

export class Hand {
  // reach(): the discs it would take hold of, or nothing. tapped(), moved(): told when that happens
  constructor(canvas, views, { reach, tapped, moved }) {
    Object.assign(this, { canvas, views, moved, held: null });
    this.at = { x: 0, y: 0 }; // where the pointer is, from -1 to 1
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    canvas.addEventListener('pointerdown', (e) => {
      const discs = e.button ? null : reach();
      if (discs) this.#take(e, discs);
    });
    const drop = (e) => {
      if (e.pointerId !== this.held?.id) return;
      const { far, discs } = this.held;
      this.#drop();
      if (e.type === 'pointerup' && far < TAP) tapped(discs);
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
  }
  has(disc) {
    return !!this.held?.discs.includes(disc) && this.held.far >= TAP;
  }
  #take(e, discs) {
    const x = (dx) => this.views.px(p.set(dx, HIGH, RC + GRIP)).x;
    this.held = {
      discs,
      id: e.pointerId,
      x: e.clientX,
      far: 0,
      time: performance.now(),
      v: 0,
      turn: Math.max(30, Math.abs(x(0.1) - x(0)) * 10 * GRIP), // pixels to a radian
    };
    this.canvas.setPointerCapture?.(e.pointerId);
    this.canvas.classList.add('grab');
  }
  #move(e) {
    this.at.x = (e.clientX / innerWidth) * 2 - 1;
    this.at.y = (e.clientY / innerHeight) * 2 - 1;
    const { held } = this;
    if (e.pointerId !== held?.id) return;
    const now = performance.now(),
      by = e.clientX - held.x;
    held.x = e.clientX;
    held.far += Math.abs(by);
    if (held.far < TAP) return;
    held.v = mix(held.v, by / held.turn / Math.max(0.004, (now - held.time) / 1000), 0.45);
    held.time = now;
    for (const d of held.discs) {
      d.hold = null;
      d.ang += by / held.turn;
    }
    this.moved(held.discs);
  }
  #drop() {
    const { held } = this;
    this.held = null;
    this.canvas.classList.remove('grab');
    if (held.far < TAP) return;
    const v = performance.now() - held.time > 90 ? 0 : held.v; // it was held still first
    for (const d of held.discs) d.v = clamp(v / (d.step * d.def.F), -FASTEST, FASTEST);
  }
}
