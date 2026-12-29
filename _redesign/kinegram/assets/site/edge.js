/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words go round the table's edge: every word knows its place on it and is laid there, in perspective.
import * as T from './kit/three.min.js';
import { clamp, smooth } from './kit/shape.js';
import { RT } from './turntable.js';

const TINY = 0.002, // a step along the edge, to feel which way it runs
  GONE = 0.62; // this far round, and the words of a stop are out of sight
const p = new T.Vector3();
const wall = (f, y) => p.set(RT * Math.sin(f), y, RT * Math.cos(f));

/* every word in an element of its own; links and buttons stay whole */
function split(el) {
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 3) {
      if (!n.data.trim()) continue;
      const all = document.createDocumentFragment();
      for (const w of n.data.split(/(\s+)/)) {
        if (!w) continue;
        if (/^\s+$/.test(w)) {
          all.append(' ');
          continue;
        }
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = w;
        all.append(s);
      }
      n.replaceWith(all);
    } else if (n.matches?.('svg,h1,.apps-nav,.print')) continue;
    else if (n.matches?.('a, button')) n.classList.add('w');
    else if (n.nodeType === 1) split(n);
  }
}

export class Edge {
  // panels: the words of each stop. turn: how far round the table one stop is from the next
  constructor(panels, views, turn) {
    Object.assign(this, { panels, views, turn, slides: new Map() });
  }
  mount() {
    this.on = true;
    const { panels } = this;
    panels.forEach(split);
    this.words = panels.map((el) =>
      [...el.querySelectorAll('.w')].map((w) => ({ el: w, card: w.closest('.app') })),
    );
    this.state = panels.map(() => '');
  }
  close() {
    this.on = false;
    this.flatten();
  }
  flatten() {
    for (const list of this.words ?? []) for (const { el } of list) el.style.removeProperty('transform');
  }
  /* find out where every word would be on a flat page, and where that is on the edge */
  lay(top) {
    this.top = top;
    this.compact = matchMedia('(max-height: 620px) and (orientation: landscape)').matches;
    const { views } = this,
      at = (f, y) => views.px(wall(f, y), top);
    this.panels.forEach((el, i) => {
      this.state[i] = '';
      this.words[i].flat =
        el.matches('.turning-paper') ||
        !!el.closest('#writing,#end,#talks') ||
        (this.compact && el.closest('#apps'));
      if (this.words[i].flat) return;
      const original = el.style.transform;
      el.style.transform = 'none';
      views.stand(views.shots[i]);
      const start = at(0, 0).y;
      const boxes = this.words[i].map((w) => w.el.getBoundingClientRect());
      this.words[i].forEach((w, n) => {
        const r = boxes[n],
          x = r.left + r.width / 2,
          h = r.top + r.height / 2;
        let y = (start - h) / 60; // a guess, made better a few times
        for (let t = 0; t < 7; t++) {
          const a = at(0, y).y;
          y += (a - h) / ((at(0, y - 0.01).y - a) / 0.01);
        }
        const a = at(0, y);
        w.kx = (at(TINY, y).x - a.x) / TINY;
        w.ky = (at(0, y - 0.02).y - a.y) / 0.02;
        Object.assign(w, { f: (x - views.w / 2) / w.kx, y, x, h });
      });
      el.style.transform = original;
      this.state[i] = '';
    });
  }
  /* let one app's words go round the edge by themselves: how far, and how much of them is there */
  slide(card, by, there) {
    if (by) this.slides.set(card, by);
    else this.slides.delete(card);
    if (there === 1) card.style.removeProperty('--edge-ink');
    else card.style.setProperty('--edge-ink', there);
  }
  draw(u) {
    if (!this.on) return;
    this.at = u;
    this.panels.forEach((el, i) => {
      const off = Math.abs(i - u);
      this.#switch(el, i, off < GONE);
      if (off >= GONE) return;
      el.style.opacity = 1 - smooth(0.3, 0.6, off);
      // Lists need flat, stable lines, even at the narrow end of the rim.
      if (this.words[i].flat) return;
      for (const w of this.words[i]) this.#put(w, (i - u) * this.turn);
    });
  }
  #switch(el, i, on) {
    const now = on ? 'on' : 'off';
    if (this.state[i] === now) return;
    this.state[i] = now;
    el.style.transform = on ? 'none' : '';
    el.classList.toggle('on', on);
  }
  #put(w, round) {
    const f = w.f + round + (this.slides.get(w.card) ?? 0),
      at = (a, y) => this.views.px(wall(a, y), this.top),
      a = at(f, w.y),
      e = at(f + TINY * 2, w.y),
      g = at(f, w.y - 0.02),
      n = (v) => v.toFixed(4),
      wide = TINY * 2 * w.kx,
      tall = 0.02 * w.ky;
    w.el.style.transform = `matrix(${n((e.x - a.x) / wide)},${n((e.y - a.y) / wide)},${n((g.x - a.x) / tall)},${n((g.y - a.y) / tall)},${(a.x - w.x).toFixed(2)},${(a.y - w.h).toFixed(2)})`;
  }
}

/* How the words of one app give way to the next: round the table's edge, the way the disc goes. For apps.words */
export function round(edge, { far = 0.34, long = 340, calm }) {
  let finish = null;
  return (from, to, d) => {
    finish?.(true);
    if (calm || !edge.on) return;
    const t0 = performance.now();
    edge.slide(to, d * far, 0);
    return new Promise((done) => {
      // Leave a level rim on interruption, even if the next frame never arrives.
      finish = (interrupted = false) => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        edge.slide(from, 0, 1);
        edge.slide(to, 0, 1);
        if (!interrupted) edge.draw(edge.at);
        finish = null;
        done();
      };
      const turn = () => {
        const t = clamp((performance.now() - t0) / long);
        if (t === 1) return finish();
        const gone = smooth(0, 0.55, t),
          come = 1 - (1 - smooth(0.3, 1, t)) ** 2;
        edge.slide(from, -d * far * gone, 1 - gone);
        edge.slide(to, d * far * (1 - come), smooth(0.35, 0.8, t));
        edge.draw(edge.at);
        frame = requestAnimationFrame(turn);
      };
      let frame = requestAnimationFrame(turn);
      const timer = setTimeout(finish, 440);
    });
  };
}
