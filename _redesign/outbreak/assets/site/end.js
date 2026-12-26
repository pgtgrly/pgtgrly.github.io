/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last stop. The screen is only a corner of the picture by now, and in the corner sits the dog, with his eyes on the jar.
import { rng } from './kit/shape.js';

const SEAT = [0.2, 0.985]; // where he sits, as shares of the screen
const PACE = 210; // dots a second when he is worried
const LOOK = 2.4; // seconds before he looks away, or back

export class EndStop {
  constructor({ screen, dog, tall, sound, held }) {
    Object.assign(this, { screen, dog, tall, sound, held });
    this.r = rng(31);
  }
  get seat() {
    return [this.screen.w * SEAT[0], this.screen.h * SEAT[1]];
  }
  settle() {
    if (this.tall) return; // on a phone the machine is out of the picture
    this.dog.scale = 1.2;
    this.dog.put(...this.seat, -1).then({ wait: 1, pose: { sit: 1, happy: 1 } });
    this.was = this.held();
    this.wait = LOOK;
  }
  enter() {
    this.settle();
  }
  leave() {
    this.dog.hide();
  }
  tick(dt, { still }) {
    if (still || this.tall) return;
    const { dog } = this;
    const held = this.held();
    if (held !== this.was) {
      this.was = held;
      dog.stop();
      if (held)
        dog.then({ wait: 0.3, face: -1, pose: { bark: 1 } }, { wait: 0.2, pose: { sit: 1, happy: 1 } });
      this.sound('bark', 0);
    }
    if (dog.busy) return;
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = LOOK * (0.6 + this.r());
    const [x, y] = this.seat;
    if (held)
      dog.then(
        { wait: 1.1, face: this.r() < 0.3 ? 1 : -1, pose: { sit: 1, look: this.r() * 2 - 1 } },
        { wait: 0.1, face: -1, pose: { sit: 1, happy: 1 } },
      );
    else
      dog.then(
        { to: [x + 130, y], pace: PACE, pose: { down: 0.8 } },
        { to: [x - 40, y], pace: PACE, pose: { down: 0.8 } },
        { wait: 0.3, face: -1, pose: { bark: 1 } },
        { call: () => this.sound('bark', 0, 0.6) },
      );
  }
  tap(x, y) {
    if (this.dog.hidden || Math.hypot(x - this.dog.x, y - this.dog.y + 60) > 90) return false;
    this.dog
      .stop()
      .then({ wait: 0.25, pose: { bark: 1, sit: 1 } }, { wait: 0.6, pose: { sit: 1, happy: 1 } });
    this.sound('bark', 0);
    return true;
  }
}
