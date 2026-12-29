/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page in front of the dark: how far it has been scrolled, and what its words tell the picture.

import { afterTurn } from './reader.js';

// The buttons stay where a thumb can reach them. A link may sit
// beside the buttons, never directly behind the strip of black.
export function bounds(control) {
  const tools = document.querySelector('.tools').getBoundingClientRect();
  const r = control.getBoundingClientRect();
  return { top: 9, bottom: tools.width && r.right + 18 > tools.left ? tools.top - 21 : innerHeight - 9 };
}

export class Page {
  constructor() {
    this.stops = [...document.querySelectorAll('[data-stop]')];
    this.names = this.stops.map((s) => s.dataset.stop);
    this.titles = [...document.querySelectorAll('.writing li')];
    this.views = this.stops.map((s) => s.querySelector('.view'));
    this.measure();
    // whoever goes through the links with the keyboard gets to see where they are
    document.addEventListener('focusin', (e) => {
      const i = this.stops.indexOf(e.target.closest?.('[data-stop]'));
      if (i < 0 || !e.target.matches(':focus-visible')) return;
      if (Math.abs(this.u - i) > 0.4) this.go(i);
      const r = e.target.getBoundingClientRect();
      const { top, bottom } = bounds(e.target);
      if (r.top < top || r.bottom > bottom) e.target.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }

  measure(turning = false) {
    // The padding above and below a caption belongs to it too. A sticky
    // panel taller than the screen could leave its last control covered.
    const long = this.views.map((v) => v.offsetHeight > innerHeight + 1);
    this.stops.forEach((s, i) => s.classList.toggle('long', long[i]));
    const boxes = this.stops.map((s) => s.getBoundingClientRect());
    this.tops = boxes.map((b) => b.top + scrollY);
    this.highs = boxes.map((b) => b.height);
    this.extra = this.views.map((v) => Math.max(0, v.offsetHeight - innerHeight));
    this.width = innerWidth;
    if (turning && this.reading) {
      const { i, fraction } = this.reading;
      const first = this.tops[i];
      const last = first + Math.max(this.extra[i], this.highs[i] - innerHeight);
      const y = first + fraction * this.highs[i] - innerHeight / 2;
      const top = afterTurn(y, this.stops[i], { top: first, end: last }, bounds);
      scrollTo({ top, behavior: 'instant' });
    }
    this.remember(true);
  }

  remember(force = false) {
    if (innerWidth !== this.width) return;
    const middle = scrollY + innerHeight / 2;
    if (!force && this.reading?.middle === middle) return;
    const i = Math.max(
      0,
      this.tops.findLastIndex((t) => middle >= t),
    );
    this.reading = { middle, i, fraction: (middle - this.tops[i]) / this.highs[i] };
  }

  /** The flight waits while the last lines of a long view come into reach. */
  get u() {
    const i = Math.max(
      0,
      this.tops.findLastIndex((t) => scrollY >= t - 1),
    );
    const through = scrollY - this.tops[i] - this.extra[i];
    return i + Math.min(0.999, Math.max(0, through / Math.max(1, this.highs[i] - this.extra[i])));
  }

  go(u) {
    const i = Math.max(0, Math.min(this.stops.length - 1, Math.floor(u)));
    const further = u > i ? this.extra[i] + (u - i) * (this.highs[i] - this.extra[i]) : 0;
    scrollTo({ top: this.tops[i] + further, behavior: 'instant' });
  }

  /** What the places need to know. It is all on the page already. */
  facts() {
    const text = (e) => e?.textContent.trim() ?? '';
    return {
      towns: [...document.querySelectorAll('[data-town]')].map((e) => e.dataset.town),
      posts: this.titles.map((li) => ({
        title: text(li.querySelector('a b')),
        date: text(li.querySelector('span')),
      })),
      titles: Object.fromEntries(this.stops.map((s) => [s.dataset.stop, text(s.querySelector('h2'))])),
    };
  }
}
