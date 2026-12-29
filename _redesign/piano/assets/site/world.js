/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything there is, and what happens to it from one moment to the next. front.js adds the page with the words to it.
import { rng } from './kit/shape.js';
import { canvas, pinned, root, still } from './page.js';
import { place, tell } from './place.js';
import { midi, Keys } from './keys.js';
import { OFF, Roll } from './roll.js';
import { Tape } from './tape.js';
import { Bar } from './bar.js';
import { Room } from './room.js';
import { Draw } from './draw.js';

export class World {
  constructor(card) {
    this.card = card;
    this.life = new AbortController();
    this.signal = this.life.signal;
    this.calm = still;
    this.pinned = pinned;
    this.OFF = OFF;
    this.r = rng(7);
    this.t = 0;
    this.pos = this.last = this.want = 0; // px of paper that have run past the bar
    this.pan = 0; // how far down you are looking, to the pedals
    this.pace = 0; // how fast it runs, 0 to 1
    this.shift = this.pull = 0; // to one side, and taut

    this.scale = card.soft && !still && !pinned ? 0.5 : 1;
    this.m = { x: -999, y: -999, vx: 0, on: 0 }; // the pointer
    this.fresh = { keys: true, act: true, paper: true, under: true, all: true }; // what has to be drawn again
    this.sound = { play() {}, on: false };
    this.keys = new Keys(this);
    this.tape = new Tape(this);
    this.roll = new Roll(this);
    this.bar = new Bar(this);
    this.room = new Room(this);
    this.draw = new Draw(this);
    this.redraw = this.redraw.bind(this);
  }
  stop() {
    this.stopped = true;
    this.life.abort();
    clearTimeout(this.rest);
    cancelAnimationFrame(this.asked);
    this.sound.set?.(false, { save: false });
  }
  get view() {
    return this.way?.view ?? { z: 1 };
  }
  // false when the window has no size yet
  fit(more) {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return false;
    this.p = place(W, H, canvas.dataset.piano === 'band');
    tell(this.p, root.style);
    this.draw.size(this.scale);
    this.draw.fit();
    this.see();
    more?.();
    for (const k in this.fresh) this.fresh[k] = true;
    return true;
  }
  // the notes on the part of the keyboard that is in the window
  see() {
    const { p, way, keys } = this,
      half = way?.there === 2 ? way.keysAt.n / 2 : ((p.W / 2 / p.U) * 17) / 24;
    keys.seen = way?.there === 1 ? [48, 77] : [midi(Math.ceil(-half)), midi(Math.floor(half) - 1)];
  }
  advance(dt) {
    this.t += dt;
    this.room.advance(dt);
    this.keys.advance(dt);
    this.m.vx *= Math.exp(-dt * 6);
    this.m.on = Math.max(0, this.m.on - dt);
  }
  render() {
    this.draw.render();
  }
  // reduced motion: one picture, and another only when something has changed
  redraw(dt = 0) {
    if (!this.calm || this.asked || !this.p || this.stopped) return;
    this.asked = requestAnimationFrame(() => {
      this.asked = 0;
      this.advance(dt, true);
      this.keys.settle();
      Object.assign(this.fresh, { keys: true, act: true, paper: true });
      this.render();
      clearTimeout(this.rest);
      if (this.duo?.busy) this.rest = setTimeout(() => this.redraw(1), 1000);
    });
  }
}
