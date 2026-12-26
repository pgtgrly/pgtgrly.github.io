/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cloths on the table, kept. They are slow to work out and never change, so a strip as high as the window and a bit more is used
// round and round, like a towel on a roller: when the page moves, only the rows that come into view are worked out.
import { CLOTH } from './shaders/cloth.js';

const MORE = 40, // px kept above and below the window
  PRINT = 20; // how many pieces of print one strip can hold

export class Cloth {
  constructor(w) {
    this.w = w;
    this.program = w.card.make(CLOTH);
  }
  // everything is worked out again: another size, or words that have moved
  fit() {
    const { w } = this,
      { card, place } = w,
      { gl, colour } = card,
      wide = gl.canvas.width,
      high = Math.ceil((place.H + MORE * 2) * w.dpr),
      round = { down: gl.REPEAT };
    if (this.kept?.w !== wide || this.kept?.h !== high) {
      card.drop(this.kept);
      this.kept = card.target(
        wide,
        high,
        card.texture(wide, high, { ...colour, ...round }),
        card.texture(wide, high, round),
      );
    }
    this.forget();
  }
  forget() {
    this.from = this.to = 0;
  }
  get textures() {
    return { tC0: this.kept.t[0], tC1: this.kept.t[1] };
  }
  get ring() {
    return this.kept.h / this.w.dpr;
  }
  // sy: how far down the page the window is
  show(sy) {
    const { h } = this.kept,
      a = Math.round((sy - MORE) * this.w.dpr),
      b = a + h;
    if (a === this.from && b === this.to) return;
    if (a >= this.to || b <= this.from) this.#rows(a, b);
    else {
      if (a < this.from) this.#rows(a, this.from);
      if (b > this.to) this.#rows(this.to, b);
    }
    this.from = a;
    this.to = b;
  }
  #rows(a, b) {
    const { card, dpr, place } = this.w,
      { gl } = card,
      { h, w } = this.kept,
      start = ((a % h) + h) % h,
      n = Math.min(b - a, h - start);
    card.onto(this.kept);
    card.use(this.program);
    gl.viewport(0, start, w, n);
    card.set({ uR: [place.W, place.H], uU: place.U, uFrom: a / dpr, uTall: n / dpr });
    card.lists({ uEd: [place.edges, 1], uTx: [this.#print(a / dpr, (a + n) / dpr), 4] });
    card.textures({});
    card.draw();
    if (a + n < b) this.#rows(a + n, b);
  }
  // the print that lies near these rows
  #print(top, end) {
    const { print, U } = this.w.place,
      out = new Float32Array(PRINT * 4);
    print
      .filter((p) => p.y < end + U * 2 && p.y + p.h > top - U * 2)
      .slice(0, PRINT)
      .forEach((p, i) => out.set([p.x - 6, p.y - 4, p.x + p.w + 6, p.y + p.h + 4], i * 4));
    return out;
  }
}
