/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room round the piano: two candles you can blow out and light again, and the pedals under the keys.
import { clamp } from './kit/shape.js';

const OUT = 34; // how near the pointer has to be to a flame

export class Room {
  constructor(w) {
    this.w = w;
    this.lit = [1, 1];
    this.want = [1, 1];
    this.lean = [0, 0]; // each flame, and how fast it is moving
    this.push = [0, 0];
    this.relight = 0;
    this.pedals = [0.06, 0.06];
    this.foot = 0; // seconds somebody still presses one
    this.turn = 0;
    this.go = 0;
  }
  // which flame is under the pointer
  flame(x, y) {
    const { p, pan } = this.w;
    return p.flames.findIndex(([a, b]) => Math.hypot(x - a, y + pan - b + 20) < OUT);
  }
  // the pedals, once you are down there
  pedal(y) {
    const { p, pan } = this.w;
    return p.deep > 0 && pan > p.deep * 0.4 && y + pan > p.eye + 19.5 * p.U;
  }
  touch(i) {
    const { w, want, lit } = this;
    want[i] = want[i] ? 0 : 1;
    w.sound.play(want[i] ? 'strike' : 'puff', { pan: i ? 0.6 : -0.6 });
    if (w.calm) lit[i] = want[i];
  }
  // the air from the bomb
  blast() {
    this.want[0] = 0;
    this.relight = 3.2;
    this.push[1] = 3;
  }
  tread() {
    this.foot = 1.2;
    this.w.sound.play('pedal');
  }
  advance(dt) {
    const { w, lit, want, lean, push } = this,
      { m, p } = w;
    if (this.relight > 0 && (this.relight -= dt) <= 0) {
      want[0] = 1;
      w.sound.play('strike', { pan: -0.6 });
    }
    for (let i = 0; i < 2; i++) {
      lit[i] += (want[i] - lit[i]) * Math.min(1, dt * (want[i] ? 3 : 14));
      const dx = m.x - p.flames[i][0],
        dy = m.y - p.flames[i][1] + 20,
        near = Math.exp(-(dx * dx + dy * dy) / 9000) * m.on;
      push[i] += (-lean[i] * 60 - push[i] * 5 + m.vx * near * 1.5) * dt;
      lean[i] = clamp(lean[i] + push[i] * dt, -1.4, 1.4);
    }
    this.#tread(dt);
  }
  // they go up and down for as long as the paper runs
  #tread(dt) {
    const { w, pedals } = this;
    this.go += ((w.pace > 0.02 || w.pan > 4 || this.foot > 0 ? 1 : 0) - this.go) * Math.min(1, dt * 3);
    this.foot -= dt;
    this.turn += dt * 4.4 * this.go;
    const a = 0.17 * this.go * Math.sin(this.turn);
    if (Math.abs(0.06 + a - pedals[0]) < 0.001) return;
    pedals[0] = 0.06 + a;
    pedals[1] = 0.06 - a;
    w.fresh.under = true;
  }
  // how bright each flame is just now
  light(i) {
    const { t, calm } = this.w;
    if (calm) return this.lit[i];
    const flutter =
      0.05 * Math.sin(t * 9.1 + i * 2) + 0.035 * Math.sin(t * 17.3 + i) + 0.03 * Math.sin(t * 5.3 + i * 4);
    return this.lit[i] * (1 + flutter - Math.abs(this.lean[i]) * 0.25);
  }
}
