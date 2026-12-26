/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The post office: a wall of pigeonholes with a sleeping face on every letter. A magnifying glass on two legs goes sniffing along
// it. When it has found the one, the whole wall leans over to see, and the letter jumps.
import { PAINT } from '../draw/ink.js';
import { all } from '../film/stuff.js';
import { Fetch } from '../cast/fetch.js';
import { catching, cheering, thinking } from '../cast/poses.js';
import { wait, wrap } from '../cast/steps.js';
import { eyes, mouth } from '../cast/parts.js';
import { envelope, Finder, Post } from '../cast/things.js';
import { HOLES, post } from '../town/places.js';
import { Act, clamp } from './act.js';
import { leap } from './letters.js';

const LOOP = 16, // beats
  NOTICE = 7.5,
  LEAP = 9.5,
  LAND = 11.25,
  Z = 7.12; // how far from the middle of the table the letters are

export class PostOffice extends Act {
  constructor(film, k) {
    super(film, k);
    this.finder = new Finder();
    this.finder.stilts = 52;
    this.finder.peek = (pen) => this.peek(pen);
    this.walker = new Post(PAINT.cream);
    this.hole = [16, 6];
    this.at0 = null;
    this.lean = this.leanV = 0;
    this.load = 0;
    this.n = 0;
  }
  get perch() {
    return 0.6;
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.55, 2.6)
      : { unit: Math.min(h * 0.262, w / 4.9), feet: 0.72, eye: 1.5, away: 8.2, x: 0 };
  }
  // the middle of a hole on the glass, and how big it is there
  spot([i, j]) {
    const [x, y, s] = this.at(
      HOLES.left + (i + 0.5) * HOLES.w,
      0.09 + HOLES.low + (j + 0.45) * HOLES.h,
      Z,
      true,
    );
    return [x + this.off, y, s * HOLES.w * 200];
  }
  marks() {
    const { phone, edge } = this.film,
      f = this.finder.x === undefined ? 0 : this.finder.x - this.off,
      x = clamp(f - (phone ? 88 : 150), phone ? edge.l + 60 : this.card[2] + 66, edge.r - 200);
    this.dog = this.dog === undefined || Math.abs(x - this.dog) > (phone ? 46 : 80) ? x : this.dog;
    this.dogX = (this.dogX ?? x) + clamp(this.dog - (this.dogX ?? x), -7, 7);
    return phone
      ? { botch: [edge.r - 70, 26, -1, 0.74], fetch: [this.dogX, 40, 1, 0.8] }
      : { botch: [Math.min(430, edge.r - 130), 62, -1, 1.05], fetch: [this.dogX, 74, 1, 1.05] };
  }
  botch(b) {
    if (this.load > 0.05) return catching(b, this.load);
    const t = this.t % LOOP;
    if (t > LAND) return cheering(b);
    return t > NOTICE + 0.5 ? catching(b, 0) : thinking(b, { turn: -0.45, look: [-0.5, -0.4] });
  }
  fetch(b) {
    const t = this.t % LOOP,
      sniff = Math.floor(b * 4) % 4;
    if (t < NOTICE)
      return {
        ...Fetch.pose(b),
        head: [4 + 3 * (sniff % 2), 12 + 3 * (sniff % 2)],
        nod: 0.32,
        look: [0.5, 0.4],
      };
    const h = t < NOTICE + 3 ? Math.abs(Math.sin((t - NOTICE) * Math.PI)) * 34 : 0;
    return {
      ...Fetch.pose(b, { wag: 1.6 }),
      jump: h,
      mouth: t < NOTICE + 3 ? 'bark' : 'smile',
      look: [0.5, -0.8],
      tilt: -0.2,
      happy: t > LAND ? 1 : 0,
    };
  }
  // a new one, somewhere else
  choose() {
    const { phone } = this.film,
      { hand } = this.film,
      n = ++this.n;
    if (hand.seen && this.touched > 0) {
      const over = this.under(hand.x, hand.y);
      if (over) return over;
    }
    const mid = HOLES.across / 2,
      wide = phone ? 4 : 11;
    let i = mid,
      j = 6;
    for (let k = 0; k < 9; k++) {
      i = Math.floor(mid + wide * Math.sin(n * 2.4 + k * 1.3));
      j = 3 + Math.floor(7.9 * (0.5 + 0.5 * Math.sin(n * 1.7 + k * 2.1)));
      if (post(i, j)) break;
    }
    return [i, j];
  }
  // which hole is under this point of the glass
  under(x, y) {
    const [x0, y0, w] = this.spot([0, 0]),
      [, y1] = this.spot([0, 1]),
      i = Math.round((x - x0) / (w || 1)),
      j = Math.round((y - y0) / (y1 - y0));
    return i >= 0 && j >= 0 && i < HOLES.across && j < HOLES.down && post(i, j) ? [i, j] : null;
  }
  press(x, y) {
    const h = this.under(x, y);
    if (!h) return false;
    this.hole = h;
    this.find();
    return true;
  }
  find() {
    this.t = Math.floor(this.t / LOOP) * LOOP + NOTICE - 0.25;
    this.film.redraw();
  }
  still() {
    this.t = NOTICE - 4;
  }
  step() {
    const { film } = this,
      was = this.t % LOOP,
      { b, bits, sound, phone } = film,
      off = this.off;
    if (this.here || was > 0) this.t += 1 / 8;
    if (film.calm) this.t = Math.min(this.t, LEAP - 0.3);
    const t = this.t % LOOP,
      passed = (at) => was < at && t >= at;
    const moved = Math.hypot(film.hand.x - (this.hx ?? 0), film.hand.y - (this.hy ?? 0)) > 3;
    [this.hx, this.hy] = [film.hand.x, film.hand.y];
    this.touched = moved ? 48 : Math.max(0, (this.touched ?? 0) - 1);
    if (
      t < NOTICE - 1.4 &&
      (Math.floor(t / 2) !== Math.floor(was / 2) || (this.touched > 40 && film.frame % 6 === 0))
    )
      this.hole = this.choose();
    const [hx, hy, hw] = this.spot(this.hole),
      size = phone ? 1.12 : 1.42,
      found = t >= NOTICE && t < LOOP - 1;
    this.hw = hw;
    if (passed(NOTICE)) {
      bits.shout(hx, hy, 1.4 * size, 9, -Math.PI * 1.05, 0.05);
      sound.play('found', { pan: hx / 800 });
    }
    if (passed(LEAP)) sound.play('hop', { pitch: 1.3 });
    // the wall is a spring: it leans over, and swings back
    this.leanV = (this.leanV + ((found && t < LEAP + 1 ? 1 : 0) - this.lean) * 0.16) * 0.78;
    this.lean += this.leanV;
    if (Math.abs(film.u - this.k) < 1) all.lean.value = this.lean;
    // the magnifying glass: the lens is over the hole, the feet are on the pavement, and the legs are as long as that takes
    const sniff = Math.floor(b * 4) % 4,
      busy = t < NOTICE,
      want = [hx - off, hy];
    this.at0 ??= want;
    this.at0[0] += (want[0] - this.at0[0]) * 0.24;
    this.at0[1] += (want[1] - this.at0[1]) * 0.24;
    const vx = want[0] - this.at0[0],
      up = clamp((-this.at0[1] + 30) / size / 100 - 1.02, 0.26, 3.4),
      p = wait(b, 0.05);
    this.finder.step(
      {
        ...p,
        up: up + (busy ? 0.03 * (sniff % 2) : 0.05 * Math.sin(b * Math.PI * 2)),
        squash: busy ? 1 - 0.035 * (sniff % 2) : p.squash,
        lean: clamp(vx / 900, -0.14, 0.14),
        bend: 0,
        feet: [
          [
            -0.2 - clamp(vx / 500, -0.2, 0.2),
            Math.abs(vx) > 20 && Math.floor(film.frame / 3) % 2 ? 0.12 : 0,
            0,
          ],
          [
            0.2 - clamp(vx / 500, -0.2, 0.2),
            Math.abs(vx) > 20 && Math.floor(film.frame / 3) % 2 === 0 ? 0.12 : 0,
            0,
          ],
        ],
        hands: found
          ? [
              [-0.46, 0.34, -2.3, 'open'],
              [0.3, 0.52, -1.35, 'point'],
            ]
          : [
              [-0.2, -0.16, 0.1, 'fist'],
              [0.3, 0.12, -1.2, 'point'],
            ],
        look: found ? [0, 0.3] : [clamp(vx / 60, -1, 1) || 0.2, 0.5],
        open: busy && sniff === 3 ? 0.7 : 1,
      },
      this.at0[0] + off,
      30,
      1,
      size,
    );
    // the letter that has been found
    this.load = Math.max(0, this.load - 0.07);
    const m = this.marks().botch,
      hands = [m[0] + off * 0 - 4, m[1] - 78 * m[3], 0.62 * m[3]];
    if (t >= LEAP && t < LAND) {
      const q = leap([hx, hy + 12, 0.36 * size], hands, (t - LEAP) / (LAND - LEAP), 30);
      this.walker.step(
        {
          ...wait(b, 0.1),
          up: 0.16,
          squash: q.squash,
          spin: q.air ? (t - LEAP - 0.4) * 4.6 : 0,
          hands: [
            [-0.3, 0.36, -2, 'open'],
            [0.3, 0.36, -1, 'open'],
          ],
          mouth: 'oh',
          open: 1,
          awake: 1,
        },
        q.at[0],
        q.at[1],
        1,
        q.at[2],
      );
      this.fly = true;
    } else if (t >= LAND) {
      if (passed(LAND)) {
        this.load = 1;
        sound.play('catch', { pan: 0.5 });
        bits.thump(hands[0], hands[1], 0.7);
      }
      const e = clamp((t - LAND - 0.8) / 1.2),
        to = [hands[0] - (phone ? 78 : 112), m[1] + 8, 0.95 * m[3]],
        q = e < 1 ? leap(hands, to, e, 40) : null,
        away = Math.max(0, t - (LOOP - 1.6)),
        p1 = wait(b, 0.4);
      this.walker.step(
        {
          ...p1,
          up: q ? 0.2 : p1.up * 0.8,
          squash: q ? q.squash : p1.squash,
          awake: 1,
          happy: 0,
          mouth: 'sing',
          look: [away ? -1 : 0, 0],
          hands: [
            [-0.34, 0.24, -2.4, 'open'],
            [0.34, 0.24, -0.7, 'open'],
          ],
        },
        (q ? q.at[0] : to[0]) - away ** 2 * 260,
        q ? q.at[1] : to[1],
        1,
        q ? q.at[2] : to[2],
      );
      this.fly = true;
    } else this.fly = false;
    this.wide = clamp((t - NOTICE) * 3);
  }
  // seen through the glass: the holes behind it, three times as big
  peek(pen) {
    const [lx, ly] = this.finder.lens,
      s = this.finder.size,
      [i0, j0] = this.hole,
      cell = 58,
      k = cell / this.hw;
    for (let j = 1; j >= -1; j--)
      for (let i = -1; i <= 1; i++) {
        const h = [i0 + i, j0 + j],
          [x, y] = this.spot(h),
          X = ((x - lx) / s) * k * s,
          Y = ((y - ly) / s) * k * s,
          paper = post(...h),
          one = !i && !j,
          gone = one && this.fly;
        pen.shape(
          [
            [X - cell / 2, Y - cell / 2],
            [X + cell / 2, Y - cell / 2],
            [X + cell / 2, Y + cell / 2],
            [X - cell / 2, Y + cell / 2],
          ],
          { fill: '#3a2418', ink: '#7c4e30', line: 2.6, soft: false },
        );
        if (!paper || gone) continue;
        const pop = one ? 1 + 0.16 * this.wide * (1 + 0.3 * Math.sin(this.film.b * 6)) : 1;
        pen.push(X, Y + 5, (((h[0] * 7 + h[1] * 13) % 5) - 2) * 0.05 * (1 - (one ? this.wide : 0)), pop);
        envelope(pen, 48, 37, { fill: paper, fold: 0.45 });
        const open = one ? this.wide : 0;
        eyes(pen, 0, -1 - 3 * open, 20, { open: open > 0.1 ? open : 0, look: [0.2, 0.2] });
        mouth(pen, 0, 11, 5, open > 0.3 ? 'oh' : 'smile');
        pen.pop();
      }
  }
  back(pen) {
    pen.shade(this.finder.x + 4, 30, 44 * this.finder.size);
    this.finder.draw(pen);
  }
  front(pen) {
    if (!this.fly) return;
    const on = wrap(this.t / LOOP) * LOOP > LAND + 2;
    if (on) pen.shade(this.walker.x, this.walker.y, 34 * this.walker.size);
    this.walker.draw(pen);
  }
}
