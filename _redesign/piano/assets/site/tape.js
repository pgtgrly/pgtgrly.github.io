/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Playing it yourself. While you play, the piano winds back to blank paper and punches what you play into it. Stop, and it plays it back.
import { clamp } from './kit/shape.js';
import { track } from './keys.js';
import { OFF } from './roll.js';

const CLEAN = -OFF + 90, // where the blank paper begins
  MOST = 1180, // how much of it there is
  HOLES = 400;

export class Tape {
  constructor(w) {
    this.w = w;
    this.state = 'idle'; // then: rec, back, again, home
    this.at = 0;
    this.end = 0;
    this.rest = 0;
    this.mine = [];
    this.fingers = new Map(); // notes held down, and the hole each is making
  }
  // the bar must not read the paper while it is being wound or written
  get quiet() {
    return this.state === 'back' || this.state === 'home' || this.state === 'rec';
  }
  holds(n) {
    for (const k of this.fingers.keys()) if (this.w.keys.fold(k) === n) return true;
    return false;
  }
  punched() {
    return this.mine;
  }
  down(n, v = 0.6) {
    const { w, fingers } = this;
    if (fingers.has(n)) return;
    w.keys.swing(n, v);
    w.keys.sound(n, v, 1.6);
    if (w.view.z > 1.02 || w.calm) return fingers.set(n, null); // too far from the paper to punch it
    if (w.auto) w.play(false);
    if (this.state !== 'rec') this.#blank();
    this.rest = 0;
    const s = { t: track(n), a: this.at + OFF, b: this.at + OFF + w.p.pit * 0.8, c: 0, n, v };
    if (this.mine.length < HOLES) {
      this.mine.push(s);
      w.roll.add(s);
    }
    fingers.set(n, s);
    w.keys.puff[s.t] = 1.6;
    w.sound.play('punch');
  }
  #blank() {
    const { roll, sound } = this.w,
      old = new Set(this.mine);
    for (const t of new Set(this.mine.map((s) => s.t))) {
      roll.tracks[t] = roll.tracks[t].filter((s) => !old.has(s));
      roll.again(t);
    }
    this.mine = [];
    this.state = 'rec';
    this.at = CLEAN;
    sound.play('lever');
  }
  up(n) {
    const { w, fingers } = this,
      s = fingers.get(n);
    if (!fingers.delete(n)) return;
    w.bar.again = true;
    if (!s) return;
    s.b = Math.max(s.a + w.p.pit * 0.8, this.at + OFF);
    w.roll.again(s.t);
  }
  release() {
    for (const n of [...this.fingers.keys()]) this.up(n);
  }
  // back to the words, if someone scrolls
  leave() {
    if (this.state === 'idle') return;
    this.release();
    this.state = 'home';
  }
  advance(dt) {
    const { w } = this,
      { roll } = w;
    if (this.state === 'rec') {
      this.at += roll.speed * dt;
      this.rest += this.fingers.size ? 0 : dt;
      for (const s of this.fingers.values()) {
        if (!s) continue;
        s.b = Math.max(s.b, this.at + OFF);
        if (w.t - (s.drawn ?? 0) > 0.07) {
          s.drawn = w.t;
          roll.again(s.t);
        }
      }
      if (this.rest > 1.4 || this.at > CLEAN + MOST) {
        this.release();
        this.end = this.at - this.rest * roll.speed + 40;
        this.state = 'back';
        this.at = CLEAN - 40;
        w.sound.play('lever');
      }
    } else if (this.state === 'back' && Math.abs(w.pos - this.at) < 3) {
      this.state = 'again';
      w.sound.play('lever');
    } else if (this.state === 'again') {
      this.at += roll.speed * dt;
      if (this.at > this.end) this.state = 'home';
    } else if (this.state === 'home' && Math.abs(w.pos - w.want) < 2) this.state = 'idle';
  }
  // where the paper should be, and how fast it gets there
  get goal() {
    return this.state === 'idle' || this.state === 'home' ? this.w.want : this.at;
  }
  follow(dt) {
    const gap = this.goal - this.w.pos,
      rate = this.state === 'idle' ? 60 : Math.abs(gap) < 12 ? 40 : 9;
    return clamp(gap * Math.min(1, dt * rate), -9000 * dt, 9000 * dt);
  }
}
