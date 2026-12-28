/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each printed rim borrows enough room to pass all of its lettering
// before the table moves to the next disc. The page owns the scroll.
import { calm, pin, root } from './page.js';
import { clamp, smooth } from './kit/shape.js';
import { bookmark, readingApp } from './reader.js';

export class Stops {
  constructor(signal) {
    this.acts = [...document.querySelectorAll('.act')];
    this.panels = this.acts.map((a) => a.querySelector('.edge'));
    this.names = this.acts.map((a) => a.dataset.stop);
    this.last = this.acts.length - 1;
    this.pinned = pin;
    this.lift = [];
    addEventListener(
      'focusin',
      (e) => {
        if (!this.on || this.pinned != null || !e.target.matches?.(':focus-visible')) return;
        const i = this.panels.indexOf(e.target.closest?.('.edge'));
        if (i < 0) return;
        this.go(i, true, e.target);
        // Do not wait for the next frame when a link already has focus.
        this.jump?.(this.where());
      },
      { signal },
    );
    for (const a of document.querySelectorAll('a[href^="#"]'))
      a.addEventListener('click', (e) => this.#follow(e, a), { signal });
  }
  // The sculptor starts with the disc the visitor is already reading.
  opening() {
    if (this.pinned != null) return this.pinned;
    const app = readingApp()?.closest('.act');
    if (app) return this.acts.indexOf(app);
    let i = this.last;
    while (i > 0 && this.acts[i].getBoundingClientRect().top > innerHeight / 3) i--;
    return i;
  }
  mount() {
    const restore = bookmark('.act');
    this.on = true;
    root.classList.add('lit');
    return () => restore((i, el, control) => this.go(i, true, control));
  }
  close() {
    this.on = false;
    this.jump = null;
    this.panels.forEach((p) => {
      p.style.removeProperty('transform');
      p.style.removeProperty('opacity');
      p.classList.remove('on', 'turning-paper');
      p.scrollTop = 0;
    });
  }
  measure() {
    // One shared measurement pass, with the rims unrolled.
    root.classList.add('measuring-rim');
    this.panels.forEach((p) => {
      p.classList.remove('turning-paper');
      p.scrollTop = 0;
    });
    const heights = this.panels.map((p) => p.offsetHeight + 6);
    this.panels.forEach((p, i) => p.style.setProperty('--tall', heights[i] + 'px'));
    root.classList.remove('measuring-rim');
    // A full-width rim may be pinned at both ends. Measure the loose
    // lettering first, before deciding which strips need to travel.
    const over = this.panels.map((p, i) => heights[i] + p.offsetTop > innerHeight);
    this.panels.forEach((p, i) => p.classList.toggle('turning-paper', over[i]));
    this.more = this.panels.map((p, i) => (over[i] ? Math.max(0, p.scrollHeight - p.clientHeight) : 0));
    this.panels.forEach((p, i) => {
      this.lift[i] = 0;
      this.acts[i].style.setProperty('--more', this.more[i] + 'px');
    });
    this.tops = this.acts.map((a) => a.getBoundingClientRect().top + scrollY);
  }
  where() {
    if (this.pinned != null) return this.pinned;
    const { tops, last } = this,
      y = scrollY;
    if (!this.on || !tops) return this.opening();
    let i = 0;
    while (i < last && y >= tops[i + 1] - 1) i++;
    this.panels.forEach((p, j) => {
      if (!this.more[j]) return;
      const lift = Math.round(Math.min(this.more[j], Math.max(0, y - tops[j])));
      if (this.lift[j] !== lift) {
        this.lift[j] = lift;
        p.scrollTop = lift;
      }
    });
    if (i >= last) return last;
    const from = tops[i] + this.more[i];
    const k = clamp((y - from) / Math.max(1, tops[i + 1] - from));
    return calm ? Math.round(i + k) : i + smooth(0.5, 0.93, k);
  }
  go(i, now = calm, control = null) {
    if (!this.on) return;
    let at = 0;
    if (control && this.more[i]) {
      const p = this.panels[i],
        b = control.getBoundingClientRect();
      at = Math.max(
        0,
        Math.min(this.more[i], b.top + b.height * 0.5 + p.scrollTop - p.offsetTop - p.clientHeight * 0.5),
      );
    }
    scrollTo({ top: this.tops[i] + at + (i ? 2 : 0), behavior: now ? 'instant' : 'smooth' });
  }
  turned(i) {
    if (this.pinned != null || !this.acts[i]) return;
    this.go(i, true, readingApp(false, this.acts[i]));
  }
  #follow(e, a) {
    if (!this.on) return;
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
