/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page beside the picture: which stop the visitor is at, how high the words stand, where the picture has to keep quiet,
// and which one of the scene's own notes is shown at the foot.
import { clamp, smooth } from './kit/shape.js';

// Keep the reading stages steady, especially the links on the moving ice.
// The last two views are short and start turning almost at once.
const HOLD = [0.32, 0.46, 0.45, 0.78, 0.24, 0.18];
const root = document.documentElement;
const all = (what) => [...document.querySelectorAll(what)];
const one = (what) => document.querySelector(what);
const fmt = (v, digits) =>
  v.toLocaleString('en', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const shown = (el, much) => {
  if (!el) return;
  el.style.opacity = much.toFixed(3);
  el.classList.toggle('gone', much < 0.4);
};

export class Page {
  acts = all('.act');
  slabs = all('.slabs li');
  #copies = all('.copy');
  #studio = one('.studio .copy');
  #talks = one('.talks .copy');
  #inside = one('.inside .copy');
  #first = one('header .copy');
  #clear = true; // whether the words have come to rest, so that a note under them has room
  #notes = all('.sill [data-at]');
  #rate = one('.sill [data-rate]');
  #tops = [];
  constructor(canvas, still) {
    this.canvas = canvas;
    this.still = still;
  }
  /* how tall each block of words is, so that it can rest near the foot of the screen */
  rest() {
    for (const el of this.#copies) el.style.setProperty('--h', `${el.offsetHeight}px`);
  }
  measure() {
    this.#tops = this.acts.map((el) => el.getBoundingClientRect().top + scrollY);
  }
  top(i) {
    return this.#tops[i] + (i ? 2 : 0);
  }
  /* where a block of words begins on the screen, in halves of its height up from the middle */
  #above(el, usual, foot) {
    const h = this.canvas.clientHeight;
    return 1 - (2 * (h - (el?.offsetHeight || usual) - foot)) / h;
  }
  /* what the note and the sound button take at the foot, as in site.css */
  get #foot() {
    return innerWidth < 737 ? 96 : 76;
  }
  get studioTop() {
    return this.#above(this.#studio, 380, this.#foot);
  }
  get talksTop() {
    return this.#above(this.#talks, 160, this.#foot);
  }
  /* 0 is the first stop, 1 the studio, and so on, with everything between */
  get place() {
    const { acts } = this;
    const tops = this.#tops;
    const y = scrollY;
    let i = 0;
    while (i < acts.length - 1 && y >= tops[i + 1]) i++;
    if (i === acts.length - 1) return i;
    const next = tops[i + 1];
    const k = clamp((y - tops[i]) / (next - tops[i]));
    return i + (this.still ? (k > 0.6 ? 1 : 0) : smooth(HOLD[i], 1, k));
  }
  goTo(v) {
    const i = Math.min(this.acts.length - 1, Math.floor(v));
    scrollTo({ top: this.#tops[i] + (v - i) * this.acts[i].offsetHeight * 0.3, behavior: 'instant' });
  }
  /* two places on the screen where words stand: their middle and half their size */
  quiet(u) {
    const out = new Float32Array(8);
    const s = 2 / innerHeight;
    const put = (at, el, room) => {
      const b = el?.getBoundingClientRect();
      if (!b?.width || b.bottom < 0 || b.top > innerHeight) return;
      const middle = [b.left + b.width / 2 - innerWidth / 2, innerHeight / 2 - b.top - b.height / 2];
      out.set([middle[0] * s, middle[1] * s, (b.width / 2) * s, room ?? (b.height / 2) * s], at);
    };
    const words = this.acts[Math.round(clamp(u, 0, this.acts.length - 1))]?.querySelector('.copy:not(.free)');
    put(0, words);
    this.#clear = !words || words.getBoundingClientRect().bottom < innerHeight - this.#foot + 4;
    put(
      4,
      this.#notes.find((el) => el.classList.contains('here')),
      0.03,
    );
    return out;
  }
  /* rate: how long a second here is for somebody far away. note: what goes on at the studio, 'clock', 'ring' or 'mark' */
  tell(u, rate, note, landed) {
    root.classList.toggle('out', u > 5.3);
    if (this.#inside) this.#inside.style.opacity = (1 - smooth(5.05, 5.18, u)).toFixed(3);
    shown(this.#first, 1 - smooth(0.62, 0.8, u));
    if (landed) {
      shown(this.#studio, 1 - smooth(1.2, 1.34, u));
      shown(this.#talks, 1 - smooth(2.16, 2.3, u));
    }
    const want = !this.#clear
      ? ''
      : u < 0.35
        ? 'first'
        : u > 0.8 && u < 1.25
          ? note
          : (u > 1.8 && u < 2.15) || (u > 2.9 && u < 3.06)
            ? 'rate'
            : '';
    for (const el of this.#notes) el.classList.toggle('here', el.dataset.at === want);
    if (want === 'rate' && this.#rate) {
      const said = fmt(rate, 2);
      if (this.#rate.textContent !== said) this.#rate.textContent = said;
    }
  }
}
