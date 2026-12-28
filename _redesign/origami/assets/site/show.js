/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies at the stop with the studio's apps. One with something to spell is a bomb with its letters on it; when that goes off,
// the same sheet comes back with the longer word. One with nothing to spell is a picture frame.
// From one thing to the next the paper always does the same: it comes undone, turns over, is printed on the side nobody sees, and is folded again.
import { apps } from './apps.js';
import { spelling } from './words.js';
import { $, TAU, calm, quiet, ss, still } from './page.js';
import { start } from './stops.js';
import { NONE, about, back, between, both, turned } from './turn.js';

// seconds: when it comes undone, when it turns over, when it is folded again
const BANG = { undo: [0.45, 0.8], turn: [0.8, 1.75], redo: [1.5, 3.5], end: 3.8 },
  NEXT = { undo: [0, 0.12], turn: [0.12, 0.41], redo: [0.41, 0.78], end: 0.79 },
  WAITS = 7.5, // left alone for this long, the fuse burns down by itself, once
  AXIS = [0.25, 1, 0]; // the way it turns over
const SIDES = ['front', 'back'];

const look = (app, late = false) => {
  const { before, after } = spelling(app),
    word = late ? after : before,
    model = !before ? 'frame' : late && app.guest === 'fizz' ? 'penguin' : 'bomb';
  return { app, word, first: before.length, late, model, key: `${model} ${app?.slug} ${word}` };
};

export class Show {
  constructor({ sound, burst, fresh }) {
    Object.assign(this, { sound, burst, fresh });
    this.now = look(apps.app);
    this.job = null;
    this.waits = 0;
    this.button = $('[data-act=bang]');
    apps.onFrame(({ app, d }) => this.#turn(look(app), NEXT, d));
  }
  get model() {
    return this.now.model;
  }
  bang() {
    if (this.job || !this.now.word) return;
    this.went = true;
    if (!calm) this.sound.play('fuse');
    this.#turn(look(this.now.app, !this.now.late), BANG);
  }
  #turn(to, times, dir = 1) {
    if (calm || still) {
      this.job = null;
      this.#become(to);
      return this.fresh();
    }
    const j = this.job;
    let t = 0;
    if (times === NEXT) {
      this.sound.play('crease', { gain: 0.6 });
      // A second tap can catch the paper in mid-air. On the way out,
      // reprint the hidden side. On the way back, finish the half turn
      // before starting the next one. Only one choice can be waiting.
      if (j?.times === NEXT) {
        const { turn, redo } = NEXT;
        if (j.t < (turn[0] + turn[1]) * 0.5) {
          j.to = to;
          if (j.t < turn[0]) j.dir = dir;
          return;
        }
        if (j.t < turn[1]) {
          j.waiting = to.key === this.now.key ? null : { to, dir };
          return;
        }
        t = turn[0] * Math.max(0, 1 - (j.t - redo[0]) / (redo[1] - redo[0]));
      }
    }
    this.job = { from: this.now, to, times, t, done: {}, dir };
  }
  #become(to) {
    this.now = to;
    if (this.button) this.button.textContent = to.late ? 'Fold the bomb again' : 'Set it off';
  }
  // near: 1 when the visitor is at this stop. away: is it out of sight?
  tick(d, near, away) {
    const j = this.job;
    if (j) {
      const was = j.t,
        { undo, turn, end } = j.times,
        now = (at) => was < at && was + d >= at;
      j.t += d;
      if (j.times === BANG && now(undo[0])) this.burst();
      if (now(turn[0])) this.sound.play('flutter');
      if (now((turn[0] + turn[1]) / 2)) this.#become(j.to);
      if (j.waiting && j.t >= turn[1]) {
        const { to, dir } = j.waiting;
        this.job = { from: this.now, to, dir, times: NEXT, t: NEXT.turn[0], done: {} };
      } else if (j.t >= end) this.job = null;
    } else if (away && this.now.late) this.#become(look(this.now.app));
    this.waits = near > 0.9 && !j ? this.waits + d : 0;
    if (this.waits > WAITS && !quiet && !this.went && this.model === 'bomb') this.bang();
  }
  // seconds since the fuse was lit, while it still burns, or -1
  get fuse() {
    const j = this.job;
    return j?.times === BANG && j.t < BANG.undo[0] ? j.t : -1;
  }
  // how far undone the paper is (0 folded, 1 flat), and how it lies while it turns over. rest: the way it lies when nothing happens
  pose(rest, lying) {
    const j = this.job;
    if (!j) return null;
    const { undo, turn, redo } = j.times,
      loose = j.t < redo[0] ? ss(...undo, j.t) : 1 - ss(...redo, j.t),
      g = ss(...turn, j.t),
      X = between(rest, lying, loose),
      from = both(X, start(j.from.model)),
      to = both(X, start(j.to.model)),
      paper = both(about(...AXIS, TAU * g * j.dir), both(between(NONE, both(to, back(from)), g), from)),
      seen = turned(paper, [0, 0, 1])[2] > 0 ? 'front' : 'back';
    for (const side of SIDES) if (g >= 1 || (g > 0.12 && side !== seen)) j.done[side] = true;
    return { loose, paper, Q: both(paper, back(start(this.model))), flutter: Math.sin(Math.PI * g) };
  }
  // what a side of the paper says at this moment
  print(side) {
    const j = this.job;
    if (!j) return this.now;
    return j.done[side] ? j.to : j.from;
  }
}
