/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens to the set as the evening goes on: it warms up, loses the picture, gets thumped, and you lean in to read.
import { clamp, rng, smooth } from './kit/shape.js';
import { between, screen } from './place.js';

const WALK = 0.95, // seconds to lean in or sit back
  BLEND = 0.25; // and a little more for one careful picture of the room to turn into the other

export class Evening {
  constructor(w) {
    this.w = w;
    this.chance = rng(11);
    this.lean = 0;
    this.away = 0; // seconds until the bad reception goes by itself; below 0 it is being knocked out
    this.quiet = 24; // seconds until it starts
    this.lampOn = true;
    Object.assign(w, { bad: 0, shake: 0, gauss: 0, flash: 0, lamp: 1, power: w.calm ? 1 : 0, on: true });
  }
  tuned(quick) {
    const { w } = this;
    w.age = 0;
    w.switched = quick ? 9 : 0;
    w.bad = this.away = 0;
    this.quiet = 20 + this.chance() * 22;
  }
  thump() {
    const { w } = this;
    w.shake = 1;
    w.bad = Math.max(w.bad, 0.5);
    this.away = -0.22;
    w.dog?.startle();
    w.sound.play('thump');
  }
  degauss() {
    const { w } = this;
    w.gauss = 1;
    w.shake = Math.max(w.shake, 0.35);
    w.dog?.startle(0.6);
    w.sound.play('degauss');
  }
  // the set jumps on its table, and has a hard time finding the picture again
  jump() {
    const { w } = this;
    w.shake = 0.9;
    w.flash = 1;
  }
  switchLamp() {
    this.lampOn = !this.lampOn;
    if (this.w.calm) this.w.lamp = +this.lampOn;
    this.w.sound.play('lamp');
    return this.lampOn;
  }
  worsen(v) {
    this.w.bad = v;
    this.away = 9;
  }
  #reception(dt) {
    const { w } = this;
    if (w.show?.busy) return; // one thing at a time
    if (this.away < 0) {
      if ((this.away += dt) >= 0) w.bad = this.away = 0;
    } else if (this.away > 0) {
      this.away -= dt;
      w.bad = Math.min(0.85, w.bad + dt * 0.5);
      if (this.away <= 0) {
        w.bad = this.away = 0;
        this.quiet = 26 + this.chance() * 24;
      }
    } else if ((this.quiet -= dt) < 0) this.worsen(0.05);
  }
  advance(dt) {
    const { w } = this,
      full = 1 + BLEND / WALK,
      to = w.now.near && w.places.length > 1 ? full : 0;
    w.age += dt;
    w.switched += dt;
    w.shake = Math.max(0, w.shake - dt * 2.4);
    w.gauss = Math.max(0, w.gauss - dt * 0.85);
    w.flash = Math.max(0, w.flash - dt * 2.2);
    w.lamp += (+this.lampOn - w.lamp) * Math.min(1, dt * 9);
    w.power = w.calm ? +w.on : clamp(w.power + (w.on ? dt * 1.5 : -dt * 2.6));
    const elapsed = (performance.now() - w.dial.turned) * 0.001;
    if (w.calm || w.jumping || w.keys || (!w.pinned && elapsed > 0.97)) this.lean = to;
    else this.lean += clamp(to - this.lean, -dt / WALK, dt / WALK);
    if (w.calm) w.switched = 9;
    else if (!w.band) this.#reception(dt);
    this.moving = this.lean !== to;
    this.view();
  }
  // where you are now, and which pictures of the room are needed for it
  view() {
    if (this.w.places.length < 2) this.lean = 0;
    const { w } = this,
      [far, near = far] = w.places,
      both = clamp(((this.lean - 1) * WALK) / BLEND);
    w.cam = between(far, near, smooth(0, 1, clamp(this.lean)));
    w.glass = screen(w.cam);
    w.seat = both >= 1 ? 1 : 0;
    w.both = both < 1 ? both : 0;
  }
}
