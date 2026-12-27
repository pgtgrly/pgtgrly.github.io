/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera that follows the two: looks where the one you steer is going, keeps both in the picture, and does not bob with every jump.
const AHEAD = 2.6; // how far it looks in front, at full speed
const EASE = [6.5, 5]; // how quickly it settles, along and up
const TALL = 9.6; // how much of the world is seen from top to bottom, in units
const WIDEST = 13.5;
const RISE = { wide: 0.13, slim: -0.1 }; // how far above the ground they stand on it looks, as a part of the picture; on a phone the words are below
const ROOM = 1.3; // neither of them comes closer to the side of the picture than this

export class Camera {
  constructor(pair) {
    this.pair = pair;
    this.x = pair[pair.steers].x;
    this.y = pair[pair.steers].y + 2;
    this.tall = TALL;
    this.lead = 0;
    this.speed = 0;
    this.vx = this.vy = 0;
    this.stand = pair[pair.steers].y;
  }

  /** `shape` is width over height of the window. */
  step(dt, shape = 1.6) {
    const me = this.pair[this.pair.steers];
    const it = this.pair[this.pair.other(this.pair.steers)];
    const going = Math.max(-1, Math.min(1, me.vx / 6));
    this.lead += (going * AHEAD * Math.min(1, shape) - this.lead) * (1 - Math.exp(-dt * (going ? 3.4 : 0.9)));
    this.speed += (me.vx - this.speed) * (1 - Math.exp(-dt * 9)); // a spring trails behind what moves; this makes up for it
    // up and down it follows the ground, not the jump; but not so far that a fall leaves the picture
    if (me.ground) this.stand += (me.y - this.stand) * (1 - Math.exp(-dt * 5));
    const drop = me.y - this.stand;
    if (drop > 2.6) this.stand = me.y - 2.6;
    if (drop < -0.9) this.stand += (me.y + 0.9 - this.stand) * (1 - Math.exp(-dt * 9));
    const wide = Math.abs(me.x - it.x);
    const high = Math.abs(me.y - it.y);
    const want = Math.min(WIDEST, Math.max(TALL, (wide + 5) / shape, high + 6.5));
    this.tall += (want - this.tall) * (1 - Math.exp(-dt * 1.8));
    const side = Math.max(0, (this.tall * shape) / 2 - ROOM);
    const tx = me.x * 0.8 + it.x * 0.2 + this.lead + (this.speed * 2) / EASE[0];
    const ty =
      this.stand * 0.72 +
      Math.min(it.y, this.stand + 3) * 0.28 +
      this.tall * (shape < 0.8 ? RISE.slim : RISE.wide);
    [this.x, this.vx] = settle(this.x, this.vx, tx, EASE[0], dt);
    this.x = Math.max(it.x - side, Math.min(it.x + side, this.x));
    [this.y, this.vy] = settle(this.y, this.vy, ty, EASE[1], dt);
  }
}

/** A spring that arrives without swinging past. */
const settle = (x, v, to, k, dt) => {
  const e = Math.exp(-k * dt);
  const a = x - to;
  const b = v + k * a;
  return [to + (a + b * dt) * e, (v - k * b * dt) * e];
};
