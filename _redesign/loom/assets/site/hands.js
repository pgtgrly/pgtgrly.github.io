/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor can do: pull a thread, cut it, move the pick glass, stroke the dog, wave at the robot, light the fuse. Every one of them has a button or a key too.
import { clamp } from './kit/shape.js';

const TORN = 190, // pull a thread this far and it snaps
  FULL = 130;

export class Hands {
  constructor(w) {
    this.w = w;
    this.x = this.y = 0;
    this.vx = this.vy = 0;
    this.on = 0; // seconds until the pointer counts as gone
    this.down = null;
    this.glass = {
      x: 0,
      y: 0,
      s: 78,
      on: !w.band && innerWidth >= 640,
      held: false,
      zoom: 5,
      page: 0,
      moved: false,
    };
    this.pull = { x: 0, y: 0, a: 0, tx: 0, ty: 0, v: 0, held: false };
    this.slack = { x: 0, y: 0, a: 0 }; // where a thread was pulled, and the cloth has not settled yet
    this.#listen();
    if (!w.band) this.#buttons();
  }
  #inGlass(x, y) {
    const { glass: g } = this;
    return g.on && Math.max(Math.abs(x - g.x), Math.abs(y - g.y)) < g.s + 8;
  }
  #onCloth(x, y) {
    const { Y, W, END, side, beam, weaving } = this.w,
      c = y + Y;
    return c < Math.min(weaving.fell, END) && x > side && x < W - side && c > beam;
  }
  // it lies on the page, so it scrolls with it. Until somebody moves it, the page says where
  home() {
    const { glass: g } = this,
      spot = document.querySelector('.glass-spot');
    if (!spot) {
      g.on = false;
      return;
    }
    if (!g.moved) {
      const b = spot.getBoundingClientRect();
      g.x = b.left + b.width / 2;
      g.page = b.top + scrollY + b.height / 2;
    }
    if (!g.held) g.y = g.page - scrollY;
  }

  /* ---- the pointer ---- */
  #listen() {
    const { canvas } = this.w;
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    canvas.addEventListener('pointerdown', (e) => this.#press(e));
    canvas.addEventListener(
      'touchstart',
      (e) => {
        const p = e.touches[0];
        if (this.#inGlass(p.clientX, p.clientY)) e.preventDefault();
      },
      { passive: false },
    );
    addEventListener('pointerup', () => this.#release(true));
    addEventListener('pointercancel', () => this.#release(false));
    addEventListener('keydown', (e) => this.#key(e));
  }
  #at(e) {
    return [e.clientX, e.clientY + (this.w.band ? scrollY : 0)];
  }
  #move(e) {
    const { w, glass: g, pull } = this,
      [x, y] = this.#at(e);
    this.vx += x - this.x;
    this.vy += y - this.y;
    Object.assign(this, { x, y, on: 0.5 });
    if (g.held) {
      g.x = x + g.dx;
      g.y = y + g.dy;
      g.page = g.y + scrollY;
      g.moved = true;
      w.redraw();
      return;
    }
    if (pull.held) {
      const far = Math.hypot(x - this.down.x, y - this.down.y);
      Object.assign(pull, { tx: x, ty: y + w.Y, a: Math.min(1.25, far / FULL) });
      if (far > TORN) {
        Object.assign(pull, { held: false, a: 0 });
        w.holes.snip(pull.x, pull.y);
      }
      return;
    }
    const who = e.target === w.canvas && w.crew.under(x, y + w.Y);
    if (who === 'dog') w.crew.stroke();
    w.canvas.style.cursor = this.#inGlass(x, y) ? 'grab' : who ? 'pointer' : '';
  }
  #press(e) {
    const { w, glass: g } = this,
      [x, y] = this.#at(e);
    this.down = { x, y, who: null };
    if (this.#inGlass(x, y)) {
      Object.assign(g, { held: true, dx: g.x - x, dy: g.y - y });
      w.canvas.style.touchAction = 'none';
      w.canvas.setPointerCapture?.(e.pointerId);
      return;
    }
    this.down.who = w.crew.under(x, y + w.Y);
    if (this.down.who || w.calm || !(w.band || this.#onCloth(x, y))) return;
    Object.assign(this.pull, { x, y: y + w.Y, a: 0.02, v: 0, tx: x, ty: y + w.Y, held: true });
    w.air.push(x, y, 60, 16);
  }
  #release(meant) {
    const { w, down } = this;
    this.glass.held = this.pull.held = false;
    w.canvas.style.touchAction = '';
    this.down = null;
    if (!meant || !down?.who || Math.hypot(this.x - down.x, this.y - down.y) > 12) return;
    if (down.who === 'bomb') w.fuse.light();
    else w.crew.greet(down.who);
  }

  /* ---- buttons and keys ---- */
  #buttons() {
    const { w, glass: g } = this,
      does = {
        snip: () => {
          const { r } = w.air;
          w.holes.snip(w.W * (0.25 + r() * 0.5), w.Y + w.H * (0.2 + r() * 0.4));
        },
        glass: (b) => {
          g.on = !g.on;
          if (g.on) Object.assign(g, { x: w.W / 2, y: w.H * 0.42, page: w.H * 0.42 + scrollY, moved: true });
          b.setAttribute('aria-pressed', g.on);
        },
        fuse: () => w.fuse.light(),
        wave: () => ['robot', 'dog'].forEach((who) => w.crew.greet(who)),
      };
    for (const b of document.querySelectorAll('[data-do]')) {
      if (b.dataset.do === 'glass') b.setAttribute('aria-pressed', g.on);
      b.addEventListener('click', () => {
        does[b.dataset.do]?.(b);
        w.redraw();
      });
    }
  }
  #key(e) {
    const { glass: g, w } = this;
    if (!g.on || !g.moved || !/^Arrow(Left|Right)$/.test(e.key)) return;
    g.x = clamp(g.x + (e.key === 'ArrowLeft' ? -14 : 14), 0, w.W);
    w.redraw();
  }

  /* ---- time ---- */
  step(dt) {
    const { w, pull, slack } = this,
      { air } = w;
    this.on = Math.max(0, this.on - dt);
    if (this.on > 0 && (this.vx || this.vy) && !this.glass.held) {
      air.push(this.x, this.y, 70, clamp(Math.hypot(this.vx, this.vy) * 0.16, 0, 12));
      this.vx = this.vy = 0;
    }
    slack.a = Math.max(0, slack.a - dt * 0.16);
    if (pull.held || pull.a <= 0) return;
    pull.v += (-pull.a * 90 - pull.v * 7) * dt;
    pull.a += pull.v * dt;
    if (pull.a >= 0) return;
    Object.assign(slack, { x: pull.x, y: pull.y, a: 0.5 });
    pull.a = pull.v = 0;
    air.push(pull.x, pull.y - w.Y, 60, 14);
    w.sound.play('twang', { pan: (pull.x / w.W - 0.5) * 1.4 });
  }
}
