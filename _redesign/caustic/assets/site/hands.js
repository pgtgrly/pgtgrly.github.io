/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything a visitor's hands can do: stir the light, gather it, take hold of a glass, ring it, and see to the robot and the dog.
import { clamp } from './kit/shape.js';
import { $, $$, canvas } from './page.js';

const RING = { slab: 'C5', tumbler: 'A5', wine: 'E5', crystal: 'D6', lens: 'B4' };

export class Hands {
  constructor(w) {
    this.w = w;
    this.#pointer();
    this.#pair();
    this.#buttons();
  }
  // where a spot of the window is on the box of the word
  #over(x, y) {
    const [a, b, w, h] = this.w.boxOf(this.w.to);
    return [(x - a) / w, (y - b) / h];
  }
  #pointer() {
    const { w } = this,
      { m, glasses, flock } = w;
    addEventListener(
      'pointermove',
      (e) => {
        const dx = e.clientX - m.x,
          dy = e.clientY - m.y,
          known = m.on;
        Object.assign(m, { x: e.clientX, y: e.clientY, on: true });
        w.idle = 0;
        if (!known) return;
        if (w.hold?.o) {
          glasses.drag(w.hold.o, dx, dy);
          w.hold.far += Math.abs(dx) + Math.abs(dy);
          return w.redraw();
        }
        const [u, v] = this.#over(m.x, m.y);
        if (u > -0.1 && u < 1.1 && v > -0.1 && v < 1.1 && flock.pushes.length < 6)
          flock.push(u, v, -Math.min(0.12, Math.hypot(dx, dy) * 0.0035), 0.055);
        canvas.style.cursor = glasses.at(m.x, m.y) ? 'grab' : '';
      },
      { passive: true },
    );
    canvas.addEventListener('pointerdown', (e) => {
      Object.assign(m, { x: e.clientX, y: e.clientY, on: true });
      const o = glasses.at(m.x, m.y);
      w.hold = { o, far: 0 };
      if (o) canvas.style.cursor = 'grabbing';
      else w.sound.play('gather');
    });
    const up = () => {
      const { hold } = w;
      if (!hold) return;
      w.hold = null;
      if (hold.o) {
        canvas.style.cursor = '';
        if (hold.far < 7) this.ring(hold.o);
        else if (w.card.soft) hold.o.dirty = true;
      } else if (w.gather) flock.push(...this.#over(m.x, m.y), 0.5 * w.gather, 0.1);
      w.redraw();
    };
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up);
    addEventListener('blur', up);
  }
  // a tap on a glass: it rings, the light in it jumps
  ring(o) {
    const { w } = this;
    w.sound.play('ting', { note: RING[o.name] });
    if (o.name === 'tumbler') {
      o.turning += 2.6;
      w.sound.play('clink');
    }
    if (o.name === 'crystal') o.turning += 1.5;
    o.flare = 0.6;
    w.flock.push(0.5, 0.1, 0.55, 0.16);
    if (w.card.soft) o.dirty = true;
  }
  stir() {
    const { flock, sound } = this.w;
    for (let i = 0; i < 7; i++)
      flock.push(0.1 + 0.8 * ((i * 0.618) % 1), 0.15 + 0.7 * ((i * 0.38) % 1), i % 2 ? -0.5 : 0.5, 0.1);
    sound.play('stir');
  }
  // a click makes them answer; a hand drawn across them is a stroke
  #pair() {
    const { w } = this,
      { duo } = w;
    for (const b of $$('[data-who]')) {
      const { who } = b.dataset;
      let far = 0;
      b.addEventListener('pointermove', (e) => {
        far += Math.abs(e.movementX) + Math.abs(e.movementY);
        if (far < 90) return;
        far = 0;
        duo.pet(who);
      });
      b.addEventListener('pointerleave', () => (far = 0));
      b.addEventListener('click', () => {
        who === 'dog' ? duo.call() : duo.hello();
        w.redraw();
      });
    }
  }
  #buttons() {
    const { w } = this,
      does = { stir: () => this.stir(), fuse: () => w.studio.light(), call: () => w.duo.call() };
    for (const b of $$('[data-do]'))
      b.addEventListener('click', () => {
        does[b.dataset.do]();
        w.redraw();
      });
    // the arrow keys carry the slab along, for whoever has no pointer
    const slab = w.glasses.get('slab');
    $('.first')?.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way || !slab) return;
      slab.ox = clamp(slab.ox + way * 24, -w.place.W * 0.4, w.place.W * 0.4);
      w.redraw();
    });
  }
}
