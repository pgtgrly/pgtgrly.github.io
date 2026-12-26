/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves the coils: each is a spring that wants to be as wide as it was when it was glued down. Brushed, it shivers; pressed, it winds up; let go, it breathes out.
import { clamp } from '../kit/shape.js';

const { abs, exp, hypot, min, sin, sqrt } = Math;
const STILL = 0.0015;
export class Springs {
  constructor(coils) {
    const { list } = coils;
    const n = list.length;
    this.coils = coils;
    this.list = list;
    const all = () => new Float32Array(n);
    Object.assign(this, { n, now: 0, wind: all().fill(1), speed: all(), want: all().fill(1), x: all(), y: all(), vx: all(), vy: all(), lift: all(), spin: all(), open: all(), hx: all(), hy: all(), hs: all(), ho: all(), out: all(), vo: all(), hh: all() }); // prettier-ignore
    // `spare` coils are there only while everything is loose
    list.forEach((c, i) => c.spare && (this.wind[i] = this.want[i] = 0));
    this.at = all().fill(-1); // when the next push arrives, and how hard it is
    this.by = all();
    this.born = all().fill(-1); // when it is dropped on the card, while that is still to come
    this.pace = Float32Array.from(list, (c) => clamp(27 / sqrt(Math.max(c.r, 3) / 9), 12, 36)); // small coils are quick
    this.awake = new Set();
    this.heard = []; // who has just been struck, and how hard: for the sound
    list.forEach((c, i) => c.spare && this.#show(i));
    this.fresh = true;
  }
  #wake(i) {
    this.awake.add(i);
  }
  /* a hand passes over: whoever is under it is struck, and their neighbours a little later and a little less */
  brush(x, y, dx, dy, reach = 26) {
    const hard = min(1, hypot(dx, dy) / 26);
    if (hard < 0.02) return;
    this.list.forEach((c, i) => {
      const d = hypot(c.x - x, c.y - y) - c.r;
      if (d > reach * 4 || this.wind[i] < 0 || c.spare) return;
      const hit = d < reach ? 1 : 0.5 * exp(-(d - reach) / reach);
      if (hit < 0.04) return;
      const t = this.now + Math.max(0, d) / 620;
      if (this.at[i] >= 0 && this.by[i] > hit * hard) return;
      this.at[i] = t;
      this.by[i] = hit * hard;
      if (d < reach) {
        this.vx[i] += dx * 1.6;
        this.vy[i] += dy * 1.6;
      }
      this.#wake(i);
    });
  }
  /* a finger rests on them and winds them up, and those around it are squeezed out of the card; without a place they are let go */
  press(x, y, reach = 70) {
    this.list.forEach((c, i) => {
      if (c.spare) return;
      const d = x === undefined ? 1e9 : hypot(c.x - x, c.y - y) / reach;
      const want = d < 1 ? 0.04 + 0.96 * d * d * (3 - 2 * d) : 1;
      const r = min(c.r, 34);
      const out = d > 0.7 && d < 2.1 ? r * 2 * sin((Math.PI * (d - 0.7)) / 1.4) : 0;
      if (abs(want - this.want[i]) < 0.004 && abs(out - this.hh[i]) < 0.4) return;
      if (want > this.want[i]) {
        this.speed[i] += (want - this.want[i]) * 9;
        this.vo[i] += (want - this.want[i]) * r * 34;
      }
      [this.want[i], this.hh[i]] = [want, out];
      this.#wake(i);
    });
  }
  /* a shiver goes out from a place: `speed` pixels a second */
  shiver(x, y, speed = 900, hard = 0.7, only = () => true) {
    this.list.forEach((c, i) => {
      if (!only(c, i)) return;
      this.at[i] = this.now + hypot(c.x - x, c.y - y) / speed;
      this.by[i] = hard;
      this.#wake(i);
    });
  }
  /* nothing is there yet; when(coil, i) says after how many seconds each is dropped */
  build(when) {
    this.list.forEach((c, i) => {
      if (c.spare) return;
      this.born[i] = this.now + when(c, i);
      this.wind[i] = -1;
      this.speed[i] = 0;
      this.#wake(i);
    });
  }
  /* where a coil belongs for now: how far it is wound, how far from its place, how much turned. It gets there like a spring */
  hold(i, wind, x = 0, y = 0, spin = 0) {
    [this.want[i], this.hx[i], this.hy[i], this.hs[i]] = [wind, x, y, spin];
    this.#wake(i);
  }
  /* put somewhere at once: for the parts of a figure that moves */
  place(i, x, y, spin) {
    [this.x[i], this.hx[i], this.y[i], this.hy[i], this.spin[i], this.hs[i]] = [x, x, y, y, spin, spin];
    this.#show(i);
    this.fresh = true;
  }
  /* small and somewhere else, asleep until letGo() */
  set(i, wind, x, y) {
    [this.wind[i], this.x[i], this.y[i]] = [wind, x, y];
    [this.want[i], this.hx[i], this.hy[i]] = [1, 0, 0];
    this.#show(i);
    this.fresh = true;
  }
  letGo() {
    for (let i = 0; i < this.n; i++) {
      [this.want[i], this.hx[i], this.hy[i], this.hs[i], this.ho[i], this.hh[i]] = [
        this.list[i].spare ? 0 : 1,
        0,
        0,
        0,
        0,
        0,
      ];
      this.#wake(i);
    }
  }
  poke(i, speed) {
    this.speed[i] += speed;
    this.#wake(i);
  }
  /* the glue gives: every strip springs open and is thrown away from (x, y), but not past `right` or above `top`, where his words are */
  fly(x, y, { right, top }) {
    const { list } = this;
    for (let i = 0; i < this.n; i++) {
      const c = list[i];
      const [dx, dy] = [c.x - x, c.y - y];
      const d = hypot(dx, dy) || 1;
      const r = sin(i * 12.9898) * 43758.5453;
      const f = r - Math.floor(r);
      const far = (60 + 190 * f) * exp(-d / 900);
      [this.hx[i], this.hy[i], this.hs[i], this.ho[i]] = [
        (dx / d) * far,
        (dy / d) * far,
        (f - 0.5) * 5,
        0.55 + 0.42 * f,
      ];
      // small ones go slack, large ones only as far as there is room
      this.want[i] = 1 + Math.min(0.5 + 1.7 * f, 55 / c.r);
      if (c.spare) {
        [this.hx[i], this.hy[i], this.want[i]] = [...c.to, 1];
      } else if (c.to) {
        [this.hx[i], this.hy[i], this.ho[i], this.want[i]] = [...c.to, 0, 1.1];
      } else if (c.jumps) {
        // a tight coil that is pushed goes up like a telescope
        [this.hx[i], this.hy[i], this.hs[i], this.ho[i], this.hh[i], this.want[i]] = [
          0,
          0,
          1.4,
          0,
          c.jumps,
          1.12,
        ];
      }
      if (c.x + this.hx[i] + c.r > right) this.hx[i] = -Math.abs(this.hx[i]) * (0.2 + f);
      if (c.y + this.hy[i] + c.r > top) this.hy[i] = -Math.abs(this.hy[i]) * (0.2 + f);
      this.at[i] = this.now + d / 2600;
      this.by[i] = 1;
      this.#wake(i);
    }
  }
  /* everything at once where it was glued down */
  home() {
    for (const a of [this.hx, this.hy, this.hs, this.ho, this.hh]) a.fill(0);
    this.list.forEach((c, i) => (this.want[i] = c.spare ? 0 : 1));
    this.settle();
  }
  settle() {
    for (const a of [this.x, this.y, this.vx, this.vy, this.speed, this.spin, this.open, this.lift, this.vo])
      a.fill(0);
    this.wind.set(this.want);
    for (const a of [this.at, this.born]) a.fill(-1);
    for (let i = 0; i < this.n; i++) {
      [this.x[i], this.y[i], this.spin[i], this.open[i], this.out[i]] = [
        this.hx[i],
        this.hy[i],
        this.hs[i],
        this.ho[i],
        this.hh[i],
      ];
      this.#show(i);
    }
    this.awake.clear();
    this.coils.send();
  }
  #show(i) {
    const gone = this.list[i].spare && this.wind[i] < 0.06;
    this.coils.set(
      i,
      gone ? -1 : this.wind[i],
      this.x[i],
      this.y[i],
      this.lift[i],
      this.spin[i],
      this.open[i],
      this.out[i],
    );
  }
  #one(i, dt) {
    const { now, list } = this;
    if (this.born[i] >= 0) {
      const t = now - this.born[i];
      if (t < 0) return true;
      // a tight coil falls on to the card, and there it opens
      if (this.wind[i] < 0) this.wind[i] = 0.02;
      this.lift[i] = 90 * Math.max(0, 1 - t / 0.2) ** 2;
      this.spin[i] = (1 - this.wind[i]) * 2.4;
      if (t < 0.2) return true;
      this.lift[i] = 0;
      if (abs(1 - this.wind[i]) < 0.02 && abs(this.speed[i]) < 0.3) [this.born[i], this.spin[i]] = [-1, 0];
    }
    if (this.at[i] >= 0 && now >= this.at[i]) {
      const by = this.by[i];
      // struck, it winds up tight, springs open again, and its middle jumps out
      this.speed[i] -= by * this.pace[i] * (0.4 + 0.1 * sin(i * 7.3));
      if (!this.ho[i]) this.vo[i] += by * min(list[i].r, 34) * 24;
      this.at[i] = -1;
      if (by > 0.25) this.heard.push([list[i], by]);
    }
    const k = this.pace[i];
    const soft = this.born[i] >= 0 ? 0.5 : 1;
    const steps = Math.max(1, Math.ceil(dt * k * 1.4));
    const h = dt / steps;
    for (let q = 0; q < steps; q++) {
      this.speed[i] += ((this.want[i] - this.wind[i]) * k * k * soft * soft - this.speed[i] * k * 0.3) * h;
      this.wind[i] += this.speed[i] * h;
      this.vx[i] += ((this.hx[i] - this.x[i]) * k * k - this.vx[i] * k * 0.34) * h;
      this.vy[i] += ((this.hy[i] - this.y[i]) * k * k - this.vy[i] * k * 0.34) * h;
      this.x[i] += this.vx[i] * h;
      this.y[i] += this.vy[i] * h;
      this.vo[i] += ((this.hh[i] - this.out[i]) * 120 - this.vo[i] * 4.5) * h;
      this.out[i] += this.vo[i] * h;
    }
    if (this.at[i] < 0) this.open[i] += (this.ho[i] - this.open[i]) * (1 - exp(-dt * (this.ho[i] ? 9 : 3.4)));
    if (this.born[i] < 0) this.spin[i] += (this.hs[i] - this.spin[i]) * (1 - exp(-dt * 7));
    this.wind[i] = clamp(this.wind[i], list[i].spare ? 0 : 0.02, Math.max(1.22, this.want[i] * 1.12));
    const moving =
      abs(this.speed[i]) / k +
      abs(this.want[i] - this.wind[i]) +
      (abs(this.vx[i]) + abs(this.vy[i])) / k / 6 +
      (abs(this.hx[i] - this.x[i]) + abs(this.hy[i] - this.y[i])) / 30 +
      abs(this.hs[i] - this.spin[i]) * 0.2 +
      abs(this.ho[i] - this.open[i]) +
      (abs(this.hh[i] - this.out[i]) + abs(this.vo[i]) / 11) / 60;
    if (moving > STILL || this.at[i] >= 0 || this.born[i] >= 0) return true;
    this.wind[i] = this.want[i];
    [this.x[i], this.y[i], this.spin[i], this.open[i], this.out[i]] = [
      this.hx[i],
      this.hy[i],
      this.hs[i],
      this.ho[i],
      this.hh[i],
    ];
    this.vo[i] = this.vx[i] = this.vy[i] = this.speed[i] = 0;
    return false;
  }
  /* moves everything that is awake; true while there is something to see */
  tick(dt) {
    this.now += dt;
    if (!this.awake.size) {
      if (!this.fresh) return false;
      this.fresh = false;
      this.coils.send();
      return true;
    }
    for (const i of this.awake) {
      if (!this.#one(i, dt)) this.awake.delete(i);
      this.#show(i);
    }
    this.coils.send();
    return true;
  }
}
