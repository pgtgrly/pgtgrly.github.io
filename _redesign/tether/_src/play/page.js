/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page over the film: how far it has been scrolled, which words lie where, and the names that belong to things in the picture.
const FAR = 0.62; // stops away from a name's own: from there it cannot be seen
const PULL = 4.5; // how fast the page comes along while somebody plays
const ROOM = [40, 14]; // pixels: the middles of the clouds lie this far inside the words, sideways and up
const FOOT = 0.08; // of the window's height: how far down a bank of cloud goes on under the words
const OFF = 3; // pixels: further than this from where it was put, and somebody has scrolled

export class Page {
  constructor() {
    this.stops = [...document.querySelectorAll('[data-stop]')];
    this.words = this.stops.map((s) => [...s.querySelectorAll('.words')]);
    this.pins = [...document.querySelectorAll('[data-pin]')].map((el) => ({
      el,
      name: el.dataset.pin,
      stop: this.stops.indexOf(el.closest('[data-stop]')),
    }));
    this.fuse = document.querySelector('.fuse');
    this.said = this.fuse?.textContent; // while the bomb is still there
    this.put = null; // where the page was put last, while it follows a game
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

  /** How far down the window the words of a stop begin when it is there: 0 at the top, 1 at the bottom. */
  above(i) {
    const w = this.words[i]?.[0];
    return w ? (w.getBoundingClientRect().top - this.stops[i].getBoundingClientRect().top) / innerHeight : 1;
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

  /** Come along to a stop. False when somebody has scrolled in the meantime. */
  follow(i, dt) {
    if (this.put !== null && Math.abs(scrollY - this.put) > OFF) {
      this.put = null;
      return false;
    }
    const far = this.tops[i] - scrollY;
    if (Math.abs(far) > 1)
      scrollTo({
        top: scrollY + far * (1 - Math.exp(-dt * PULL)) + Math.sign(far) * 0.5,
        behavior: 'instant',
      });
    this.put = scrollY;
    return true;
  }

  /** Where there are words in the window: [left, top, right, bottom]. */
  banks(scale) {
    const out = [];
    const narrow = innerWidth <= 700;
    const u = this.u;
    this.words.forEach((list, i) => {
      if (Math.abs(i - u) > 1) return;
      for (const w of list) {
        const b = w.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight || !b.width) continue;
        const [x, y] = ROOM;
        const box = narrow
          ? [0, b.top + y, innerWidth, Math.max(b.bottom + y * 4, b.top + y * 2)]
          : [b.left + x, b.top + y, b.right - x, b.bottom + innerHeight * FOOT];
        out.push(box.map((v) => v * scale));
      }
    });
    return out;
  }

  /**
   * Put the names where their things are. places: { name: { at: [x, y], on, swing } } in the world.
   */
  name(cam, u, places) {
    const one = innerWidth / cam.wide;
    const spot = ([x, y]) => [innerWidth / 2 + (x - cam.x) * one, innerHeight / 2 - (y - cam.y) * one];
    for (const p of this.pins) {
      const place = places[p.name];
      const seen = place ? Math.max(0, Math.min(1, (FAR - Math.abs(u - p.stop)) * 5)) : 0;
      if (!seen && !p.seen) continue;
      p.seen = seen;
      const { style, classList } = p.el;
      style.setProperty('--seen', seen.toFixed(2));
      p.el.style.pointerEvents = seen ? '' : 'none';
      if (!place) continue;
      const [x, y] = spot(place.at);
      style.setProperty('--x', `${x.toFixed(1)}px`);
      style.setProperty('--y', `${y.toFixed(1)}px`);
      style.setProperty('--u', `${one.toFixed(1)}px`);
      style.setProperty('--swing', `${(place.swing ?? 0).toFixed(1)}deg`);
      classList.toggle('on', !!place.on);
    }
    if (!this.fuse || !places.bomb) return;
    const says = places.bomb.on ? this.fuse.dataset.again : this.said;
    if (this.fuse.textContent !== says) this.fuse.textContent = says;
    const [x, y] = spot(places.bomb.at);
    this.fuse.style.setProperty('--x', `${Math.max(90, Math.min(innerWidth - 90, x)).toFixed(1)}px`);
    this.fuse.style.setProperty('--y', `${y.toFixed(1)}px`);
  }
}
