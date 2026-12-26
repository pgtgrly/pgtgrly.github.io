/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Telegraph wires under the talks, one for each, with starlings on them. Point at a talk and the ones on its wire take off, and come back later.
import { rng } from './kit/shape.js';

const EDGE = { left: 26, right: 190, top: 90, bottom: 26 }; // how far the drawing goes past the list
const PACE = 1000 / 30;
const GONE = 2.6; // seconds in the air

export class Wires {
  #birds = [];
  #raf = 0;
  #last = 0;

  constructor(list, still) {
    this.list = list;
    this.still = still;
    this.rows = [...list.children];
    this.canvas = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
    list.append(this.canvas);
    this.rows.forEach((row, i) => {
      const off = () => this.#fly(i);
      row.addEventListener('pointerenter', off);
      row.addEventListener('focusin', off);
    });
    this.layout();
    if (still) return;
    new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    }).observe(list);
    document.addEventListener('visibilitychange', () => this.wake());
  }
  layout() {
    const { canvas, list, rows } = this;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const { left, right, top, bottom } = EDGE;
    this.w = list.clientWidth + left + Math.min(right, innerWidth * 0.2);
    this.h = rows.at(-1).offsetTop + rows.at(-1).offsetHeight + top + bottom;
    Object.assign(canvas, { width: this.w * dpr, height: this.h * dpr });
    Object.assign(canvas.style, {
      left: `${-left}px`,
      top: `${-top}px`,
      width: `${this.w}px`,
      height: `${this.h}px`,
    });
    this.dpr = dpr;
    const r = rng(41);
    this.wires = rows.map((row, i) => ({
      y: row.offsetTop + row.offsetHeight + top - 7,
      sag: 5 + r() * 4,
      tilt: (r() - 0.5) * 6,
      i,
    }));
    this.#birds = this.wires.flatMap((wire) => {
      const many = 4 + Math.floor(r() * 4);
      let x = this.w * (0.12 + r() * 0.3);
      return Array.from({ length: many }, () => {
        x += 13 + r() * r() * 70;
        return { wire, x: x % (this.w - 24), side: r() < 0.5 ? -1 : 1, own: r(), away: -9 };
      });
    });
    this.draw(2);
  }
  #y(wire, x) {
    const t = x / this.w;
    return wire.y + wire.tilt * (t - 0.5) + wire.sag * 4 * t * (1 - t) - wire.sag;
  }
  #fly(i) {
    const now = performance.now() / 1000;
    if (this.still) return;
    for (const b of this.#birds) if (b.wire.i === i && now - b.away > GONE + 1) b.away = now + b.own * 0.25;
    this.wake();
  }
  wake() {
    if (this.#raf || this.still || !this.seen || document.hidden) return;
    this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }
  #frame(t) {
    this.#raf = 0;
    const on = this.list.closest('.act').classList.contains('on');
    if (!this.seen || document.hidden) return;
    if (on && t - this.#last > PACE) {
      this.#last = t;
      this.draw(t / 1000);
    }
    this.#raf = requestAnimationFrame((next) => this.#frame(next));
  }
  draw(time) {
    const x = this.canvas.getContext('2d');
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    x.strokeStyle = '#05070d';
    x.lineWidth = 1.6;
    for (const wire of this.wires) {
      x.beginPath();
      for (let i = 0; i <= 24; i++) x.lineTo((i / 24) * this.w, this.#y(wire, (i / 24) * this.w));
      x.stroke();
    }
    x.fillStyle = '#05070d';
    for (const b of this.#birds) this.#bird(x, b, time);
  }
  #bird(x, b, time) {
    const t = time - b.away;
    const y = this.#y(b.wire, b.x);
    x.save();
    if (t > 0 && t < GONE) {
      // up and round, and back to the same place
      const k = t / GONE;
      const out = Math.sin(k * Math.PI);
      const a = Math.sin(k * 6.28);
      x.translate(b.x + a * (60 + 60 * b.own) + out * 40, y - 12 - out * (52 + 34 * b.own));
      x.rotate(-0.5 * Math.cos(k * Math.PI));
      const beat = Math.sin(time * 30 + b.own * 9);
      x.beginPath();
      x.ellipse(0, 0, 7.5, 2.9, 0, 0, 7);
      x.moveTo(3, 0);
      x.quadraticCurveTo(0, -11 * beat, -7, -14 * beat);
      x.quadraticCurveTo(-3, -4 * beat, -4, 0);
      x.fill();
    } else {
      // on the wire: it shifts, and turns round now and then
      const turn = Math.sin(time * 0.31 + b.own * 40) > 0.4 ? -b.side : b.side;
      const nod = Math.sin(time * 2.3 + b.own * 20) > 0.92 ? 1.6 : 0;
      x.translate(b.x, y);
      x.scale(turn, 1);
      x.beginPath();
      x.ellipse(0, -8, 4.1, 7.4, 0.42, 0, 7);
      x.ellipse(3.6, -15.4 + nod, 3, 2.8, 0, 0, 7);
      x.moveTo(6, -16.2 + nod);
      x.lineTo(11, -14.9 + nod);
      x.lineTo(6, -13.9 + nod);
      x.moveTo(-1, -5);
      x.lineTo(-6.4, 6.5);
      x.lineTo(-3, 7);
      x.lineTo(2, -3);
      x.fill();
    }
    x.restore();
  }
}
