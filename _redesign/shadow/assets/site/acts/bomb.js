/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark on legs: he dances, swells when he is lit, flies apart, and is put together again.
import { clamp, smooth as ease } from '../kit/shape.js';
import { demon } from '../cast/demon.js';
import { near, rnd, settle, spark } from './common.js';

const FUSE = 1.95, // seconds from the light to the bang
  APART = 4.6, // how long he is in pieces
  WHOLE = 6.3; // when he can dance again

export class Bomb {
  constructor() {
    this.puppet = demon();
    this.does = 'dance'; // dance, swell, gone
    this.at = 0;
  }
  lay(S, k, floor, x) {
    Object.assign(this, { k, room: S.w, x, y: floor + 2.32 * k });
    this.puppet.scale = k;
  }
  /** Seconds since he began what he is doing. */
  since(w) {
    return w.t - this.at;
  }
  turnTo(w, does) {
    this.does = does;
    this.at = w.t;
  }
  light(w) {
    if (this.does !== 'dance') return;
    this.turnTo(w, 'swell');
    w.say('fuse', this.puppet.x);
  }
  get fuse() {
    return this.puppet.point('star');
  }
  /** onBang is told once, at the bang. */
  step(w, dt, onBang) {
    this[this.does](w, dt, this.since(w), onBang);
    if (this.does === 'gone') return;
    const [x, y] = this.fuse,
      lit = this.does === 'swell';
    spark(w, x, y, lit ? 5 : rnd() < 0.75 ? 1 : 0, lit ? 2.6 : 1.1, { life: 0.5, size: 0.075, g: 3 });
  }
  dance(w, dt) {
    const D = this.puppet,
      beat = w.t * 2.1,
      hop = Math.abs(Math.sin((beat * Math.PI) / 2)),
      lean = Math.sin((beat * Math.PI) / 2);
    settle(D, this.x + Math.sin(w.t * 0.5) * this.room * 0.04, this.y + hop * 0.32 * this.k, dt, 9);
    D.a = lean * 0.1;
    for (const [s, f] of [
      ['L', -1],
      ['R', 1],
    ]) {
      const up = clamp(lean * f);
      D.set('leg' + s, -f * 0.12 - up * 0.9 * f, 13).set('shoe' + s, up * 0.9 * f + f * 0.12, 13);
    }
    D.set('armL', 1.35 + lean * 0.5, 8)
      .set('handL', 1.2 - lean * 0.7, 8)
      .set('armR', -1.45 + lean * 0.5, 8)
      .set('handR', -1.25 - lean * 0.6, 8)
      .set('mace', 1.9 + lean * 0.3);
    D.by.halo.a = D.by.halo.to = w.t * 0.12;
  }
  swell(w, dt, q, onBang) {
    const D = this.puppet,
      k = ease(0, FUSE - 0.05, q);
    D.a = Math.sin(w.t * 46) * 0.03 * k;
    settle(D, this.x, this.y + 0.1, dt, 6);
    D.scale = this.k * (1 + k * 0.17 + Math.sin(w.t * 38) * 0.012 * k);
    D.set('armL', 2.3, 9).set('handL', 0.5, 9).set('armR', -2.3, 9).set('handR', -0.5, 9);
    if (q > FUSE) this.bang(w, onBang);
  }
  bang(w, onBang) {
    const D = this.puppet;
    this.turnTo(w, 'gone');
    D.pose();
    for (const n of D.list) {
      const [x, y] = [n.m[4], -n.m[5]],
        far = Math.hypot(x, y) || 1,
        v = 3 + rnd() * 4;
      n.fx = {
        x: 0,
        y: 0,
        a: 0,
        d: 0,
        k: 1,
        vx: n.name === 'body' ? 0.4 : (x / far) * v + (rnd() - 0.5) * 2,
        vy: (y / far) * v * 0.6 + 4 + rnd() * 2,
        va: (rnd() - 0.5) * 7,
      };
    }
    onBang(D);
  }
  gone(w, dt, q) {
    const D = this.puppet,
      back = ease(APART, WHOLE - 0.1, q);
    for (const { fx: f } of D.list) {
      if (!f) continue;
      if (q < APART) {
        f.vy -= 6.5 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.a += f.va * dt;
        f.d = Math.min(3.4, f.d + dt * 1.6);
      }
      f.k = 1 - back;
    }
    D.scale = this.k;
    D.a = 0;
    D.x = near(D.x, this.x, 6, dt);
    D.y = near(D.y, this.y, 6, dt);
    if (q > WHOLE) this.mend(w);
  }
  /** Whole again, whatever he was doing. */
  mend(w) {
    this.turnTo(w, 'dance');
    this.puppet.scale = this.k;
    for (const n of this.puppet.list) n.fx = null;
  }
}
