/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Channels. Every one has its own stretch of the page, so the wheel, a finger, the keys and the remote all change them the same way.
import { clamp } from './kit/shape.js';
import { screen } from './place.js';

const all = (s, e = document) => [...e.querySelectorAll(s)];

export class Dial {
  constructor(w) {
    this.w = w;
    this.pages = all('.air');
    this.links = all('.remote a');
    this.keys = all('.remote > *');
    this.clocks = all('.now');
    this.at = -1;
    this.second = -1;
    // how much of the page each one gets: more where there is something to read, most where there is a show
    this.long = w.tonight.map((t) => (t.kind === 'puppets' ? 1.9 : t.near ? 1.4 : 1));
    this.starts = this.long.map((_, i) => this.long.slice(0, i).reduce((a, b) => a + b, 0));
  }
  get step() {
    return Math.max(1, this.w.H * (this.w.phone ? 0.82 : 0.9));
  }
  go(n, softly) {
    const to = Math.round(clamp(n, 0, this.pages.length - 1)),
      on = this.starts[to] + (this.long[to] - 1) / 2;
    scrollTo({
      top: n >= this.pages.length ? 1e6 : on * this.step + (to ? 2 : 0), // past the last one is the end of the page
      behavior: softly && !this.w.reduced ? 'smooth' : 'instant',
    });
  }
  // which channel the page has been scrolled to
  read() {
    const { w } = this;
    if (w.band) return;
    const last = this.starts.at(-1),
      y = scrollY / this.step,
      end = (document.documentElement.scrollHeight - w.H) / this.step,
      n = Math.max(
        0,
        this.starts.findLastIndex((s) => y + 0.5 >= s),
      );
    if (n !== this.at) this.tune(n);
    w.on = y <= last + (end - last) * 0.62; // the very end of the page switches the set off
  }
  tune(n) {
    const { w } = this,
      first = this.at < 0;
    this.at = n;
    this.turned = performance.now();
    w.now = w.tonight[n];
    w.evening.tuned(first || w.calm || w.pinned);
    w.show?.tuned();
    w.sound.mood(n);
    if (!first) {
      w.sound.play('channel');
      w.dog?.hear();
    }
    this.pages.forEach((p, i) => p.classList.toggle('on', i === n));
    this.links.forEach((a, i) =>
      i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
    );
    w.tube.get(w.now.kind);
    this.lay();
  }
  // words lie on the glass and names on the keys, for the seat this channel is watched from
  lay() {
    const { w } = this,
      place = w.now?.near ? (w.places[1] ?? w.places[0]) : w.places[0],
      { style, dataset } = document.documentElement;
    screen(place).forEach((v, i) => style.setProperty(`--s${'xywh'[i]}`, `${v.toFixed(1)}px`));
    dataset.on = w.now?.kind ?? '';
    this.keys.forEach((key, i) => {
      const [x, y, wide, high] = place.at[i] ?? [];
      if (wide)
        Object.assign(key.style, { left: `${x}px`, top: `${y}px`, width: `${wide}px`, height: `${high}px` });
    });
  }
  // words can only be read when the picture stands still; when it does not, they go with it
  words() {
    const { w } = this,
      page = this.pages[this.at];
    if (!page) return;
    document.documentElement.classList.toggle('walking', !w.calm && w.evening.moving);
    if (w.phone && w.now.kind === 'puppets') {
      page.classList.remove('dim'); // there the words are on paper, and paper lies still
      page.style.transform = '';
      return;
    }
    // on a slow machine the picture can take many seconds to settle: nobody waits that long for the words
    const patient = w.pinned || performance.now() - this.turned < 1400;
    const hide =
      !w.calm &&
      (!!w.show?.rolling ||
        (patient && (w.switched < 0.45 || w.evening.moving || (w.on && w.power < 0.8))));
    page.classList.toggle('dim', hide);
    const j = w.calm ? 0 : w.bad,
      s = w.shake * w.shake * 4,
      { t } = w;
    page.style.transform =
      j > 0.06 || s > 0.02
        ? `translate(${(Math.sin(t * 9) * 5 * j + Math.sin(t * 71) * s).toFixed(1)}px,${(Math.cos(t * 57) * s).toFixed(1)}px) skewX(${(Math.sin(t * 7) * 1.6 * j).toFixed(2)}deg)`
        : '';
  }
  time() {
    const d = new Date();
    if (d.getSeconds() === this.second) return;
    this.second = d.getSeconds();
    const text = [d.getHours(), d.getMinutes(), this.second].map((n) => String(n).padStart(2, '0')).join(':');
    for (const c of this.clocks) c.textContent = text;
  }
}
