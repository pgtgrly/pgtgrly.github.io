/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap rings the glass or gathers one little pool of light.
import { $$, canvas } from './page.js';

const RING = { slab: 'C5', tumbler: 'A5', wine: 'E5', crystal: 'D6', lens: 'B4' };

export class Hands {
  constructor(w) {
    this.w = w;
    this.#tap();
    this.#pair();
    this.#buttons();
  }
  // where a spot of the window is on the box of the word
  #over(x, y) {
    const [a, b, w, h] = this.w.boxOf(this.w.to);
    return [(x - a) / w, (y - b) / h];
  }
  #tap() {
    const { w } = this;
    canvas.addEventListener('click', ({ clientX: x, clientY: y }) => {
      w.idle = 0;
      Object.assign(w.m, { x, y, on: true });
      const glass = w.glasses.at(x, y);
      if (glass) this.ring(glass);
      else {
        w.poolUntil = w.t + 0.9;
        w.m.page = y + w.sy;
        w.flock.push(...this.#over(x, y), 0.45, 0.1);
        w.sound.play('gather');
      }
      w.redraw();
    });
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
  // A tap makes them answer.
  #pair() {
    const { w } = this,
      { duo } = w;
    for (const b of $$('[data-who]')) {
      const { who } = b.dataset;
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
  }
}
