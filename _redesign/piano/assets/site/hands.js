/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything a visitor's hands can do: the keys, the letters on their own keyboard, the flames, the pedals, the robot and the dog, the buttons.
import { clamp } from './kit/shape.js';
import { $, $$, canvas, paper, roll, still } from './page.js';
import { D, YK, ZB } from './place.js';
import { midi } from './keys.js';

const LETTERS = 'awsedftgyhujkolp'; // the middle row is white keys, the row above it black ones
const BLACK = 3.9; // how far down the black keys reach
const black = (x) => {
  const b = Math.floor(x + 0.5),
    k = ((b % 7) + 7) % 7;
  return k !== 0 && k !== 3 && Math.abs(x - b) < 0.3 ? midi(b) - 1 : null;
};

export class Hands {
  constructor(w) {
    this.w = w;
    this.on = new Map(); // which note each finger holds down
    this.#keys();
    this.#pointer();
    this.#letters();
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
    const { w, on } = this;
    $('.keys').addEventListener('pointerdown', (e) => {
      const n = this.note(e.clientX, e.clientY);
      if (n === null) return;
      on.set(e.pointerId, n);
      w.tape.down(n, 0.5 + 0.35 * clamp((e.clientY - w.p.l1) / (w.p.H - w.p.l1)));
      if (w.calm) w.redraw();
    });
    const lift = (e) => {
      if (!on.has(e.pointerId)) return;
      w.tape.up(on.get(e.pointerId));
      on.delete(e.pointerId);
      if (w.calm) w.redraw();
    };
    addEventListener('pointerup', lift);
    addEventListener('pointercancel', lift);
  }
  #pointer() {
    const { w, on } = this,
      { m, way, room } = w;
    addEventListener(
      'pointermove',
      (e) => {
        m.vx = clamp(m.vx + e.movementX * 0.05, -5, 5);
        m.x = e.clientX;
        m.y = e.clientY;
        m.on = 1;
        if (e.pointerType !== 'touch') {
          way.head.tx = (e.clientX / w.p.W) * 2 - 1;
          way.head.ty = 1 - (e.clientY / w.p.H) * 2;
        }
        const was = on.get(e.pointerId);
        if (was === undefined) {
          canvas.style.cursor =
            room.pedal(e.clientY) || room.flame(e.clientX, e.clientY) >= 0 ? 'pointer' : '';
          return;
        }
        const n = this.note(e.clientX, e.clientY);
        if (n === was) return;
        w.tape.up(was);
        if (n === null) return void on.delete(e.pointerId);
        on.set(e.pointerId, n);
        w.tape.down(n, 0.5);
      },
      { passive: true },
    );
    canvas.addEventListener('click', (e) => {
      if (way.view.z > 1.02) return;
      if (room.pedal(e.clientY)) {
        room.tread();
        if (!w.calm) setTimeout(() => w.play(true), 700);
        return;
      }
      const i = room.flame(e.clientX, e.clientY);
      if (i < 0) return;
      room.touch(i);
      if (w.calm) w.redraw();
    });
  }
  #letters() {
    const { tape, calm, redraw } = this.w,
      which = (e) => (e.key.length === 1 ? LETTERS.indexOf(e.key.toLowerCase()) : -1);
    addEventListener('keydown', (e) => {
      const i = which(e);
      if (
        i < 0 ||
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        /input|textarea|select/i.test(e.target.tagName)
      )
        return;
      tape.down(60 + i, 0.6);
      if (calm) redraw();
    });
    addEventListener('keyup', (e) => {
      const i = which(e);
      if (i >= 0) tape.up(60 + i);
      if (i >= 0 && calm) redraw();
    });
    addEventListener('blur', () => tape.release());
  }
  // a click makes them answer; a hand drawn across them is a stroke
  #pair() {
    const { w } = this,
      { duo } = w;
    for (const [name, answer] of [
      ['robot', () => duo.hello()],
      ['dog', () => duo.call()],
    ]) {
      const b = $(`[data-who="${name}"]`);
      if (!b) continue;
      let far = 0;
      b.addEventListener('pointermove', (e) => {
        far += Math.abs(e.movementX) + Math.abs(e.movementY);
        if (far < 90) return;
        far = 0;
        name === 'dog' ? duo.pet() : (duo.left.robot = 1.6);
      });
      b.addEventListener('pointerleave', () => (far = 0));
      b.addEventListener('click', () => {
        answer();
        if (w.calm) w.redraw();
      });
    }
  }
  #buttons() {
    const { w } = this,
      does = { play: () => w.play(!w.auto), fuse: () => w.bang.light(), call: () => w.duo.call() };
    for (const b of $$('[data-do]')) b.addEventListener('click', does[b.dataset.do]);
    for (const k of ['wheel', 'touchmove'])
      addEventListener(
        k,
        () => {
          if (w.auto) w.play(false);
          w.tape.leave();
        },
        { passive: true },
      );
    addEventListener('keydown', (e) => {
      if (w.auto && /Arrow|Page|Home|End/.test(e.key)) w.play(false);
    });
  }
  // the words lie in a window over moving paper, so the browser is told where they are when it looks for one
  #reading() {
    const { w } = this,
      go = (top) => {
        scrollTo({ top, behavior: 'instant' });
        w.jump();
      };
    addEventListener('focusin', (e) => {
      const el = e.target,
        { way } = w,
        shot = el.closest('.shot');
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
    });
    roll.addEventListener('scroll', () => {
      const s = roll.scrollTop;
      if (!s) return;
      roll.scrollTop = 0;
      go(scrollY + s);
    });
    for (const a of $$('a[href^="#"]'))
      a.addEventListener('click', (e) => {
        const to = document.getElementById(a.hash.slice(1));
        if (!to) return;
        e.preventDefault();
        if (a.hash === '#top') return scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
        go(w.way.stops[1]);
        to.focus({ preventScroll: true });
      });
  }
}
