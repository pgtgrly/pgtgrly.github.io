/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One of the two, with a list of things to do. A step is { to: [x, y, size] } or { do: pose, for: seconds, face, then: something }.
import { clamp, mix, smooth } from '../kit/shape.js';

const PACE = 0.62; // metres a second

export class Actor {
  constructor(figure) {
    this.figure = figure;
    this.todo = [];
    this.trip = null;
  }
  get idle() {
    return !this.todo.length && !this.trip;
  }
  put([x, y, size = 1]) {
    Object.assign(this.figure, { x, y, size });
    this.todo = [];
    this.trip = null;
    this.figure.pose('stand');
  }
  // now this, and forget the rest
  now(...steps) {
    this.todo = steps;
    this.step = null;
    if (this.trip && !this.trip.high) this.trip = null; // nobody can turn round in the middle of a leap
    return this;
  }
  then(...steps) {
    this.todo.push(...steps);
    return this;
  }
  tick(dt) {
    const f = this.figure;
    if (!f.loose) {
      if (this.trip) this.#travel(dt);
      else if (this.todo.length) this.#act(dt);
    }
    f.tick(dt);
  }
  #act(dt) {
    const s = this.todo[0],
      f = this.figure;
    if (s.to) {
      this.todo.shift();
      this.#leave(s.to);
      return;
    }
    if (this.step !== s) {
      this.step = s;
      this.left = s.for ?? 0;
      if (s.do) f.pose(s.do);
      if (s.face) f.dir = s.face;
      s.first?.();
    }
    if ((this.left -= dt) > 0) return;
    this.todo.shift();
    this.step = null;
    s.then?.();
    if (!this.todo.length && !s.stay) f.pose('stand');
  }
  #leave([x, y, size = 1]) {
    const f = this.figure,
      far = Math.abs(x - f.x),
      up = Math.abs(y - f.y);
    if (far + up < 0.01) return;
    const high = up > 0.02 || Math.abs(size - f.size) > 0.05;
    this.trip = {
      from: [f.x, f.y, f.size],
      to: [x, y, size],
      high,
      k: 0,
      // a long way is run, not walked
      over: high ? 0.75 + Math.hypot(far, up) * 0.16 : Math.min(far / PACE / size, 1.2 + far * 0.45),
    };
    if (far > 0.02) f.dir = Math.sign(x - f.x);
    f.pose(high ? 'leap' : 'walk');
  }
  #travel(dt) {
    const f = this.figure,
      t = this.trip;
    t.k = clamp(t.k + dt / t.over);
    const k = t.high ? smooth(0, 1, t.k) * 0.5 + t.k * 0.5 : t.k;
    f.x = mix(t.from[0], t.to[0], k);
    f.y =
      mix(t.from[1], t.to[1], k) +
      (t.high ? Math.sin(t.k * Math.PI) * (0.35 + Math.abs(t.to[1] - t.from[1]) * 0.12) : 0);
    f.size = mix(t.from[2], t.to[2], k);
    if (t.k < 1) return;
    this.trip = null;
    f.pose('stand');
  }
}
