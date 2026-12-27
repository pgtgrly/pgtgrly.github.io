/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The loom at work: the edge of the cloth follows your scrolling, and each beat of the reed adds a few rows. The words show once they are woven.
import { clamp, mix, smooth } from './kit/shape.js';

export class Weaving {
  constructor(w) {
    this.w = w;
    this.fell = w.band ? 1e6 : 0; // down to here the cloth is woven
    this.cut = w.band ? 1 : 0; // 1 = off the loom, and free to move
    this.out = 0; // the loom slides away at the end
    this.reed = 1;
    this.shed = 0.3;
    this.side = 1;
    this.shuttle = { x: 0, y: 0, dir: 1 };
    this.beat = { p: 1, len: 0.5, add: 0, rest: 0 };
    this.parts = [...document.querySelectorAll('main, .after')];
  }
  edge() {
    return this.w.H * (this.w.phone ? 0.85 : 0.84);
  }
  // no weaving, just there
  jump() {
    this.fell = Math.min(this.w.END, this.w.Y + this.edge());
  }
  step(dt) {
    const { w, beat, shuttle } = this,
      { W, H, Y, END, phone, pitch } = w,
      edge = this.edge(),
      want = Math.min(END, Y + edge + Math.min(18, beat.rest * 1.4));
    this.out = clamp((Y + edge - END) / 150);
    this.cut = smooth(0.25, 1, this.out);
    if (w.calm || Math.abs(want - this.fell) > H * 1.1) this.fell = want;
    if (this.fell > want + 40)
      this.fell = Math.max(want, this.fell - (this.fell - want) * Math.min(1, dt * 14));
    this.fell = Math.max(this.fell, want - H * 0.17);
    const lag = want - this.fell,
      rest = w.side + (phone ? 84 : 176);
    if (beat.p < 1) this.#beat(dt, want, rest);
    else {
      this.reed = mix(this.reed, 1, Math.min(1, dt * 7));
      beat.rest += dt;
      if (lag > pitch) {
        Object.assign(beat, {
          p: 0,
          add: Math.max(pitch * 2, lag * (lag > 60 ? 0.74 : 0.9)),
          len: lag > 45 ? 0.17 : 0.26,
        });
        shuttle.dir *= -1;
        this.side *= -1;
        if (lag > 30) beat.rest = 0;
      }
    }
    this.shed = mix(this.shed, this.side * (beat.p < 1 ? 1 : 0.25), Math.min(1, dt * 12));
    shuttle.y = this.fell + (phone ? 32 : 42);
    if (beat.p >= 1) shuttle.x = shuttle.dir > 0 ? W - rest : rest;
  }
  // the shuttle crosses, and then the reed beats the new rows up
  #beat(dt, want, rest) {
    const { w, beat, shuttle } = this,
      { W, H, Y, air, sound } = w,
      was = beat.p,
      p = (beat.p = Math.min(1, was + dt / beat.len)),
      from = shuttle.dir > 0 ? rest : W - rest;
    shuttle.x = mix(from, W - from, smooth(0, 0.62, p));
    this.reed = p < 0.5 ? 1 : p < 0.74 ? 1 - smooth(0.5, 0.74, p) : smooth(0.74, 1, p);
    if (was < 0.1 && p >= 0.1) sound.play('shuttle', { pan: -shuttle.dir * 0.5 });
    if (was >= 0.74 || p < 0.74) return;
    this.fell = Math.min(want, this.fell + beat.add);
    air.push(W * (0.3 + air.r() * 0.4), clamp(this.fell - Y - 30, 0, H), 200, -7);
    sound.play('beat');
    if (air.r() < 0.7)
      air.bit(
        air.r() * W,
        this.fell - Y + 10,
        (air.r() - 0.5) * 20,
        -10 - air.r() * 25,
        4 + air.r() * 6,
        [0.8, 0.78, 0.7],
        3,
      );
  }
  // words below the edge are not woven yet, so they are not to be seen
  clip() {
    const { w, fell, cut } = this;
    if (w.band || w.reduced) return;
    for (const e of this.parts) {
      if (e.className === 'after') continue;
      const hidden =
          cut > 0.2 ? 0 : Math.max(0, e.offsetHeight - (fell - e.getBoundingClientRect().top - w.Y)),
        s = hidden ? `inset(0 -50vw ${hidden.toFixed(0)}px -50vw)` : '';
      if (e.dataset.clip === s) continue;
      e.style.clipPath = s;
      e.dataset.clip = s;
    }
  }
}
