/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor does with a pointer, a finger or the keyboard. All of it works on the wall in stage.js.
import { ray } from './eye.js';
import { clamp } from './kit/shape.js';
import { swapped, isLong } from './wall/paint.js';

const SOFT = 5.4; // how far round the pointer the cards give way

export class Hand {
  lean = { x: 0, y: 0 }; // which way the visitor looks, -1 to 1
  constructor(stage) {
    this.stage = stage;
    this.last = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    addEventListener('pointerdown', (e) => this.#press(e));
    document.documentElement.addEventListener('pointerleave', () => {
      stage.pointer = null;
      this.lean.x = this.lean.y = 0;
    });
    if (stage.band) return;
    for (const [name, on] of [
      ['pointerover', true],
      ['pointerout', false],
      ['focusin', true],
      ['focusout', false],
    ])
      document.addEventListener(name, (e) => this.#point(e, on));
    this.#type();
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
  #move(e) {
    const { stage, last } = this;
    const [x, y] = this.#where(e);
    this.lean.x = clamp(x, -1, 1);
    this.lean.y = clamp(y, -1, 1);
    const at = (stage.pointer = this.#hit(e));
    if (!at || stage.still) return;
    const fast = Math.min(3, Math.hypot(at.x - last.x, at.y - last.y));
    this.last = at;
    if (fast > 0.1) this.#stroke(at, fast);
  }
  /* the cards lift under a moving pointer, and some turn over */
  #stroke({ x, y }, fast) {
    const { grid, cards } = this.stage;
    for (let j = -4; j <= 4; j++)
      for (let i = -5; i <= 5; i++) {
        const [a, b] = [Math.round(x + i), Math.round(y + j)];
        const d = Math.hypot(i, j * grid.ch);
        if (d >= SOFT || !grid.has(a, b)) continue;
        const n = grid.id(a, b);
        cards.nudge(n, (SOFT - d) * fast * 1.1);
        if (d < 1.9 && Math.random() < 0.28 && !isLong(cards.want[n])) cards.flick(n);
      }
  }
  #press(e) {
    const { stage } = this;
    if (stage.still || e.target.closest?.('a, button, input')) return;
    const at = this.#hit(e);
    if (!at) return;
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

  /* any page takes typed words. On the first there is a field for them, for whoever has no keyboard in front of them */
  #type() {
    const { stage } = this;
    const field = document.querySelector('.type');
    const { speller } = stage;
    field?.addEventListener('input', () => {
      if (field.value) speller.say(field.value);
      else speller.stop();
      stage.wake();
    });
    field?.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      field.blur();
    });
    stage.field = field;
    addEventListener('keydown', (e) => {
      if (stage.still || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') return speller.stop();
      if (e.target.closest?.('input, textarea')) return;
      const going = speller.text && stage.page > 0;
      if (going && (e.key === 'Backspace' || (e.key === ' ' && !e.target.closest?.('a, button')))) {
        e.preventDefault();
        speller.say(e.key === ' ' ? `${speller.text} ` : speller.text.slice(0, -1));
      } else if (e.key.length !== 1 || e.key === ' ') return;
      else if (stage.page === 0 && field) field.focus({ preventScroll: true });
      else speller.say(speller.text + e.key);
      stage.wake();
    });
  }
}
