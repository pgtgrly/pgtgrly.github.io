/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The starlings themselves. Each one flies to its own place in whatever they are making, and gets out of the way of a falcon.
// Places are in the page's own pixels: x to the right, y down, z towards you. `goal` also says how much wing a bird shows there, 0 to 1.
import { rng } from '../kit/shape.js';
import { LENS } from './birds.js';

const FASTEST = 1150; // pixels a second
const LOOK = 1 / 45; // seconds between two looks at where they belong
const WAVES = 4; // frights running through them at the same time

export class Flock {
  time = 0;
  #making = null;
  #placed = -1; // when they last looked where they belong
  #waves = [];

  constructor(count) {
    this.count = this.most = count;
    this.at = new Float32Array(count * 4); // x, y, z, how much wing shows
    this.go = new Float32Array(count * 4); // how it flies, and where its wings are in the beat
    this.goal = new Float32Array(count * 4);
    this.look = new Float32Array(count * 2); // which way it faces when it has arrived
    this.own = new Float32Array(count * 4); // what makes each one different
    this.late = new Float32Array(count); // seconds before it notices that the others have gone
    const r = rng(9);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 4; k++) this.own[4 * i + k] = r();
      this.go[i * 4 + 3] = r() * 6.28;
      this.look[i * 2] = 1;
    }
  }

  // what they make from now on. { place(time, flock) } fills in goal and look. `from` is where the news starts, and it takes time to get round
  make(making, from = null) {
    if (making === this.#making) return;
    this.#making = making;
    this.#placed = -1;
    const { at, late, own } = this;
    for (let i = 0; i < this.most; i++) {
      const far = from ? Math.hypot(at[i * 4] - from[0], at[i * 4 + 1] - from[1]) / 1500 : own[i * 4] * 0.4;
      late[i] = far + own[i * 4 + 1] * 0.25;
    }
  }
  // everybody at once where they belong
  settle() {
    this.#making?.place(this.time, this, 0, this.most);
    this.at.set(this.goal);
    this.late.fill(0);
    for (let i = 0; i < this.most; i++) {
      this.go[i * 4] = this.look[i * 2] * 60;
      this.go[i * 4 + 1] = this.look[i * 2 + 1] * 60;
      this.go[i * 4 + 2] = 0;
    }
  }
  // a fright that starts at x, y and runs through all of them
  fright(x, y, push = 1) {
    if (!push) return;
    this.#waves.push({ x, y, push, from: this.time });
    if (this.#waves.length > WAVES) this.#waves.shift();
  }

  step(dt, falcon = null) {
    this.time += dt;
    const { at, go, goal, own, late, count, time, clear } = this;
    if (time - this.#placed > LOOK || time < this.#placed) {
      this.#making?.place(time, this, 0, this.most);
      this.#placed = time;
    }
    this.#waves = this.#waves.filter((w) => time - w.from < 4);
    const waves = this.#waves.map((w) => ({
      ...w,
      r: (time - w.from) * 620 * (1 + 0.2 * w.push),
      wide: 60 + 30 * w.push + (time - w.from) * 40,
    }));
    const fr = falcon ? falcon.r : 0;
    for (let i = 0, k = 0; i < count; i++, k += 4) {
      if (late[i] > 0) late[i] -= dt;
      const waiting = late[i] > 0;
      const x = at[k];
      const y = at[k + 1];
      const z = at[k + 2];
      const dx = goal[k] - x;
      const dy = goal[k + 1] - y;
      const dz = goal[k + 2] - z;
      const flat = Math.abs(dx) + Math.abs(dy);
      const away = flat + Math.abs(dz);
      let vx = go[k];
      let vy = go[k + 1];
      let vz = go[k + 2];
      // a spring that is a little different for each bird; from far off they come round in a curve
      const pull = waiting ? 0 : 16 + 26 * own[k + 1];
      const drag = waiting ? 0.3 : 6.5 + 4 * own[k + 1];
      const curl = away > 60 && !waiting ? (own[k + 2] - 0.35) * 3.2 : 0;
      let ax = dx * pull - vx * drag - vy * curl;
      let ay = dy * pull - vy * drag + vx * curl;
      let az = dz * pull - vz * drag;
      let wing = goal[k + 3];
      if (clear && clear.strength) {
        // Look a wingbeat ahead on the page, including perspective. Steer
        // towards the nearest bank of empty sky with room for the next bird.
        const near = LENS / Math.max(LENS - z, 60);
        const px = clear.mx + (x + vx * 0.085 - clear.mx) * near;
        const py = clear.my + (y + vy * 0.085 - clear.my) * near;
        const left = px - clear.left,
          right = clear.right - px;
        const top = py - clear.top,
          bottom = clear.bottom - py;
        const edge = Math.min(left, right, top, bottom);
        const bank = 18 + own[k + 3] * 32;
        if (edge > -bank) {
          const push = (clear.strength * Math.min(18000, (edge + bank) * 176)) / near;
          if (edge === left || edge === right) {
            ax += edge === left ? -push : push;
            ay += (dy < 0 ? -1 : 1) * push * 0.3;
          } else {
            ay += edge === top ? -push : push;
            ax += (dx < 0 ? -1 : 1) * push * 0.3;
          }
        }
      }
      if (fr) {
        const hx = x - falcon.x;
        const hy = y - falcon.y;
        const h = hx * hx + hy * hy;
        if (h < fr * fr) {
          const d = Math.sqrt(h) + 0.01;
          const f = ((1 - d / fr) ** 1.5 * 16000 * falcon.bold) / d;
          ax += hx * f;
          ay += hy * f;
          az += (own[k + 3] - 0.5) * f * 120;
          wing = Math.max(wing, 0.85);
        }
      }
      for (const w of waves) {
        const wx = x - w.x;
        const wy = y - w.y;
        const d = Math.sqrt(wx * wx + wy * wy) + 1;
        const near = 1 - Math.abs(d - w.r) / w.wide;
        if (near > 0) {
          const f = (near * 5200 * w.push) / d / (1 + d * 0.004);
          ax += wx * f;
          ay += wy * f;
          wing = wing > 0.6 ? wing - near * 0.7 : wing + near * 0.9;
        }
      }
      vx += ax * dt;
      vy += ay * dt;
      vz += az * dt;
      const s = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (s > FASTEST) {
        const slow = FASTEST / s;
        vx *= slow;
        vy *= slow;
        vz *= slow;
      }
      go[k] = vx;
      go[k + 1] = vy;
      go[k + 2] = vz;
      at[k] = x + vx * dt;
      at[k + 1] = y + vy * dt;
      at[k + 2] = z + vz * dt;
      // whoever goes out of sight does so where the others can't be seen either, and is back at once
      if (wing < -5) at[k + 3] = flat < 90 ? wing : 0.4;
      else at[k + 3] = at[k + 3] < -5 ? wing : at[k + 3] + (wing - at[k + 3]) * Math.min(1, dt * 9);
      go[k + 3] = (go[k + 3] + dt * (22 + 12 * own[k]) * (own[k + 3] > 0.75 && s < 300 ? 0.25 : 1)) % 6.2832;
    }
  }
}
