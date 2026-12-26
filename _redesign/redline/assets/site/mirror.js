/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mirror. There is only one column of lamps; a mirror swings it across the dark, and the eye keeps what it saw for a moment. Slow the mirror down and the picture thins out, every second column at a time, until a single line is left that wipes across with the world trailing behind it. Then that stops too.
// Nothing here may flicker: columns go out and come back gently, and a line needs ACROSS seconds to pass from one place to where the next one began.
import { LINES, LEVELS } from './tube.js';

const ACROSS = 3.4; // seconds
const LIVE = 3; // up to 2^3 columns between two lines the mirror is still so quick that the whole picture moves with the world
const DRIFT = 4; // from 2^4 on we see the lines wander
const FALL = 1.8; // how fast it may change: whole halvings of the picture a second… and back
const RISE = 2.4;
const KEEP = [1, 1, 0.92, 0.8, 0.62, 0.46, 0.34, 0.24, 0.16, 0.1, 0.04]; // how much of the picture the eye still holds between two lines, for each halving
const TRAIL = 0.42; // of the way to the next line: how long the light hangs behind a line
const BRIGHT = 0.6; // how bright it is there at first, once the lines are far apart: more, and a line passing by would be a flash
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Mirror {
  constructor(columns) {
    this.w = columns;
    this.last = Math.ceil(Math.log2(columns)); // so many halvings until one line is left
    this.wanted = 1; // 1: as fast as it goes. 0: it stands still
    this.at = 0; // halvings of the picture right now, 0 to last + 1
    this.from = 0; // how far the lines have wandered, in columns
    this.weight = new Float32Array(columns).fill(1);
    this.line = new Float32Array(columns);
    this.held = new Uint8Array(columns * LINES); // what the eye last saw in each place
    this.shown = new Uint8Array(columns * LINES);
  }

  /** How fast it goes right now, 0 to 1. */
  get speed() {
    return 1 - this.at / (this.last + 1);
  }

  /** Straight to a speed, for stills. */
  set(speed, from = this.from) {
    this.wanted = speed;
    this.at = (1 - speed) * (this.last + 1);
    this.from = from;
    this.fresh = true;
  }

  step(dt) {
    const goal = (1 - this.wanted) * (this.last + 1);
    const most = (goal > this.at ? FALL : RISE) * dt;
    this.at += Math.max(-most, Math.min(most, goal - this.at));
    const gap = 2 ** Math.min(this.last, this.at);
    const quick = smooth(DRIFT - 1, DRIFT, this.at) * (1 - smooth(this.last, this.last + 1, this.at));
    const was = this.from;
    this.from += (gap / ACROSS) * quick * dt;
    this.weigh(this.from - was);
  }

  /** How much of each column there is to see, and which ones the line is passing right now. moved: how far the lines came since the last picture. */
  weigh(moved = 0) {
    const { w, weight, line, at, last } = this;
    const whole = Math.min(last, Math.floor(at));
    const part = Math.min(1, at - whole);
    const gap = 2 ** whole;
    const next = whole < last ? gap * 2 : gap;
    const keep =
      KEEP.at(Math.min(KEEP.length - 1, whole)) * (1 - part) +
      KEEP.at(Math.min(KEEP.length - 1, whole + 1)) * part;
    const still = smooth(last, last + 1, at); // the last line stops, and what trails behind it goes out
    const hangs = 1 - (1 - BRIGHT) * smooth(DRIFT, DRIFT + 2, at);
    const span = 2 ** last;
    const start = this.from % span;
    for (let x = 0; x < w; x++) {
      const back = (((start - x) % span) + span) % span; // columns since a line was here
      const near = back % gap;
      const far = back % next;
      const own = far < gap ? 1 : 1 - part; // every other line goes out on the way to the next halving
      const long = Math.max(1, TRAIL * gap);
      const hang = whole < DRIFT - 1 ? 0 : Math.exp(-near / long) * own * hangs;
      weight[x] = Math.max(near < 1 ? own : 0, keep, hang) * (near < 1 ? 1 : 1 - still);
      line[x] = near < Math.max(1, moved + 1) && own > 0.5 ? 1 : 0;
    }
  }

  /** The picture as the eye has it: the lamps as they are now where the line is, and what is left of the last time everywhere else. */
  see(lamps) {
    const { w, held, shown, weight, line, at, last } = this;
    if (at <= 0) {
      shown.set(lamps);
      held.set(lamps);
      return shown;
    }
    const all = at < LIVE || this.fresh;
    this.fresh = false;
    const solid = smooth(last - 0.4, last + 0.9, at) * LEVELS; // at the very end the whole column burns
    for (let x = 0; x < w; x++) {
      const now = all || line[x];
      const k = weight[x];
      const glow = line[x] && at > DRIFT ? 1 : 0;
      for (let y = 0, i = x; y < LINES; y++, i += w) {
        if (now) held[i] = lamps[i];
        const v = held[i];
        let s = k > 0.995 ? v : Math.floor(v * k + PATTERN[(y & 3) * 4 + (x & 3)] * 0.98);
        if (glow && v) s = Math.min(LEVELS, v + 1);
        if (glow && solid > s) s = Math.round(solid);
        shown[i] = s;
      }
    }
    return shown;
  }
}
