/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page over the sky: how far it has been scrolled, and where its words lie.
const UNDER = 17; // pixels: so far below a title is the middle of its cloud

export class Page {
  constructor() {
    this.stops = [...document.querySelectorAll('[data-stop]')];
    this.names = this.stops.map((s) => s.dataset.stop);
    this.titles = [...document.querySelectorAll('.writing li')];
    this.measure();
    // whoever goes through the links with the keyboard gets to see where they are
    document.addEventListener('focusin', (e) => {
      const i = this.stops.indexOf(e.target.closest?.('[data-stop]'));
      if (i >= 0 && e.target.matches(':focus-visible') && Math.abs(this.u - i) > 0.4) this.go(i);
    });
  }

  measure() {
    const boxes = this.stops.map((s) => s.getBoundingClientRect());
    this.tops = boxes.map((b) => b.top + scrollY);
    this.highs = boxes.map((b) => b.height);
  }

  /** Which stop, and how much of it has gone by. */
  get u() {
    const i = Math.max(
      0,
      this.tops.findLastIndex((t) => scrollY >= t - 1),
    );
    return i + Math.min(0.999, Math.max(0, (scrollY - this.tops[i]) / this.highs[i]));
  }

  go(u) {
    const i = Math.min(this.stops.length - 1, Math.floor(u));
    scrollTo({ top: this.tops[i] + (u - i) * this.highs[i], behavior: 'instant' });
  }

  /** Under every title of the writing: [left, just below it, how wide], as parts of the window. */
  lines() {
    return this.titles.map((li) => {
      const b = li.getBoundingClientRect();
      return [b.left / innerWidth, (b.bottom + UNDER) / innerHeight, b.width / innerWidth];
    });
  }
}
