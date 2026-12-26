/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The keys, and behind each of them a hammer and a string. A key can be held by a hole in the paper, a finger, or a paw.
import { clamp } from './kit/shape.js';
import { LOW, TRACKS } from './pictures.js';

const N = 128,
  WHITE = [0, 2, 4, 5, 7, 9, 11],
  ROWS = 4; // white keys, black keys, hammers, holes in the bar
// white keys are counted from the middle C, which is 0
export const midi = (w) => 60 + 12 * Math.floor(w / 7) + WHITE[((w % 7) + 7) % 7];

export class Keys {
  constructor(w) {
    this.w = w;
    this.held = new Float32Array(N); // by the paper, for as long as the hole lasts
    this.short = new Float32Array(N); // seconds a light touch still has to go
    this.depth = new Float32Array(N);
    this.angle = new Float32Array(N); // the hammer
    this.speed = new Float32Array(N);
    this.string = new Float32Array(N); // how much it still shakes
    this.puff = new Float32Array(TRACKS); // air just let through each hole of the bar
    this.seen = [36, 84]; // the notes on the part of the keyboard you can see
    this.loud = 0;
    this.table = new Float32Array(N * ROWS * 4);
    this.texture = w.card.texture(N, ROWS, { ...w.card.table, data: this.table });
  }
  // a note off the end of what you can see goes down where you can see it
  fold(n) {
    const [a, b] = this.seen;
    while (n < a) n += 12;
    while (n > b) n -= 12;
    return clamp(n, 0, N - 1);
  }
  swing(n, v) {
    const k = this.fold(n);
    this.speed[k] = 13 + v * 10;
    this.string[k] = Math.max(this.string[k], 0.35 + v);
    if (this.angle[k] > 0.2) this.angle[k] = 0.12;
    this.loud = Math.min(1, this.loud + v * 0.5);
  }
  sound(n, gain, len, wait = 0) {
    this.w.sound.play('note', { midi: n, gain, len, wait, gap: 0 });
  }
  // a quick touch: down, and up again
  tap(n, v, len = 0.3) {
    this.short[this.fold(n)] = 0.12;
    this.swing(n, v);
    this.sound(n, v, len);
  }
  shake() {
    const { r } = this.w;
    for (let n = 0; n < N; n++)
      if (r() < 0.7) {
        this.speed[n] = 10 + r() * 22;
        this.string[n] = r();
      }
  }
  advance(dt) {
    const { held, short, depth, angle, speed, string, puff, w } = this,
      { fresh } = w;
    for (let n = 0; n < N; n++) {
      short[n] = Math.max(0, short[n] - dt);
      const down = held[n] || short[n] > 0 || w.tape.holds(n) ? 1 : 0,
        was = depth[n],
        at = angle[n];
      depth[n] += (down - was) * Math.min(1, dt * (down ? 38 : 17));
      if (Math.abs(depth[n]) < 0.002) depth[n] = 0;
      if (depth[n] !== was) fresh.keys = true;
      speed[n] += ((down ? 0.15 : 0) - at) * 420 * dt - speed[n] * 16 * dt;
      angle[n] += speed[n] * dt;
      if (angle[n] > 0.46) {
        angle[n] = 0.46;
        speed[n] *= -0.45;
      }
      if (angle[n] < 0) {
        angle[n] = 0;
        speed[n] *= -0.2;
      }
      if (Math.abs(angle[n] - at) > 0.0015) fresh.act = true;
      if (string[n]) {
        string[n] *= Math.exp(-dt * (down ? 0.9 : 3.4));
        if (string[n] < 0.03) string[n] = 0;
        fresh.act = true;
      }
    }
    for (let i = 0; i < TRACKS; i++)
      if (puff[i]) {
        puff[i] = Math.max(0, puff[i] - dt * 7);
        fresh.paper = true;
      }
    this.loud *= Math.exp(-dt * 3);
  }
  // no movement wanted: everything goes straight to where it ends up
  settle() {
    for (let n = 0; n < N; n++) {
      this.depth[n] = this.held[n] || this.w.tape.holds(n) ? 1 : 0;
      this.angle[n] = this.depth[n] * 0.15;
    }
  }
  send() {
    const { table, depth, angle, string, held, puff } = this;
    for (let w = -40; w < 40; w++) {
      table[(w + 40) * 4] = depth[clamp(midi(w), 0, 127)];
      table[(N + w + 40) * 4] = depth[clamp(midi(w) - 1, 0, 127)];
    }
    for (let n = 0; n < N; n++) {
      const o = (N * 2 + n) * 4;
      table[o] = angle[n];
      table[o + 2] = string[n];
      table[o + 3] = held[n];
    }
    for (let i = 0; i < TRACKS; i++) table[(N * 3 + i) * 4] = Math.min(1.5, puff[i]);
    this.w.card.write(this.texture, 0, 0, N, ROWS, table);
  }
}
export const track = (n) => clamp(n - LOW, 0, TRACKS - 1);
