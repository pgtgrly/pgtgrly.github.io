/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap sends a wave through the wall. Tab focus lights the selected line.
import { ray } from './eye.js';
import { swapped, isLong } from './wall/paint.js';

export class Hand {
  lean = { x: 0, y: 0 }; // which way the visitor looks, -1 to 1
  constructor(stage) {
    this.stage = stage;
    addEventListener('click', (e) => this.#press(e));
    if (stage.band) return;
    for (const [name, on] of [
      ['focusin', true],
      ['focusout', false],
    ])
      document.addEventListener(name, (e) => this.#point(e, on));
  }

  /* where the pointer is over the picture, -1 to 1, and where it meets the wall, from whichever side */
  #where(e) {
    const { canvas, grid, band } = this.stage;
    const r = band ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
    return [((e.clientX - r.left) / grid.vw) * 2 - 1, 1 - ((e.clientY - r.top) / grid.vh) * 2];
  }
  #hit(e) {
    const { cam, grid } = this.stage;
    const q = cam && ray(cam, ...this.#where(e), cam.eye[2] < -1 ? -1.8 : 0);
    return q && { x: q[0] - 0.5, y: grid.H - q[1] / grid.ch - 0.5 };
  }
  #press(e) {
    const { stage } = this;
    if (stage.still || e.target.closest?.('a, button, input')) return;
    const at = this.#hit(e);
    if (!at) return;
    stage.pointer = at;
    clearTimeout(this.last);
    this.last = setTimeout(() => {
      stage.pointer = null;
    }, 900);
    if (stage.cam.eye[2] < -1) stage.drums(at);
    else if (!stage.cards.page.press?.(at.x, at.y)) {
      stage.cards.wave({ ...at, turns: 0, chance: 0.8 });
      stage.sound.play('flutter', { gain: 0.6 });
    }
    stage.wake();
  }
  /* a link that is pointed at turns to the back of its cards, and a line in a list brings up its picture */
  #point(e, on) {
    const { stage } = this;
    const { page } = stage.cards;
    const li = e.target.closest?.('li');
    if (li && page?.point?.(li, on)) stage.wake();
    const el = e.target.closest?.('a.said, button.said');
    const c = el?.cells;
    if (!c || !page?.el.contains(el) || el.lit === on) return;
    if (on && el.contains(e.relatedTarget)) return;
    el.lit = on;
    if (on) stage.sound.play('leaf', { gain: 0.25, gap: 0.12 });
    for (let j = 0; j < c.rows; j++)
      for (let i = -1; i <= c.n; i++) {
        const n = stage.grid.id(c.x + i, c.y + j);
        const f = page.f[n];
        if (!isLong(f) || el.beside?.(c.x + i, c.y + j)) continue;
        stage.cards.set(n, on ? swapped(f) : f, (j >> 1) * 0.05);
      }
    stage.wake();
  }
}
