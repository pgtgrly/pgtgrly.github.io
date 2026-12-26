/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Getting about: each of the two walks along the path, runs when he is far behind, and leaps on and off things.
import { clamp, mix } from '../art/sheet.js';

export class Mover {
  constructor({ pace, hop }) {
    Object.assign(this, {
      pace,
      hop,
      x: 0,
      y: 0,
      way: 1,
      step: null,
      leap: null,
      on: 'path',
      there: false,
      air: 0,
    });
  }

  // straight there, for photographs and still pictures
  place(w, spot) {
    this.leap = this.step = null;
    this.on = spot.on || 'path';
    this.x = spot.x;
    this.y = floor(w, this.on, spot.x, spot);
    this.way = spot.way || this.way;
    this.there = true;
  }

  jump(x, y, long = 0.5, high = this.hop) {
    this.leap = { x0: this.x, y0: this.y, x1: x, y1: y, t: 0, long, high };
    this.way = Math.sign(x - this.x) || this.way;
  }

  go(w, spot, dt, view) {
    const on = spot.on || 'path';
    this.there = false;
    if (this.leap) {
      const l = this.leap;
      l.t = Math.min(1, l.t + dt / l.long);
      this.x = mix(l.x0, l.x1, l.t);
      this.y = mix(l.y0, l.y1, l.t) - l.high * 4 * l.t * (1 - l.t);
      this.step = 0.1;
      if (l.t === 1) this.leap = null;
      return;
    }
    // far behind and out of sight: nobody sees him catch up
    if (
      view &&
      (this.x < view[0] - 44 || this.x > view[1] + 44) &&
      spot.x > view[0] - 40 &&
      spot.x < view[1] + 40
    ) {
      this.on = 'path';
      this.x = this.x < view[0] ? Math.max(view[0] - 26, 2) : view[1] + 26;
    }
    const goal = on === this.on ? spot.x : this.on === 'up' || on === 'up' ? w.village.cross : spot.x;
    const d = goal - this.x;
    if (on !== this.on && Math.abs(d) < 3) {
      const x =
        on === 'path'
          ? this.x + (this.on === 'up' ? 16 : 14 * (Math.sign(spot.x - this.x) || 1))
          : on === 'up'
            ? this.x + 8
            : spot.x;
      this.jump(
        x,
        floor(w, on, x, spot),
        this.on === 'up' || on === 'up' ? 0.9 : 0.45,
        this.on === 'up' ? 12 : on === 'up' ? 30 : this.hop,
      );
      this.on = on;
      return;
    }
    if (Math.abs(d) < 1.2 && on === this.on) {
      this.x = goal;
      this.y = floor(w, on, goal, spot);
      this.step = null;
      this.there = true;
      this.way = spot.way || this.way;
      return;
    }
    const speed = clamp(Math.abs(d) * 1.9, this.pace, this.pace * 8);
    const move = Math.min(Math.abs(d), speed * dt) * Math.sign(d);
    this.x += move;
    this.y = floor(w, this.on, this.x, spot);
    this.way = Math.sign(d);
    this.step = ((this.step ?? 0) + Math.abs(move) / 19) % 1;
  }
}

function floor(w, on, x, spot) {
  if (on === 'up') return w.village.upper.y;
  if (on === 'path') return w.path[Math.round(clamp(x, 0, w.path.length - 1))] || w.ground + 9;
  return spot.y; // standing on something: a stage, the edge of the boards
}
