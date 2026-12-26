/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wind horse: he follows the wind if there is any, plays round a quiet place if there is none, and goes home at the end.
import { clamp } from './kit/shape.js';
import { ORDER } from './world.js';
import { spline, swell } from './paint/brush.js';
import { P } from './paint/pigments.js';
import { horse } from './draw/horse.js';

const FAST = 9; // his fastest, in units a second
const PULL = 2.3; // how hard he makes for where he is going
const SWING = 3.4; // how quickly he can change his mind
const [TRAIL, STEP] = [16, 0.24]; // how many of his last places the gold wind is drawn through, and how far apart they are
const HOOFS = [0.04, 0.16, 0.42, 0.56]; // when in his stride each foot comes down
const LOST = 1.7; // window heights away before he takes a short cut

export class Steed {
  constructor(world, say) {
    Object.assign(this, {
      world,
      say,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 1,
      way: 1,
      face: 1,
      tilt: 0,
      gait: 0.3,
      blow: 0.6,
      speed: 0,
      rest: 0,
      path: [],
    });
    this.wind = world.live(null, { order: ORDER.live - 1, floor: 0, tall: 99, draw: (B) => this.breeze(B) });
    this.it = world.live(null, {
      order: ORDER.horse,
      floor: 0.5,
      tall: 4,
      draw: (B, t) =>
        horse(B, {
          gait: this.gait,
          t: this.rest > 0.95 ? 1 : t,
          blow: 1 - this.rest * 0.5,
          spread: 0.72 + 0.3 * clamp(this.speed / 5),
        }),
    });
    this.it.piece.done = this.wind.piece.done = 1;
  }
  put([x, y, size]) {
    Object.assign(this, { x, y, size, vx: 0, vy: 0, path: [], rest: 0, tilt: 0, way: 1, face: 1 });
    this.show();
  }
  // want: where the wind is, or null. home: [x, y, size, how far he strays from it]. stable: where he belongs, at the end
  tick(dt, t, { want, home, stable, view }) {
    const going = !want && stable;
    const roam = home[3] ?? 1.3;
    const [gx, gy] =
      want ??
      (going ? stable : [home[0] + Math.sin(t * 0.55) * roam, home[1] + Math.sin(t * 1.1 + 0.6) * 0.3]);
    if (Math.abs(this.y - gy) > view * LOST) {
      this.y = gy + Math.sign(this.y - gy) * view * 0.9;
      this.x = gx - this.face * 3;
      this.path = [];
    }
    let [dx, dy] = [gx - this.x, gy - this.y];
    const far = Math.hypot(dx, dy);
    // he stops a little short of the wind itself, so that a pointer never hides him
    if (want) {
      const k = far > 0.01 ? Math.max(0, far - 0.9) / far : 0;
      [dx, dy] = [dx * k, dy * k];
    }
    const s = Math.min(1, FAST / (Math.hypot(dx, dy) * PULL + 0.01));
    const ease = 1 - Math.exp(-dt * SWING);
    this.vx += (dx * PULL * s - this.vx) * ease;
    this.vy += (dy * PULL * s - this.vy) * ease;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.speed = Math.hypot(this.vx, this.vy);
    const near = going && far < 0.5 ? 1 : 0;
    this.rest += (near - this.rest) * (1 - Math.exp(-dt * 3));
    if (near && !this.was) this.say('home');
    this.was = near;
    if (near) this.face = 1;
    else if (Math.abs(this.vx) > 0.55) this.face = Math.sign(this.vx);
    this.way += (this.face - this.way) * (1 - Math.exp(-dt * 7));
    const lean = clamp(Math.atan2(this.vy, Math.abs(this.vx) + 2.2) * 0.6, -0.42, 0.42) * (1 - this.rest);
    this.tilt += (lean - this.tilt) * (1 - Math.exp(-dt * 5));
    const size = going ? stable[2] : want ? home[2] * 0.96 : home[2];
    this.size += (size - this.size) * (1 - Math.exp(-dt * 2.2));
    const before = this.gait;
    this.gait += dt * (0.62 + Math.min(1.35, this.speed * 0.2)) * (1 - this.rest);
    if (this.speed > 1.6)
      for (const h of HOOFS)
        if (Math.floor(this.gait - h) > Math.floor(before - h))
          this.say('hoof', { gain: clamp(this.speed / 7, 0.25, 1), x: this.x });
    this.blow = (0.45 + 0.75 * clamp(this.speed / 4)) * (1 - this.rest);
    const tail = [this.x - this.way * 1.2 * this.size, this.y + 0.1 * this.size];
    const last = this.path.at(-1);
    if (!last || Math.hypot(tail[0] - last[0], tail[1] - last[1]) > STEP) this.path.push(tail);
    if (
      this.path.length > TRAIL ||
      (this.speed < 1 && this.path.length && (this.fade = (this.fade ?? 0) + dt) > 0.05)
    ) {
      this.path.shift();
      this.fade = 0;
    }
    this.show();
  }
  // gold lines where he has been, that curl up at their ends
  breeze(B) {
    const n = this.path.length;
    if (n < 5) return;
    const strong = clamp((this.speed - 0.7) / 3) * clamp((1.7 * Math.abs(this.vx)) / (this.speed + 0.01)); // straight up or down he leaves none
    if (strong <= 0) return;
    for (const [off, from, to, wide] of [
      [-0.55, 0.1, 0.8, 1],
      [-0.1, 0.25, 0.95, 0.8],
      [0.4, 0, 0.7, 1],
      [0.8, 0.4, 0.9, 0.7],
    ]) {
      const l = [];
      for (let i = Math.floor(from * n); i < to * n; i++) {
        const [x, y] = this.path[i];
        const [u, v] = this.path[Math.min(n - 1, i + 1)];
        const [p, q] = i < n - 1 ? [u - x, v - y] : [x - this.path[n - 2][0], y - this.path[n - 2][1]];
        const s = (off * this.size) / (Math.hypot(p, q) || 1);
        l.push([x - q * s, y + p * s + Math.sin(i * 0.9 + off * 5) * 0.07]);
      }
      if (l.length < 4 || Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 0.6) continue;
      // the curl at the old end
      const [a, b] = [l[0], l[1]];
      let turn = Math.atan2(a[1] - b[1], a[0] - b[0]);
      const way = off < 0.1 ? 1 : -1;
      let [x, y] = a;
      for (let i = 0; i < 16; i++) {
        turn += way * (0.12 + i * 0.032);
        x += Math.cos(turn) * 0.1;
        y += Math.sin(turn) * 0.1;
        l.unshift([x, y]);
      }
      const line = [...l.slice(0, 16), ...spline(l.slice(16), { n: 4 })];
      B.ink(line, swell(0.05 * wide * strong, 0.1), P.indigo, { strong: 0.5 });
      B.gold(line, swell(0.036 * wide * strong, 0.1));
    }
  }
  show() {
    Object.assign(this.it, {
      x: this.x,
      y: this.y,
      size: this.size,
      flip: Math.abs(this.way) < 0.06 ? 0.06 * this.face : this.way,
      turn: this.tilt * Math.sign(this.way),
    });
    this.it.piece.x = this.x;
    this.it.piece.y = this.y;
    this.it.piece.floor = 0.6 * (1 - this.rest);
  }
}
