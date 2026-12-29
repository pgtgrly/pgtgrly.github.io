/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop of the writing: the last drops of the night race down the pane, a lane for every post, to a line that somebody has drawn. Touch one to cheer it on, or its post.
import { mix, smooth } from './kit/shape.js';
import { now, tall, calm, $$, WRITING } from './page.js';
import { doodle } from './doodles.js';
import { wobble } from './script.js';

const LANE = 0.07, // no lane is narrower than this
  REST = 3.4, // seconds between a race and the next
  READY = 1.3;

export class Race {
  constructor(w) {
    this.w = w;
    this.near = 0;
    this.runners = [];
    this.won = null;
    this.posts = $$('#writing .list li').filter((li) => li.querySelector('span'));
    this.posts.forEach((li, i) => {
      for (const kind of ['click', 'focusin'])
        li.addEventListener(kind, () => this.cheer(this.runners[i]), { signal: w.signal });
    });
  }
  open(glass) {
    // On a turn the old lanes no longer meet the finish line. Detach
    // their drops before assigning lanes in the new aspect ratio.
    if (this.on) this.#clear();
    const b = glass.querySelector('.doodle').getBoundingClientRect(),
      { H } = now,
      shown = this.posts.filter((li) => li.offsetHeight).length,
      lanes = Math.min(shown, Math.floor(b.width / H / LANE)),
      wide = Math.min(b.width / Math.max(1, lanes), H * 0.17),
      from = b.left + (b.width - wide * lanes) / 2;
    this.top = b.top / H + (tall() ? 0.01 : 0.03);
    this.goal = b.bottom / H - (tall() ? 0.035 : 0.13);
    this.lanes = Array.from({ length: lanes }, (_, i) => (from + (i + 0.5) * wide) / H);
    this.wide = wide / H;
    this.#ready();
    if (!lanes) return [];
    this.track = [...this.#marks(from, wide, lanes), ...this.#line(from, wide * lanes)];
    return [...this.track, ...this.#prize()];
  }
  // the start: a short mark between two lanes
  #marks(x, wide, lanes) {
    const { H } = now,
      w = Math.max(4, H * 0.008);
    return Array.from({ length: lanes + 1 }, (_, i) => {
      const at = x + i * wide + wobble(i, 3) * 4,
        y = (this.top - 0.022) * H;
      return {
        p: [
          [at, y],
          [at + wobble(i, 5) * 5, y + H * 0.045],
        ],
        w,
        dry: true,
      };
    });
  }
  // the finish: one long line by a finger that is not in a hurry
  #line(x, wide) {
    const { H } = now,
      w = Math.max(5, H * 0.011),
      p = Array.from({ length: 41 }, (_, i) => [
        x + (i / 40) * wide,
        this.goal * H + Math.sin(i * 0.9) * H * 0.004 + wobble(i, 7) * 3,
      ]);
    return [{ p, w, dry: true }];
  }
  // a heart under the lane of the drop that was first
  #prize() {
    if (!this.won) return [];
    const { H } = now,
      s = Math.min(this.wide * 0.8, 0.085) * H;
    return doodle('heart', this.won.lane * H - s / 2, this.goal * H + H * 0.012, s, s * 0.11).map((l) => ({
      ...l,
      dry: true,
    }));
  }
  #ready() {
    const { dice } = this.w;
    this.t = -READY;
    this.won = null;
    this.runners = this.lanes.map((x) => ({
      lane: x,
      x,
      y: this.top + dice() * 0.012,
      v: 0,
      pace: mix(0.085, 0.13, dice()),
      R: mix(0.019, 0.023, dice()) * Math.min(1, this.wide / 0.09),
      way: dice() * 6,
      luck: 1,
      turn: 0,
      cheered: 0,
      wet: { held: true, seed: dice() * 6, odd: 0.05, s: 0, age: 9 },
    }));
  }
  cheer(r) {
    if (!r || r.done || this.near < 0.5) return;
    r.cheered = 1.3;
    this.w.say('drop', { gain: 0.6, pitch: 1.4 + this.runners.indexOf(r) * 0.05 });
  }
  step(dt) {
    const { water, written, say, dice } = this.w;
    this.near = smooth(0.7, 0.3, Math.abs(now.u - WRITING));
    if (this.near <= 0 || !this.lanes?.length) {
      if (this.on) this.#clear();
      return;
    }
    if (written.stop === WRITING && written.done) this.t += dt;
    for (const r of this.runners) this.#run(r, dt);
    if (!this.on) {
      this.on = true;
      water.a.push(...this.runners.map((r) => r.wet));
    }
    if (this.runners.every((r) => r.done) && (this.rest -= dt) < 0) {
      this.#clear();
      this.#ready();
      if (written.stop === WRITING) written.replace(this.track, this.track.length, true);
    }
    if (!this.runners.some((r) => r.done) || this.won) return;
    this.won = this.runners.find((r) => r.done);
    this.rest = REST;
    say('first', { gain: 0.7 });
    if (written.stop === WRITING) written.replace([...this.track, ...this.#prize()], this.track.length);
    water.near(this.won.lane, this.goal, 0.05, (d) => !d.held && dice() < 0.5 && (d.gone = 1));
  }
  #clear() {
    this.on = false;
    const { water } = this.w;
    let n = 0;
    for (const d of water.a) if (!d.held) water.a[n++] = d;
    water.a.length = n;
  }
  // how a drop runs: in jerks, sideways when it meets another, and faster when somebody is on its side
  #run(r, dt) {
    const { water, dice } = this.w;
    if (this.t > 0 && !r.done && !calm()) {
      if ((r.turn -= dt) < 0) {
        r.turn = 0.15 + dice() * 0.6;
        r.luck = dice() < 0.2 ? 0.12 : mix(0.5, 1.7, dice());
      }
      r.cheered = Math.max(0, r.cheered - dt);
      const goal = r.pace * r.luck * (r.cheered > 0 ? 2.8 : 1),
        x0 = r.x,
        y0 = r.y;
      r.v += (goal - r.v) * (1 - Math.exp(-dt * 6));
      r.y += r.v * dt;
      r.x = r.lane + Math.sin(r.y * 13 + r.way) * this.wide * 0.13;
      water.rub(x0, y0 - r.R * 0.4, r.x, r.y, r.R * 0.62, 0.9, 0);
      water.near(r.x, r.y, r.R * 1.6, (d) => {
        if (!d.held) d.gone = 1;
      });
      if (r.y > this.goal - r.R) {
        r.done = true;
        r.y = this.goal - r.R * 0.6;
      }
    }
    Object.assign(r.wet, {
      x: r.x,
      y: r.y,
      R: r.R * smooth(0, 0.8, this.t + READY) * this.near,
      s: r.done ? 0 : r.v * 2.4,
      gone: 0,
    });
  }
  press(x, y) {
    if (this.w.written.stop !== WRITING) return false;
    const r = this.runners.find((a) => Math.hypot(a.x - x, a.y - y) < Math.max(a.R * 2.4, 0.03));
    if (!r) return false;
    this.cheer(r);
    return true;
  }
}
