/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stops down the page: how far along the reader is, and how the links and the Tab key get to a stop.
import { calm, pin } from './page.js';
import { clamp, smooth } from './kit/shape.js';

const HOLD = [0.5, 0.93]; // each stop is held for the first part of its scroll, then the table turns

export class Stops {
  constructor() {
    this.acts = [...document.querySelectorAll('.act')];
    this.panels = [...document.querySelectorAll('.edge')];
    this.names = this.acts.map((a) => a.dataset.stop);
    this.last = this.acts.length - 1;
    this.pinned = pin;
    addEventListener('focusin', (e) => {
      // Follow Tab to a new part of the page. Keep a tapped selector under the thumb.
      if (!e.target.matches?.(':focus-visible')) return;
      const i = this.panels.indexOf(e.target.closest?.('.edge'));
      if (i >= 0 && Math.abs(this.where() - i) > 0.3 && this.pinned == null) this.go(i);
    });
    for (const a of document.querySelectorAll('a[href^="#"]'))
      a.addEventListener('click', (e) => this.#follow(e, a));
  }
  measure() {
    this.tops = this.acts.map((a) => a.getBoundingClientRect().top + scrollY);
  }
  // 0 at the first stop, 1 at the second, and anything between
  where() {
    if (this.pinned != null) return this.pinned;
    const { tops, last } = this,
      y = scrollY;
    let i = 0;
    while (i < last && y >= tops[i + 1] - 1) i++;
    if (i >= last) return last;
    const k = clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    return calm ? Math.round(i + k) : i + smooth(...HOLD, k);
  }
  go(i, now = calm) {
    scrollTo({ top: this.tops[i] + (i ? 2 : 0), behavior: now ? 'instant' : 'smooth' });
  }
  #follow(e, a) {
    const id = a.getAttribute('href').slice(1),
      i = this.acts.findIndex((x) => x.id === id);
    if (i < 0) return;
    e.preventDefault();
    this.go(i);
    if (!i) return;
    this.acts[i].tabIndex = -1;
    this.acts[i].focus({ preventScroll: true });
  }
}
