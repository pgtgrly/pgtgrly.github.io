/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing: a page for every post, hung on two wires one behind another, back into the dark. After a while the first one swings up and leaves over your head, and the next comes forward. Whoever points at a title gets that page.
import { sheet, write } from '../letters.js';
import { turned, seenBy } from '../eye.js';

const REST = 6.5; // seconds a page stays in front
const FLOWS = 0.62; // pages a second, at most, when they move up
const DIMS = 0.55; // of their light the pages lose while they move
const WIDE = { size: [2.5, 3], first: [0.5, 0.05, 4.9], next: [2.35, 0.55, 3.1], push: 0.13, letter: 0.23 };
const SLIM = { size: [1.75, 1.9], first: [-0.1, -0.72, 4], next: [0.95, 0.3, 3], push: 0, letter: 0.165 };
const HANGS = 0.55; // so far above a page are the wires
const CORNER = 0.16;

export class Writing {
  /** posts: [{ title, date }], the newest first. */
  constructor(slim, { posts }) {
    this.slim = slim;
    this.p = slim ? SLIM : WIDE;
    const [w, h] = this.p.size;
    const { letter } = this.p;
    this.pages = posts.map(({ title, date }) => {
      const head = sheet(title, { high: letter, most: w * 0.86, align: -1 });
      const day = sheet(date, { high: letter * 0.7, align: -1 });
      // a long title gets a longer page: it is never cut short, and never smaller than the lamps can write
      const tall = Math.max(h, head.tall + day.tall + 0.75);
      return { head, day, tall, lines: Math.floor((tall - head.tall - day.tall - 0.85) / 0.2) };
    });
    this.front = 0; // how many pages have gone by
    this.goal = 0;
    this.stays = 0;
    this.light = 1;
    this.news = []; // what there is to hear
    this.title = slim
      ? { at: [0, 0.75, 5], high: 0.42, most: 2 }
      : { at: [-1.75, 1.75, 5.6], high: 0.36, most: 6 };
  }

  /** The visitor points at this title: its page comes to the front. */
  pick(i) {
    const n = this.pages.length;
    if (n < 2) return;
    this.goal = Math.round(this.front) + ((((i - Math.round(this.front)) % n) + n) % n);
    this.stays = -4;
    if (this.goal !== this.front) this.news.push('page');
  }

  step(dt, here) {
    if (this.pages.length < 2) return;
    this.stays = here ? this.stays + dt : 0;
    if (this.stays > REST) {
      this.goal += 1;
      this.news.push('page');
      this.stays = 0;
    }
    const left = this.goal - this.front;
    const speed = Math.min(FLOWS, 0.12 + left * 0.9);
    this.front += Math.min(left, speed * dt);
    this.light += ((left > 0.02 ? 1 - DIMS : 1) - this.light) * (1 - Math.exp(-dt * (left > 0.02 ? 5 : 1.3)));
    if (left < 0.002) this.front = this.goal;
  }

  settle() {
    this.front = this.goal;
    this.light = 1;
  }

  eye(lean) {
    const { slim } = this;
    return {
      at: [lean[0] * (slim ? 0.45 : 0.85), 0.1 + lean[1] * 0.45, 0],
      yaw: lean[0] * -0.08,
      pitch: lean[1] * -0.05,
      lens: slim ? 0.56 : 0.5,
      push: this.p.push,
      lift: slim ? 0.12 : 0,
      glass: 8,
      unit: 0.2,
    };
  }

  draw(tube, { time = 0 }) {
    const n = this.pages.length;
    const { first, next, size } = this.p;
    const see = seenBy(tube.eye);
    if (!n) return;
    // the wires they hang on
    for (const s of [-0.36, 0.36]) {
      const on = (k) => first.map((v, i) => v + next[i] * k + [s * size[0], size[1] / 2 + HANGS, 0][i]);
      tube.wire(see(on(-2)), see(on(14)), 1.6, { lit: true });
    }
    // from the nearest to the furthest; one that has gone comes in again at the far end
    const round = (v) => ((v % n) + n) % n;
    const at = this.pages.map((page, i) => ({ page, i, k: round(i - this.front + 0.999) - 0.999 }));
    for (const { page, i, k } of at.sort((a, b) => a.k - b.k)) this.hang(tube, page, k, time + i * 1.7);
  }

  /** k: its place in the row, 0 in front. Below 0 it is on its way out, over us. */
  hang(tube, page, k, time) {
    const { first, next, size } = this.p;
    const [w, h] = size;
    const { tall } = page;
    const out = Math.max(0, -k);
    const at = first.map((v, i) => v + next[i] * Math.max(0, k));
    at[1] += out ** 1.5 * 3.4;
    at[2] -= out * (first[2] + 0.6);
    // it swings a little on its wires, and a leaving page tips up
    const swing = 0.035 * Math.sin(time * 0.8) + out * 0.9;
    const way = turned(0.05 * Math.sin(time * 0.53), swing);
    const hook = [at[0], at[1] + h / 2 + HANGS, at[2]];
    const frame = { at: hook, way };
    const see = seenBy(tube.eye, frame);
    const [x, top, foot] = [w / 2, -HANGS, -HANGS - tall];
    const outline = [
      [-x, foot],
      [x - CORNER * 1.6, foot],
      [x, foot + CORNER * 1.6],
      [x, top],
      [-x, top],
    ].map(([a, b]) => see([a, b, 0]));
    const far = Math.max(0, k);
    const last = this.pages.length - 1;
    const fresh = far > last - 0.001 ? 1 : Math.min(1, (last + 1 - far) * 1.2);
    const bright = (4 / (1 + far * 0.62)) * fresh * (1 - out * 0.6) * this.light;
    tube.face([outline], 0.42 * bright * 0.5, { lit: true });
    outline.reduce((a, b) => (tube.wire(a, b, bright, { thick: 1.3, lit: true }), b), outline.at(-1));
    for (const s of [-0.36, 0.36])
      tube.wire(see([s * w, 0, 0]), see([s * w, top - 0.12, -0.02]), bright * 0.6, { lit: true });
    const put = (what, a, b) =>
      write(
        tube,
        what,
        { at: hook.map((v, i) => v + a * way[0][i] + b * way[1][i] - 0.015 * way[2][i]), way },
        bright,
        {
          lit: true,
        },
      );
    const left = -x + w * 0.08;
    put(page.head, left + page.head.wide / 2, top - 0.27 - page.head.tall / 2);
    put(page.day, left + page.day.wide / 2, foot + 0.2 + page.day.tall / 2);
    // what is written under the title, too small to read
    for (let i = 0; i < page.lines; i++) {
      const y = top - 0.3 - page.head.tall - 0.24 - i * 0.2;
      const long = i === page.lines - 1 ? 0.45 : 0.78 + 0.06 * Math.sin(i * 2.4 + page.head.wide * 9);
      tube.wire(see([left, y, -0.01]), see([left + long * w, y, -0.01]), bright * 0.42, { lit: true });
    }
  }
}
