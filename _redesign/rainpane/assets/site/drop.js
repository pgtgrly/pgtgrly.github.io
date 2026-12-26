/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop of the day job: one enormous drop, hanging right in front of your nose, with the whole street upside down in it. Push it, and it drinks the small ones; when it is too heavy, it runs.
import { clamp, mix, smooth } from './kit/shape.js';
import { now, calm, JOB } from './page.js';

const HEAVY = 1.16, // how much it can drink before it lets go
  SWELL = 2.6, // seconds until the next one hangs there
  STRETCH = 0.3;

export class Drop {
  constructor(w) {
    this.w = w;
    this.near = 0;
    this.t = 0;
    this.held = null;
    this.#fresh(1);
  }
  #fresh(size) {
    Object.assign(this, {
      size,
      v: 0,
      x: this.home?.[0] ?? 0.5,
      y: this.home?.[1] ?? 0.4,
      state: 'hang',
      wobble: 0,
      turn: 0,
      stretch: STRETCH,
    });
  }
  open(glass) {
    const b = glass.querySelector('.doodle').getBoundingClientRect(),
      { H } = now;
    this.R = (Math.min(b.width, b.height * 0.8) * 0.45) / H;
    this.home = [(b.left + b.width / 2) / H, (b.top + b.height / 2) / H + this.R * 0.08];
    this.#fresh(1);
    return [];
  }
  get radius() {
    return this.R * this.size;
  }
  step(dt) {
    const near = smooth(0.75, 0.3, Math.abs(now.u - JOB));
    if (!this.home || (near <= 0 && this.near <= 0)) return (this.near = near);
    this.near = near;
    this.t += dt;
    const { water, dice } = this.w,
      was = [this.x, this.y];
    if (this.state === 'swell') this.#swell(dt);
    else if (this.held) {
      // it comes along with the finger, a little late, like jelly
      const k = 1 - Math.exp(-dt * 7);
      this.x = mix(this.x, this.held[0], k);
      this.y = mix(this.y, this.held[1], k);
    } else if (this.state === 'run') this.#run(dt);
    else if (!calm()) this.y += dt * 0.0012;
    const moved = Math.hypot(this.x - was[0], this.y - was[1]),
      r = this.radius;
    this.wobble = clamp(this.wobble * Math.exp(-dt * 2.2) + moved * 0.9, 0, 0.09);
    this.turn += dt * 9;
    this.stretch = mix(
      this.stretch,
      STRETCH + clamp((this.y - was[1]) / dt, 0, 1.2) * 0.5,
      1 - Math.exp(-dt * 6),
    );
    if (near < 0.4) return;
    // whatever it touches is part of it now
    let drunk = 0;
    water.near(this.x, this.y, r * 0.9, (d) => {
      drunk += d.R ** 3;
      d.gone = 1;
    });
    if (moved > 1e-4) {
      water.rub(...was, this.x, this.y, r * 0.86, 0.9, 0);
      drunk += moved * r * 2e-3;
      if (dice() < moved * 26)
        water.drop(this.x + (dice() - 0.5) * r * 1.5, was[1] - r * 0.9, 0.003 + dice() ** 3 * 0.009, {
          let: 0.03,
        });
      this.w.say('drink', { gain: clamp(moved * 60, 0.05, 0.6), gap: 0.22, pitch: 1 / this.size });
    }
    this.size = Math.cbrt(this.size ** 3 + (drunk / this.R ** 3) * 3);
    if (this.size > HEAVY && this.state === 'hang') this.#letGo();
  }
  #letGo() {
    this.state = 'run';
    this.held = null;
    this.wobble = 0.08;
    this.w.say('plop', { gain: 0.8 });
  }
  #run(dt) {
    this.v = Math.min(1.5, this.v + dt * (0.25 + this.v * 1.6));
    this.y += this.v * dt;
    this.x += Math.sin(this.y * 9) * this.v * dt * 0.08;
    this.size *= Math.exp(-dt * this.v * 0.25);
    if (this.y < 1 + this.radius * 1.5) return;
    this.#fresh(0.02);
    this.state = 'swell';
  }
  // small ones run together until there is another big one
  #swell(dt) {
    this.size = Math.min(1, this.size + (dt / SWELL) * (0.35 + this.size));
    if (this.size >= 1) this.state = 'hang';
  }
  // a finger takes hold of it
  press(x, y) {
    if (this.w.written.stop !== JOB || this.state === 'run') return false;
    if (Math.hypot(x - this.x, y - this.y) > this.radius) return false;
    this.wobble = 0.07;
    this.pushed = 0;
    this.w.say('drink', { gain: 0.7 });
    return 'hold';
  }
  move(x, y) {
    if (this.state !== 'hang') return;
    if (this.held) this.pushed += Math.hypot(x - this.held[0], y - this.held[1]);
    this.held = [x, y];
    if (calm()) [this.x, this.y] = this.held;
  }
  // and when you let go after a long way, it does too
  leave() {
    this.held = null;
    if (!calm() && (this.pushed > 0.5 || this.y > 0.75)) this.#letGo();
    this.wobble = 0.07;
  }
  // for the pane: where, how large, and its shape
  get uniforms() {
    return {
      uBig: [this.x, this.y, this.near > 0 ? this.radius * smooth(0, 0.6, this.near) : 0, this.stretch],
      uBigW: [this.wobble, this.turn, this.t % 100, 0],
    };
  }
}
