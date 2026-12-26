/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The falcon: it is where your pointer is, a little late, or it comes to where your finger was. The others get out of its way.
import { clamp } from '../kit/shape.js';

const STAYS = 1.6; // seconds without a move, and it climbs away
export class Falcon {
  show = 0;
  x = 0;
  y = 0;
  bold = 1;
  #vx = 0;
  #vy = 0;
  #beat = 0;
  #aim = null;
  #idle = 9;

  layout(view) {
    this.view = view;
    this.size = Math.max(74, Math.min(view.w, view.h) * 0.13);
    this.r = view.span * 0.115;
  }
  // fly to a place. from: where it comes from, if it isn't here yet
  to(x, y) {
    if (this.show < 0.02) {
      const { w, h } = this.view;
      [this.x, this.y] = [x + w * 0.3 * (x > w / 2 ? 1 : -1), y - h * 0.4];
      this.#vx = this.#vy = 0;
    }
    this.#aim = [x, y];
    this.#idle = 0;
  }
  away() {
    this.#idle = STAYS;
  }
  step(dt) {
    this.#idle += dt;
    const here = this.#idle < STAYS && this.#aim;
    this.show = clamp(this.show + (here ? dt * 5 : -dt * 1.8));
    if (this.show <= 0) return null;
    const [x, y] = here ? this.#aim : [this.x + 240 * Math.sign(this.#vx || 1), this.y - 260];
    const pull = here ? 26 : 5;
    this.#vx += ((x - this.x) * pull - this.#vx * 8.5) * dt;
    this.#vy += ((y - this.y) * pull - this.#vy * 8.5) * dt;
    this.x += this.#vx * dt;
    this.y += this.#vy * dt;
    this.speed = Math.hypot(this.#vx, this.#vy);
    this.#beat += dt * (7 + Math.min(12, this.speed * 0.02));
    this.bold = this.show * (0.7 + Math.min(1.3, this.speed / 500));
    return this;
  }
  // for near.js
  bird(time) {
    const fast = clamp(this.speed / 700);
    const side = Math.sign(this.#vx) || 1;
    return {
      kind: 'falcon',
      x: this.x,
      y: this.y,
      head: [
        side * (0.55 + 0.45 * fast),
        (this.#vy / 900) * (0.4 + fast) - 0.1 * (1 - fast),
        0.55 - 0.3 * fast,
      ],
      roll: 0.55 + 0.35 * Math.sin(time * 1.3) + 0.5 * fast,
      beat: this.#beat,
      glide: Math.sin(time * 1.9) > 0.2 && fast < 0.5,
      size: this.size,
      show: this.show,
    };
  }
}
