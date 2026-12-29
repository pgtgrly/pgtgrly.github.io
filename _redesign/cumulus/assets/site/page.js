/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page over the sky: how far it has been scrolled, and where its words lie.
import { readingApp } from './reader.js';
const UNDER = 17; // pixels: so far below a title is the middle of its cloud

export class Page {
  constructor() {
    this.stops = [...document.querySelectorAll('[data-stop]')];
    this.names = this.stops.map((s) => s.dataset.stop);
    this.titles = [...document.querySelectorAll('.writing li')];
    this.views = this.stops.map((s) => s.querySelector('.view'));
    this.measure();
    const observer = new ResizeObserver(() => this.measure());
    for (const view of this.views) observer.observe(view);
    addEventListener(
      'scroll',
      () => {
        if (innerWidth === this.width) this.last = this.u;
      },
      { passive: true },
    );

    // The next link may be on the part of a long inscription that
    // has scrolled away. Include the app arrows on keyboard entry.
    document.addEventListener('focusin', (e) => {
      const i = this.stops.indexOf(e.target.closest?.('[data-stop]'));
      if (i >= 0 && e.target.matches(':focus-visible')) this.reach(i, e.target);
    });
  }

  measure() {
    const turning = this.width !== undefined && this.width !== innerWidth;
    const at = turning ? (this.last ?? this.u) : 0;
    const i = Math.floor(at);
    const used = this.spill?.[i] ? Math.min(1, Math.max(0, (scrollY - this.tops[i]) / this.spill[i])) : 0;
    this.width = innerWidth;
    // Before the camera sets off there must be room to read to the
    // bottom. This also covers a last stop taller than the screen.
    const spill = this.views.map((view) => Math.max(0, view.offsetHeight - innerHeight));
    spill.forEach((v, k) => {
      if (v !== this.spill?.[k]) this.stops[k].style.setProperty('--spill', v + 'px');
    });
    this.spill = spill;
    const boxes = this.stops.map((s) => s.getBoundingClientRect());
    this.tops = boxes.map((b) => b.top + scrollY);
    this.highs = boxes.map((b, k) => b.height - spill[k]);
    if (turning) {
      const control = readingApp(false, this.stops[i]);
      if (control) this.reach(i, control);
      else this.go(at, used);
    }
    this.last = this.u;
  }

  reach(i, control) {
    const group = control.closest('.apps');
    const all = group?.getBoundingClientRect();
    const r = all?.height && all.height < innerHeight - 30 ? all : control.getBoundingClientRect();
    if (Math.abs(this.u - i) < 0.24 && r.top >= 10 && r.bottom <= innerHeight - 10) return;
    const middle = r.top + r.height / 2 - this.views[i].getBoundingClientRect().top;
    const shift = Math.min(this.spill[i], Math.max(0, middle - innerHeight / 2));
    scrollTo({ top: this.tops[i] + shift, behavior: 'instant' });
  }

  /** Which stop, and how much of it has gone by. */
  get u() {
    const i = Math.max(
      0,
      this.tops.findLastIndex((t) => scrollY >= t - 1),
    );
    return i + Math.min(0.999, Math.max(0, (scrollY - this.tops[i] - this.spill[i]) / this.highs[i]));
  }

  go(u, used = 0) {
    const i = Math.max(0, Math.min(this.stops.length - 1, Math.floor(u)));
    const before = this.spill[i] * (u > i ? 1 : used);
    scrollTo({ top: this.tops[i] + before + (u - i) * this.highs[i], behavior: 'instant' });
  }

  /** Under every title of the writing: [left, just below it, how wide], as parts of the window. */
  lines() {
    return this.titles.map((li) => {
      const b = li.getBoundingClientRect();
      return [b.left / innerWidth, (b.bottom + UNDER) / innerHeight, b.width / innerWidth];
    });
  }
}
