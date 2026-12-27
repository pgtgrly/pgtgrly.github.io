/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talks and writing: a list of lines and the pictures that go with them. Pointing at a line brings its picture up.
import { picturesFor } from '../pictures/index.js';
import { C } from '../wall/paint.js';
import { Page } from './page.js';

const SIZES = [
  [1, 2],
  [1, 1],
  [1, 0],
  [0.9, 1],
  [0.9, 0],
  [0.82, 0],
];
const HOLD = 6.5; // seconds a picture stays when there is one frame for all

export class Listing extends Page {
  frames = []; // { x, y, w, h } for each picture, or one for all
  shown = 0;
  held = false;

  constructor(wall, el) {
    super(wall, el);
    this.items = this.all('li');
  }

  /* how high the list is at that size, and where each line goes */
  measure(list, { x, y, w }, size, gap) {
    const { print } = this.wall;
    const spots = [];
    for (const li of list) {
      const [link, small] = li.children;
      const title = print.split(this.text(link), w, size);
      const last = print.width(title.at(-1), size);
      const after = Math.ceil(print.width(this.text(small), size));
      const beside = last + 1.6 + after <= w;
      const at = { link: [x, y], small: [x, y + title.length * 2] };
      if (beside) at.small = [x + Math.ceil(last) + 1, y + title.length * 2 - 2];
      spots.push(at);
      y += title.length * 2 + (beside ? 0 : 2) + gap;
    }
    return { spots, end: y - gap };
  }
  text(el) {
    return (el.dataset.text ??= el.textContent.trim().replace(/\s+/g, ' '));
  }
  /* the largest print that gets the list into that many rows */
  fit(list, box, rows) {
    for (const [size, gap] of SIZES.filter(([, gap]) => gap > 0)) {
      const it = { ...this.measure(list, box, size, gap), size };
      if (it.end - box.y <= rows) return it;
    }
    return { ...this.measure(list, box, 0.82, 1), size: 0.82 };
  }
  sayList(list, { spots, size }, w, inks) {
    list.forEach((li, i) => {
      const [link, small] = li.children;
      const { link: a, small: b } = spots[i];
      this.say(link, { x: a[0], y: a[1], w, size, ink: inks[0] });
      this.say(small, { x: b[0], y: b[1], w, size, ink: inks[1], weight: 400 });
      const c = small.cells;
      link.beside = (x, y) => x >= c.x - 1 && y >= c.y && y < c.y + c.rows;
    });
  }

  pictures() {
    if (!this.frames.length) return;
    const titles = this.items.map((li) => this.text(li.children[0]));
    this.hung = picturesFor(titles).map((picture, i) => ({
      picture,
      at: this.frames[i] ?? this.frames[0],
      moment: 0,
      next: 0,
    }));
    const first = this.frames.length > 1 ? this.hung : [this.hung[this.shown]];
    first.forEach((p) => this.#hang(p));
    this.single = this.frames.length === 1 && this.items.length > 1;
    this.#mark();
  }
  /* a picture is drawn when it is first wanted */
  #hang(p, how) {
    const { x, y, w, h } = p.at;
    const { drawings, high } = p.picture;
    if (!p.figure || p.figure.gone) p.figure = this.wall.reel.etch(w, h, this.grid.ch, drawings, high);
    this.hang(p.figure, p.moment, x, y, how);
  }
  arrive() {
    this.t = 0;
    this.hung?.forEach((p, i) => (p.next = this.wall.cards.time + 1.6 + i * 0.55));
  }
  /* the pictures have two moments each, and go from one to the other now and then */
  live(dt) {
    if (!this.hung || this.wall.still) return;
    const { time } = this.wall.cards;
    this.t += dt;
    const shown = this.single ? [this.hung[this.shown]] : this.hung;
    for (const p of shown)
      if (time > p.next) {
        p.moment ^= 1;
        p.next = time + 1.7;
        this.#hang(p);
      }
    if (this.single && !this.held && this.t > HOLD) this.turn((this.shown + 1) % this.hung.length);
  }
  turn(i) {
    this.t = 0;
    if (!this.single || i === this.shown || !this.hung?.[i]) return;
    this.shown = i;
    const p = this.hung[i];
    p.moment = 0;
    p.next = this.wall.cards.time + 2.4;
    this.#hang(p, { wave: !this.wall.still });
    this.wall.sound.play('leaf', { gain: 0.4, gap: 0.3 });
    this.#mark();
  }
  /* the line the picture belongs to is the one in the other ink */
  #mark() {
    if (!this.single) return;
    const lit = this.ground === C.cream ? C.wine : C.butter;
    this.items.forEach((li, i) => {
      const [link] = li.children;
      if (!link.lit) this.reink(link, i === this.shown ? lit : link.cells.ink);
    });
  }
  /* somebody points at a line, or lets go of it */
  point(li, on) {
    const i = this.items.indexOf(li);
    if (i < 0) return false;
    this.held = on;
    this.t = 0;
    if (!on || !this.hung) return true;
    const { x, y, w, h } = this.hung[i].at;
    if (this.single) this.turn(i);
    else if (this.here && !this.wall.still)
      this.wall.cards.wave({ x: x + w / 2, y: y + h / 2, speed: 30, force: 0.8, reach: 16 });
    return true;
  }
  edges() {
    for (const f of this.frames) this.frame(f, C.wine);
  }
  stillFrames() {
    for (const { x, y, w, h } of this.frames) this.still({ x: x - 1, y: y - 1, w: w + 2, h: h + 2 });
  }
}
