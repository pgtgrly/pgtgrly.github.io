/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap plays a single note. The roll and the pedals never move the page.

import { $, $$, canvas, paper, roll, still } from './page.js';
import { D, YK, ZB } from './place.js';
import { midi } from './keys.js';

const BLACK = 3.9; // how far down the black keys reach
const black = (x) => {
  const b = Math.floor(x + 0.5),
    k = ((b % 7) + 7) % 7;
  return k !== 0 && k !== 3 && Math.abs(x - b) < 0.3 ? midi(b) - 1 : null;
};

export class Hands {
  constructor(w) {
    this.w = w;
    this.#keys();
    this.#pointer();

    this.#pair();
    this.#buttons();
    this.#reading();
  }
  // the note under a spot of the window
  note(sx, sy) {
    const { way, p, pan } = this.w;
    if (way.view.z > 1.02) {
      if (way.there !== 2) return null;
      const a = way.keysAt,
        wide = p.W / a.n,
        x = (sx - p.W / 2) / wide,
        z = (sy - a.y) / wide;
      if (z < 0 || z > 6.3) return null;
      return (z < BLACK ? black(x) : null) ?? midi(Math.floor(x));
    }
    const y = (p.eye - sy - pan) / p.U,
      x = (sx - p.W / 2) / p.U,
      at = (high) => [(x * high) / y, D * (1 - high / y) - ZB],
      [wx, wz] = at(YK),
      [bx, bz] = at(YK + 0.5); // the black ones stand higher
    if (wz < -0.6 || wz > 6.6) return null;
    return (bz < BLACK ? black(bx) : null) ?? midi(Math.floor(wx));
  }
  #keys() {
    const { w } = this;
    $('.keys').addEventListener(
      'click',
      (e) => {
        const n = e.detail ? this.note(e.clientX, e.clientY) : 60;
        if (n === null) return;
        w.tape.down(n, 0.65);
        w.tape.up(n);
        if (w.calm) w.redraw();
      },
      { signal: w.signal },
    );
  }
  #pointer() {
    const { w } = this,
      { way, room } = w;
    canvas.addEventListener(
      'click',
      (e) => {
        if (way.view.z > 1.02) return;
        if (room.pedal(e.clientY)) {
          room.tread();
          if (w.calm) w.redraw();
          return;
        }
        const i = room.flame(e.clientX, e.clientY);
        if (i < 0) return;
        room.touch(i);
        if (w.calm) w.redraw();
      },
      { signal: w.signal },
    );
  }
  #pair() {
    const { w } = this,
      { duo } = w;
    for (const [name, answer] of [
      ['robot', () => duo.hello()],
      ['dog', () => duo.call()],
    ]) {
      const b = $(`[data-who="${name}"]`);
      if (!b) continue;
      b.addEventListener(
        'click',
        () => {
          answer();
          if (w.calm) w.redraw();
        },
        { signal: w.signal },
      );
    }
  }
  #buttons() {
    const { w } = this,
      does = { fuse: () => w.bang.light(), call: () => w.duo.call() };
    for (const b of $$('[data-do]')) b.addEventListener('click', does[b.dataset.do], { signal: w.signal });
    addEventListener('scroll', () => w.tape.leave(), { passive: true, signal: w.signal });
  }
  // the words lie in a window over moving paper, so the browser is told where they are when it looks for one
  #reading() {
    const { w } = this,
      go = (top) => {
        scrollTo({ top, behavior: 'instant' });
        w.jump();
      };
    addEventListener(
      'focusin',
      (e) => {
        const el = e.target,
          { way } = w,
          shot = el.closest('.shot');
        // A tap already reached the label. Recentering it under a finger
        // would wind the selector out of view before the next tap.
        if (!el.matches(':focus-visible')) return;
        w.tape.leave();
        roll.scrollTop = 0;
        if (shot) {
          if (!shot.classList.contains('here')) go(way.stops[shot.dataset.shot === 'in' ? 3 : 4]);
        } else if (paper.contains(el)) {
          if (scrollY > way.s[0]) go(way.s[0] - 10);
          const b = el.getBoundingClientRect(),
            top = roll.offsetTop,
            high = roll.clientHeight;
          if (b.top < top + 10 || b.bottom > top + high - 20) go(scrollY + b.top - top - high * 0.35);
        } else if (el.closest('.slip')) go(1e6);
      },
      { signal: w.signal },
    );
    roll.addEventListener(
      'scroll',
      () => {
        const s = roll.scrollTop;
        if (!s) return;
        roll.scrollTop = 0;
        go(scrollY + s);
      },
      { signal: w.signal },
    );
    for (const a of $$('a[href^="#"]'))
      a.addEventListener(
        'click',
        (e) => {
          const to = document.getElementById(a.hash.slice(1));
          if (!to) return;
          e.preventDefault();
          if (a.hash === '#top') return scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
          go(w.way.stops[1]);
          to.focus({ preventScroll: true });
        },
        { signal: w.signal },
      );
  }
}
