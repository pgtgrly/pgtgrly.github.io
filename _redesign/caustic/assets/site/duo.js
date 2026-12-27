/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the light of the two of them does while the glass stands still. The robot's waves, drinks his coffee and ducks; the dog's sits by the
// mark, comes when he is called, and runs along the edge of the pool to drive the letters back together.
import { clamp, mix, rng, smooth } from './kit/shape.js';
import { still } from './page.js';
import { apps } from './apps.js';

const r = rng(11),
  FLOOR = 0.475, // on the box of the light, in shares of its height
  RIM = 0.6, // the edge of the pool
  LAP = 2.9; // seconds for a run round everybody

export class Duo {
  constructor(w) {
    this.w = w;
    this.t = 0;
    this.left = { hello: 0, sip: 0, duck: 0, robot: 0, dog: 0, bark: 0, hop: 0 }; // seconds to go of each
    this.next = { sip: 5, blink: 2, blink2: 3 };
    this.robot = {
      wave: 0,
      swing: 0,
      duck: 0,
      sip: 0,
      steam: 0,
      breath: 0,
      hop: 0,
      blink: 0,
      happy: 0,
      look: [0, 0],
    };
    this.dog = { sit: 1, run: 0, step: 0, wag: 0, flop: 0, speak: 0, blink: 0, happy: 0, look: [0, 0] };
    this.bird = { flap: 0, hop: 0, slide: 0, blink: 0, look: [0, 0] };
    this.at = { x: this.home, y: FLOOR, face: 1 }; // face: 1 he looks to the left
    this.way = 0; // which way he drives the light: 1 to the right, -1 to the left
    this.run = null; // { kind, t, … }
  }
  // where they stand, in shares of the width: a little further in where the window cuts them off
  get home() {
    return this.w.place.phone ? 0.815 : 0.87;
  }
  get stands() {
    return this.w.place.phone ? 0.185 : 0.125;
  }
  /* ---- what can happen to them ---- */
  hello() {
    Object.assign(this.left, { hello: 1.7, robot: 2.4, sip: 0, hop: 0.4 });
    this.#flare('robot');
    this.w.sound.play('hello');
  }
  call() {
    this.left.bark = 0.34;
    this.#flare('dog');
    this.w.sound.play('bark');
    if (still) return void (this.left.dog = 2);
    this.run ??= { kind: 'lap', t: 0 };
  }
  bang(wait) {
    Object.assign(this.left, { duck: 1.9, hello: 0, sip: 0 });
    this.bird.hop = 1;
    this.herd(1, wait);
  }
  // d: which way the light goes. wait: how long until it starts
  herd(d, wait) {
    this.way = d;
    this.run = { kind: 'herd', t: 0, wait, from: { ...this.at }, start: d > 0 ? -0.1 : 1.1 };
  }
  // The flash lifts both front paws. The letters follow the gleam across the water.
  leap(d) {
    this.way = d;
    this.run = { kind: 'leap', t: 0, from: { ...this.at } };
    Object.assign(this.left, { hop: 0.4, robot: 1, dog: 1 });
  }
  #flare(name) {
    const o = this.w.glasses.get(name);
    if (o) o.flare = 1;
  }

  /* ---- time ---- */
  advance(dt) {
    const { left, next, robot: b, dog: f, bird, w } = this,
      go = (o, k, v, rate) => (o[k] += (v - o[k]) * (still ? 1 : Math.min(1, dt * rate)));
    this.t += dt;
    for (const k in left) left[k] = Math.max(0, left[k] - dt);
    for (const k in next) next[k] -= dt;
    if (next.sip < 0) {
      next.sip = 8 + r() * 7;
      if (!left.duck && !left.hello) left.sip = 1.7;
    }
    b.breath += dt * 1.8;
    b.steam = (b.steam + dt * 0.4) % 1;
    go(b, 'wave', left.hello ? 1 : 0, 9);
    go(b, 'duck', left.duck ? 1 : 0, left.duck ? 22 : 5);
    go(b, 'sip', left.sip ? 1 : 0, 5);
    b.hop = left.hop ? Math.sin((left.hop / 0.4) * Math.PI) : 0;
    b.swing = Math.sin(this.t * 12) * b.wave;
    b.happy = +(left.robot > 0 || b.sip > 0.8);
    b.blink = b.duck > 0.5 ? 1 : this.#blink('blink');
    this.#look(b, [this.stands, 0.36], [0.6, 0]);
    this.#runs(dt);
    go(f, 'sit', this.run || left.bark ? 0 : 1, 9);
    go(f, 'run', this.run ? 1 : 0, 10);
    f.step += dt * 15 * f.run;
    f.speak = left.bark ? 1 : 0;
    f.wag = Math.sin(this.t * (left.dog ? 17 : 5)) * (left.dog ? 1 : 0.45);
    f.flop = 0.5 + 0.5 * Math.sin(this.t * (2.3 + 11 * f.run)) * (0.25 + f.run) - f.run * 0.2;
    f.happy = +(left.dog > 0);
    f.blink = this.#blink('blink2');
    this.#look(f, [this.at.x, this.at.y - 0.1], [-0.5, 0.1], this.at.face);
    // whoever came with the app
    bird.hop = Math.max(0, bird.hop - dt * 0.8);
    bird.flap = bird.hop ? Math.abs(Math.sin(this.t * 20)) : 0.12 + 0.1 * Math.sin(this.t * 2);
    go(bird, 'slide', w.s < 1 && this.way && w.to.g.key === 'studio' ? 1 : 0, 6);
    bird.blink = f.blink;
    bird.look = b.look.map((v) => v * 0.5);
  }
  #blink(which) {
    const n = this.next;
    if (n[which] < -0.14) n[which] = 1.6 + r() * 3.6;
    return n[which] < 0 ? 1 : 0;
  }
  // Towards the latest tap, then back to each other.
  #look(who, [u, v], otherwise, face = 1) {
    const { m, studio } = this.w,
      g = studio.spot;
    let want = otherwise;
    if (g && m.on && this.w.idle < 2.5) {
      const x = g.x + u * g.w,
        y = g.y + v * g.h - this.w.sy;
      want = [clamp((m.x - x) / 220, -1, 1) * face, clamp((m.y - y) / 180, -1, 1)];
    }
    const k = who === this.dog ? [0.9, 0.7] : [1.9, 1.1];
    who.look = who.look.map((a, j) => mix(a, want[j] * k[j], 0.16));
  }
  /* ---- where he runs ---- */
  #runs(dt) {
    const { run, at, w } = this;
    if (!run) return void (at.x = this.home);
    run.t += dt;
    const was = at.x;
    if (run.kind === 'leap') {
      const k = clamp(run.t / 0.72),
        up = 4 * k * (1 - k);
      at.x = mix(run.from.x, this.home, k) - (0.044 + 0.02 * this.way) * up;
      at.y = mix(run.from.y, FLOOR, k) - 0.107 * up;
      if (k >= 1) this.#home();
    } else if (run.kind === 'lap') {
      const k = run.t / LAP,
        a = smooth(0, 1, k) * 0.25 + k * 0.75;
      at.x = 0.5 + (this.home - 0.5) * Math.cos(a * 2 * Math.PI);
      at.y = FLOOR + 0.07 * Math.sin(a * Math.PI) + 0.03 * Math.sin(a * 2 * Math.PI);
      if (k >= 1) this.#home();
    } else if (run.t < run.wait) {
      // over to the side he starts from
      const k = smooth(0, 1, run.t / run.wait);
      at.x = mix(run.from.x, run.start, k);
      at.y = mix(run.from.y, RIM, Math.min(1, k * 2.4));
    } else if (w.s < 1 && !run.over && w.to.g.key === 'studio') {
      // the light turns into its next shape where he has been: LAND in shaders/flock.js runs at the same speed
      const k = clamp(w.s / 0.66);
      at.x = this.way > 0 ? k * 1.08 - 0.04 : 1.04 - k * 1.08;
      at.y = RIM;
      run.back = run.t;
    } else {
      run.over = true;
      run.back ??= run.t;
      run.last ??= { x: at.x, y: at.y };
      const far = Math.abs(run.last.x - this.home),
        k = clamp((run.t - run.back) / (0.25 + far * 1.1));
      at.x = mix(run.last.x, this.home, k);
      at.y = mix(run.last.y, FLOOR, smooth(0.3, 1, k));
      if (k >= 1) this.#home();
    }
    if (!this.run) return; // he is home, and has sat down
    if (Math.abs(at.x - was) > 1e-4) at.face = at.x < was ? 1 : -1;
    if (this.t - (this.paw ?? 0) > 0.21) {
      this.paw = this.t;
      w.sound.play('paw', { pan: (at.x - 0.5) * 1.2, gain: at.y > RIM - 0.02 ? 1 : 0.6 });
    }
  }
  #home() {
    Object.assign(this.at, { x: this.home, y: FLOOR, face: 1 });
    this.run = null;
    this.way = 0;
    this.left.dog = 2.4;
    if (apps.at === 0 && this.w.studio.burst) this.w.sound.play('happy', { gain: 0.6 });
  }
}
