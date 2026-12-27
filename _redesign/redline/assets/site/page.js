/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page in front of the dark: how far it has been scrolled, and what its words tell the picture.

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
    // words that would cover the picture do not wait in front of it, they scroll by
    const most = innerHeight * (innerWidth / innerHeight < 0.81 ? 0.6 : 0.8);
    for (const s of this.stops)
      s.classList.toggle('long', (s.querySelector('.words')?.offsetHeight ?? 0) > most);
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
