/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One part of the page: a canvas behind its words, a line that divides it, and whatever happens there.
import './line.js';
import { Effects } from './fx.js';
import { wet } from './ink.js';
export class Stage {
  constructor(el, show) {
    this.el = el;
    this.show = show;
    this.cv = el.querySelector('canvas');
    this.x = this.cv.getContext('2d', { alpha: false });
    this.fx = new Effects();
    this.lines = [];
    this.t = 0;
    this.on = false;
    this.seen = false;
    this.under = null;
    const [B, W] = show.cats;
    this.B = B;
    this.W = W;
  }
  size(D) {
    const r = this.cv.getBoundingClientRect(),
      box = this.el.querySelector('.room')?.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    this.D = D;
    this.btn = null;
    this.mask = null;
    const stack = getComputedStyle(this.el).getPropertyValue('--stack');
    const tall = stack ? Number(stack) > 0 : r.width < 760 || innerWidth < innerHeight * 0.9;
    this.room = box
      ? { x: box.x - r.x, y: box.y - r.y, w: box.width, h: box.height }
      : { x: 0, y: 0, w: this.w, h: this.h };
    const same = this.lw === r.width && this.lh === r.height && this.tall === tall;
    this.tall = tall;
    this.lw = r.width;
    this.lh = r.height;
    const c = this.cv,
      a = Math.round(this.w * D),
      b = Math.round(this.h * D);
    if (c.width !== a || c.height !== b) {
      c.width = a;
      c.height = b;
    }
    if (!same) {
      this.lines = [];
      this.layout();
      if (this.on && this.script) this.enter(0);
    }
    if (this.paint) {
      const o = this.back ?? document.createElement('canvas');
      o.width = a;
      o.height = b;
      const x = o.getContext('2d');
      x.scale(D, D);
      const k = wet.amp;
      wet.amp = 0.3;
      wet.k = 0;
      this.paint(x);
      this.clearing(x);
      wet.amp = k;
      this.back = o;
    }
    this.dirty = true;
    this.el.classList.add('drawn');
  }
  // bare paper under the buttons, so that no line runs through a word
  clearing(x) {
    const r = this.cv.getBoundingClientRect();
    x.fillStyle = '#fff';
    for (const b of this.el.querySelectorAll('.acts button')) {
      const q = b.getBoundingClientRect();
      if (q.width) x.fillRect(q.x - r.x - 9, q.y - r.y - 9, q.width + 18, q.height + 18);
    }
  }
  // the same for whatever flies past while the page is alive: a button always keeps its own clean patch
  hush(x) {
    const B = (this.btn ||= ((r) =>
      [...this.el.querySelectorAll('.acts button')]
        .map((b) => b.getBoundingClientRect())
        .filter((q) => q.width)
        .map((q) => [q.x - r.x - 5, q.y - r.y - 5, q.width + 10, q.height + 10]))(
      this.cv.getBoundingClientRect(),
    ));
    if (!B.length) return;
    if (!this.mask) {
      this.mask = new Path2D();
      for (const q of B) this.mask.rect(...q);
    }
    const p = this.mask;
    x.save();
    x.clip(p);
    x.fillStyle = '#fff';
    x.fill(p);
    x.fillStyle = '#000';
    x.fill(this.black());
    x.restore();
  }
  drop() {
    this.el.classList.remove('drawn');
    this.cv.width = this.cv.height = 1;
    if (this.back) this.back.width = this.back.height = 1;
    this.w = this.lw = 0;
  } // give the memory back
  black() {
    return this.lines[0].path();
  }
  mid() {
    return this.w * (0.5 + 0.035 * this.show.lead());
  }
  // art in the page's two colours, turned over where it crosses the line
  two(f) {
    const x = this.x,
      b = this.black();
    x.save();
    x.beginPath();
    const w = new Path2D();
    w.rect(-50, -50, this.w + 100, this.h + 100);
    w.addPath(b);
    x.clip(w, 'evenodd');
    f(x, '#000', '#fff');
    x.restore();
    x.save();
    x.clip(b);
    f(x, '#fff', '#000');
    x.restore();
  }
  ink(x_, y) {
    return this.x.isPointInPath(this.black(), x_ * 1, y * 1) ? ['#fff', '#000'] : ['#000', '#fff'];
  }
  inBlack(px, py) {
    const x = this.x;
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    const r = x.isPointInPath(this.black(), px, py);
    x.restore();
    return r;
  }
  tick(dt) {
    this.t += dt;
    if (!!this.wish !== !!this.shown) {
      this.shown = !!this.wish;
      this.el.querySelector('.acts button')?.classList.toggle('waiting', this.shown);
    }
    if (this.script) {
      if (this.script.next(dt).done) this.script = null;
    }
    this.move?.(dt);
    if (this.on) for (const c of this.show.cats) c.tick(dt);
    this.fx.tick(dt);
    wet.k = Math.floor(this.t * 6) & 3;
    this.dirty = true;
    if (this.wish && !this.rush) {
      this.rush = true;
      this.tick(dt);
      this.rush = false;
    } // somebody is waiting: they hurry
  }
  draw() {
    const x = this.x,
      D = this.D;
    if (!this.w) return;
    this.dirty = false;
    x.setTransform(D, 0, 0, D, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#fff';
    x.fillRect(0, 0, this.w, this.h);
    if (this.back) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.drawImage(this.back, 0, 0);
      x.setTransform(D, 0, 0, D, 0, 0);
    }
    this.art?.(x);
    x.globalCompositeOperation = 'difference';
    x.fillStyle = '#fff';
    x.fill(this.black());
    x.globalCompositeOperation = 'source-over';
    this.behind?.(x);
    if (this.fx.a.length) this.two((q, K, L) => this.fx.draw(q, K, L, false));
    if (this.on) this.actors(x);
    this.ahead?.(x);
    if (this.fx.a.length) this.two((q, K, L) => this.fx.draw(q, K, L, true));
    this.hush(x);
    this.over?.(x);
  }
  actors(x) {
    for (const c of this.order || this.show.cats) if (c.vis) c.draw(x);
  }
}
