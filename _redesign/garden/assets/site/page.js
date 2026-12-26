/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page's own words: which stop you are at, and how the words are held to the ground they stand on.
import { V } from './kit/geo.js';

const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const P = V(),
  root = document.documentElement;

export class Page {
  constructor(w, view) {
    this.w = w;
    this.view = view;
    this.parts = $$('.part');
    this.plots = this.parts.map((p) => p.querySelector('.plot'));
    this.tops = [];
    w.stops = Math.max(1, this.parts.length);
    document.addEventListener('focusin', (e) => this.focus(e));
  }
  measure() {
    const y = scrollY;
    this.tops = this.parts.map((p) => p.getBoundingClientRect().top + y);
  }
  // which stop, in between ones too
  where() {
    const { tops, w } = this;
    if (!tops.length) return 0;
    const y = Math.max(0, scrollY);
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const h = (tops[i + 1] ?? tops[i] + innerHeight) - tops[i];
    return Math.min(w.stops - 1, i + (y - tops[i]) / h);
  }
  go(i) {
    scrollTo({ top: this.tops[Math.round(i)] ?? 0, behavior: 'instant' });
  }
  // the Tab key can lead to a stop that is not in view
  focus(e) {
    const i = this.parts.findIndex((p) => p.contains(e.target));
    if (i >= 0 && this.tops.length && Math.abs(this.where() - i) > 0.12 && e.target.matches(':focus-visible'))
      this.go(i);
  }

  /* one moment */
  step(held) {
    const { w, view, plots } = this,
      last = w.stops - 1;
    plots.forEach((p, i) => {
      const on = i === last && last > 0 ? view.sit > 0.5 : Math.abs(w.u - i) < 0.96 && view.sit < 0.6;
      if (p.on !== on) p.classList.toggle('on', (p.on = on));
    });
    if (last > 0) plots[last].style.opacity = Math.max(0, view.sit * 2.5 - 1.5).toFixed(3);
    for (const m of held) if (plots[m.stop].on) this.hold(m);
    if (!this.drawn) root.classList.add('drawn');
    this.drawn = true;
  }
  hold(m) {
    const { w, view } = this;
    P.copy(m.at).project(view.cam);
    const r = devicePixelRatio;
    let dx = (P.x * 0.5 + 0.5) * w.W - m.x,
      dy = (0.5 - P.y * 0.5) * w.H - m.y,
      k = view.scale(view.cam, m.at) / m.scale;
    if (Math.abs(k - 1) < 0.004) {
      // standing still: put the letters on whole pixels, so that they are sharp
      k = 1;
      dx = Math.round(dx * r) / r;
      dy = Math.round(dy * r) / r;
    }
    const turn = m.turn ? ` rotate(${m.turn}rad)` : '',
      css = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)${turn}${k === 1 ? '' : ` scale(${k.toFixed(4)})`}`;
    if (css !== m.was) m.e.style.transform = m.was = css;
  }
}
