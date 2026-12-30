/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters drop in one at a time. When the short word stands it glows, and a hand of light waits on it: a tap takes it.
// Whoever waits gets more letters, everything trembles, and the long word goes off by itself with four times the power.
//
//   bodies   kind 0 to 7: the letter toy.letters[kind]. Life says how much it glows
//            HAND: the hand of light, life is how clearly it is seen. GUEST: whoever drops the letters, if the app has one
//   events   land (a letter), pop (power 1 for the short word, 4 for the long one)
//   more     toy.word: what stands there now. toy.tremble: 0 to 1, for shaking what is around
//
// The floor is the bottom of the room. Cost on an M2: under 0.01 ms a step.
import { STEP, Toy, clamp, mix, smooth } from './play.js';

export const HAND = 8;
export const GUEST = 9;

const GRAVITY = 2.2; // rooms a second, each second
const BOUNCE = 0.25;
const SHAKE = 0.03; // of a letter's size, at the most
const SMALL = 1; // power of the short pop
const BIG = 4;
const EVERY = 0.42; // seconds between two letters
const PATIENCE = 2.6; // how long the short word waits when nobody scrolls
const HOLD = 0.45; // the long word stands this long before it goes off
const PAUSE = 1.1; // empty floor between two rounds
const MORE = 0.4; // of the stop: from here on scrolling brings the later letters
const NOW = 0.64; // of the stop: here the long word goes off, whatever has happened
const LAST = 0.9; // whoever got here faster than letters can fall sees it at once

export class Fall extends Toy {
  name = 'fall';

  constructor({ pair = [], guest = '', ...options } = {}) {
    super({ ...options, most: 10 });
    const [now = '', later = ''] = pair;
    this.short = later.startsWith(now) && now ? now.length : 3;
    this.letters = later.startsWith(now) && now ? [...later] : ['', '', '', '', '']; // no words: plain blocks
    this.guest = !!guest;
    this.telling = 118; // the short word stands and glows
    this.hop = 0;
    this.shrug = 0;
    this.guestX = this.wide / 2;
    this.begin(0.25);
  }

  get word() {
    return this.tiles
      .filter((t) => t.state === 'stands')
      .map((t) => t.letter)
      .join('');
  }

  // Where letter `i` belongs, and how large it is.
  place(i) {
    const n = this.letters.length;
    const size = Math.min(0.26, (0.92 * this.wide) / (n * 1.06));
    return [this.wide / 2 + (i - (n - 1) / 2) * size * 1.06, 1 - size / 2, size];
  }

  begin(wait = PAUSE) {
    this.tiles = this.letters.map((letter, i) => ({
      letter,
      i,
      state: 'waits',
      x: 0,
      y: 0,
      a: 0,
      vx: 0,
      vy: 0,
      va: 0,
      glow: 0,
    }));
    this.next = 0;
    this.wait = wait;
    this.stood = 0; // since when the short word stands
    this.whole = 0; // since when the long one does
    this.tremble = 0;
    this.gone = 0; // since when it is over
  }

  let(tile, y = this.guest ? 0.24 : -0.1) {
    const [x, , size] = this.place(tile.i);
    Object.assign(tile, {
      state: 'falls',
      x,
      y: y - size * 0.3,
      a: this.roll.between(-0.25, 0.25),
      vy: 0.1,
      va: 0,
    });
    this.next = tile.i + 1;
    this.wait = EVERY;
    this.hop = 1;
  }

  // The letters fly. `count` of them went off, the rest only lose their hold.
  burst(power, count) {
    const [a] = this.place(0);
    const [b, y] = this.place(count - 1);
    const middle = (a + b) / 2;
    for (const t of this.tiles) {
      if (t.state === 'waits') continue;
      const hit = t.i < count;
      const out = (t.x - middle) / (b - a || 1);
      t.state = 'flies';
      t.small = power === SMALL && hit;
      t.vx = hit ? out * mix(0.5, 1.7, power / BIG) + this.roll.between(-0.2, 0.2) : 0;
      t.vy = hit ? -mix(0.55, 1.75, power / BIG) * this.roll.between(0.8, 1.1) : -0.2;
      t.va = this.roll.between(-7, 7);
    }
    this.say('pop', middle / this.wide, y, power);
    this.force = { what: 'blast', x: middle / this.wide, y, reach: 0, power, first: power };
    this.gone = STEP;
    this.tremble = 0;
  }

  tap() {
    if (this.gone) return void (this.gone = PAUSE); // the next round, now
    const standing = this.tiles.filter((t) => t.state === 'stands').length;
    if (standing === this.letters.length) this.burst(BIG, standing);
    else if (standing >= this.short) {
      this.burst(SMALL, this.short);
      this.shrug = 1;
    } else {
      for (const t of this.tiles) if (t.state === 'falls') t.vy = Math.max(t.vy, 0) + 1.5; // quick now
      const from = this.next;
      for (const t of this.tiles.slice(from, this.short)) this.let(t, 0.34 - 0.14 * (t.i - from)); // all of it at once
    }
  }

  tick() {
    const n = this.letters.length;
    if (this.progress < 0.3) this.done = false;
    const hurry = this.progress >= NOW && !this.done;
    if (this.gone) this.over(hurry);
    else {
      const standing = this.tiles.filter((t) => t.state === 'stands').length;
      const short = standing >= this.short;
      if (short) this.stood += STEP;
      this.wait -= STEP * (hurry ? 8 : 1 + Math.abs(this.speed));
      const may =
        this.next < this.short || hurry || (short && (this.stood > PATIENCE || this.progress > MORE));
      if (this.next < n && this.wait <= 0 && may) this.let(this.tiles[this.next]);
      if (hurry && this.progress >= LAST && standing < n) {
        for (const t of this.tiles) {
          t.state = 'stands';
          [t.x, t.y] = this.place(t.i);
        }
        this.next = n;
        this.whole = HOLD;
      }
      const more = clamp((standing - this.short) / (n - this.short || 1));
      const due = short ? clamp(this.stood / PATIENCE) * 0.25 + more * 0.75 : 0;
      this.tremble += (due - this.tremble) * 0.12;
      if (standing === n || this.whole) {
        this.whole += STEP * (hurry ? 2 : 1);
        this.tremble = Math.max(this.tremble, clamp(this.whole / HOLD));
        if (this.whole >= HOLD) {
          this.burst(BIG, n);
          if (this.progress > 0.3) this.done = true;
        }
      }
    }
    for (const t of this.tiles) this.move(t);
    if (this.force) {
      const f = this.force;
      f.reach += 1.9 * STEP;
      f.power = f.first * clamp(1 - f.reach / 1.5);
      if (!f.power) this.force = null;
    }
    this.draw();
  }

  over(hurry) {
    this.gone += STEP;
    if (this.gone > (hurry ? 0.3 : PAUSE)) this.begin(0);
  }

  move(t) {
    if (t.state === 'waits') return;
    const [x, floor, size] = this.place(t.i);
    if (t.state === 'stands') {
      t.glow +=
        ((t.i < this.short && this.stood ? 0.5 + 0.35 * Math.sin(this.age * 5) : 0) +
          this.tremble * 0.6 -
          t.glow) *
        0.2;
      t.x += (x - t.x) * 0.4;
      t.a += ((t.i - (this.letters.length - 1) / 2) * 0.03 * this.tremble - t.a) * 0.3; // the row leans outwards
      return;
    }
    t.vy += GRAVITY * STEP;
    t.x += t.vx * STEP;
    t.y += t.vy * STEP;
    t.a += t.va * STEP;
    if (t.state === 'flies') {
      if (t.y > 1 + size || (t.small && t.vy > 0.5)) t.state = 'waits';
      return;
    }
    if (t.y < floor) return;
    t.y = floor;
    this.say('land', t.x / this.wide, 1, clamp(t.vy / 1.8));
    if (t.vy * BOUNCE > 0.12) {
      t.vy *= -BOUNCE;
      t.va = -t.a * 6;
    } else Object.assign(t, { state: 'stands', vy: 0, va: 0 });
  }

  draw() {
    const shake = this.tremble ** 2 * SHAKE;
    for (const t of this.tiles) {
      if (t.state === 'waits') {
        this.drop(t.i);
        continue;
      }
      const [, , size] = this.place(t.i);
      const s = t.state === 'stands' ? shake * size : 0;
      const small = t.small ? smooth(1 - this.gone / 0.5) : 1; // the short word leaves small
      const r = this.roll;
      this.put(
        t.i,
        t.x + r.between(-s, s),
        t.y + r.between(-s, 0),
        t.a + (r.between(-1.4, 1.4) * s) / size,
        Math.max(size * small, 1e-4),
        t.i,
        t.glow,
        t.vx,
        t.vy,
      );
    }
    // The hand waits over the short word, and is gone when the long one stands.
    const [a, y, size] = this.place(0);
    const [b] = this.place(this.short - 1);
    const seen = this.gone || this.whole ? 0 : smooth(this.stood / 0.4);
    if (seen)
      this.put(
        HAND,
        (a + b) / 2,
        y - size * (0.95 + 0.12 * Math.sin(this.age * 4)),
        0,
        size * 0.7,
        HAND,
        seen,
      );
    else this.drop(HAND);
    if (!this.guest) return;
    const [to] = this.place(clamp(this.next, 0, this.letters.length - 1));
    this.guestX += ((this.gone ? this.wide / 2 : to) - this.guestX) * 0.16;
    this.hop *= 0.86;
    this.shrug *= 0.93;
    const jump = this.force?.first === BIG ? this.force.power * 0.02 : 0;
    const nervous = this.tremble * 0.05 * Math.sin(this.age * 40);
    this.put(
      GUEST,
      this.guestX,
      0.13 - this.hop * 0.03 - jump,
      Math.sin(this.shrug * 9) * this.shrug * 0.3 + nervous,
      0.2,
      GUEST,
      1,
    );
  }

  sweep(b, i) {
    b[i + 7] += GRAVITY * 1.6 * STEP; // the floor gives way under them
  }
}
