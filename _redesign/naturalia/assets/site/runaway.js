/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one that got out of the first plate. It is somewhere on every page, a little ahead of whoever is reading, and runs when it is touched.
import { Body } from './folio/body.js';
import { runaway } from './folio/runaway.js';
import { Print } from './folio/gl.js';
import { join, move, smooth, turn } from './folio/sums.js';
import { $ } from './book.js';

const PACE = 150; // points of the page in a second, when it is in no hurry
const STEP = 0.46; // of its own length for every step

export class Runaway {
  constructor(press, book) {
    Object.assign(this, {
      press,
      book,
      print: new Print(press.gl),
      x: -400,
      y: 0,
      way: 0,
      steps: 0,
      hurry: 0,
      seen: 0,
      act: 0,
      spots: [],
    });
    book.extras.push((view) => this.draw(view));
  }
  // places where there is nothing to read
  measure() {
    const { W, phone } = this.book;
    const y0 = scrollY;
    this.long = phone ? 92 : 128;
    const box = (s) => {
      const b = $(s)?.getBoundingClientRect();
      return (
        b && {
          l: b.left,
          r: b.right,
          t: b.top + y0,
          b: b.bottom + y0,
          h: b.height,
          m: (b.top + b.bottom) / 2 + y0,
        }
      );
    };
    const [job, sheet, talk, post, studio, link] = [
      '.work',
      '[data-plate="colony"]',
      '#h-talks',
      '#h-posts',
      '.studio',
      '.studio .go a',
    ].map(box);
    const L = this.long;
    this.spots = (
      phone
        ? [
            job && [W - L * 0.75, job.t + 118, 0.5],
            talk && [W * 0.62, talk.m, 0.1],
            post && [W * 0.78, post.b + W * 0.84 + 96, -0.2],
            link && [W - L * 0.62, link.m + 4, 2.95],
          ]
        : [
            sheet && [sheet.l * 0.36, job.t + (job.b - job.t) * 0.47, -1.1],
            sheet && [sheet.l * 0.66, job.t + (job.b - job.t) * 0.8, -0.6],
            talk && [W * 0.8, talk.m, 2.9],
            post && [W * 0.56, post.m, 0.12],
            studio && [W * 0.17, studio.t + 132, -0.22],
          ]
    ).filter(Boolean);
  }
  // on a page where there is nothing else it is always out
  set out(v) {
    this.loose = v;
  }
  get out() {
    if (this.loose) return true;
    return !this.home && this.spots.length > 0 && this.book.y > this.book.H * 1.4;
  }
  tick(dt, still) {
    const { book } = this;
    if (!this.out) return false;
    const mid = book.y + book.H * 0.5;
    let to = this.spots.reduce((a, b) => (Math.abs(b[1] - mid) < Math.abs(a[1] - mid) ? b : a));
    if (this.away) {
      to = this.away;
      this.wait -= dt;
      if (this.wait < 0) this.away = null;
    }
    if (still || !this.placed) {
      this.placed = true;
      [this.x, this.y, this.way] = to;
      return true;
    }
    let [dx, dy] = [to[0] - this.x, to[1] - this.y];
    let far = Math.hypot(dx, dy);
    if (far > book.H * 1.6) {
      // too far to walk: it comes in from the side
      [this.x, this.y] = [to[0] < book.W / 2 ? -this.long : book.W + this.long, to[1] + 60];
      [dx, dy] = [to[0] - this.x, to[1] - this.y];
      far = Math.hypot(dx, dy);
    }
    const near = far < 3;
    const want = near ? to[2] : Math.atan2(-dy, dx);
    const off = Math.atan2(Math.sin(want - this.way), Math.cos(want - this.way));
    if (near && Math.abs(off) < 0.03 && this.act < 0.02) return false;
    this.way += off * Math.min(1, dt * (near ? 3 : 7));
    this.hurry = Math.max(0, this.hurry - dt);
    const v = near
      ? 0
      : Math.min(far * 3, PACE * (this.hurry ? 3.2 : 1 + smooth(300, 900, far) * 2.4)) *
        Math.max(0.1, Math.cos(off));
    this.x += Math.cos(this.way) * v * dt;
    this.y -= Math.sin(this.way) * v * dt;
    this.steps += ((v + Math.abs(off) * 26) * dt) / (this.long * STEP);
    this.act += ((v > 4 ? 1 : 0) - this.act) * Math.min(1, dt * 6);
    this.stale = true;
    return true;
  }
  // somebody has put a finger on it
  touch(x, y) {
    if (!this.out || Math.hypot(x - this.x, y - this.y) > this.long * 0.45) return false;
    const { W, y: top, H } = this.book;
    this.away = [
      x > W / 2 ? W * 0.16 : W * 0.86,
      Math.min(top + H * 0.88, Math.max(top + H * 0.2, y + (y > top + H / 2 ? -1 : 1) * H * 0.3)),
      this.way + 2,
    ];
    this.wait = 5;
    this.hurry = 3;
    return true;
  }
  draw(view) {
    if (!this.out || this.y < view[1] - 100 || this.y > view[1] + view[3] + 100) return;
    this.body ??= new Body(this.press.gl, runaway());
    const side = Math.ceil(this.long * 1.3);
    const D = this.book.D;
    if (this.stale || !this.print.pictures) {
      this.stale = false;
      const it = {
        body: this.body,
        put: [side / 2, side / 2, this.long, 0.5],
        m: join(turn(0, 0, this.way), move(0, 0, 0)),
        t: this.steps,
        act: this.act,
      };
      this.press.cut(this.print, [it], { wide: side, tall: side, D });
      const { gl } = this.press;
      gl.viewport(0, 0, this.book.canvas.width, this.book.canvas.height);
      gl.bindVertexArray(this.press.empty);
    }
    const snap = (v) => Math.round(v * D) / D;
    const rect = [snap(this.x - side / 2), snap(this.y - side / 2), side, side];
    this.press.sheet(rect, { print: this.print, plate: rect, alone: true });
  }
}
