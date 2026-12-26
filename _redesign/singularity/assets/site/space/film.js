/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the scene is drawn on: a picture brighter than white, its glow (smaller and smaller copies, added up again), and the film at the end.
import { DOWN, POST, UP } from '../glsl/lens.js';
import { AT } from './gl.js';

const HALVES = 7;

export class Film {
  #chain = [];
  constructor(card) {
    this.card = card;
    this.programs = [DOWN, UP, POST].map((code) => card.make(code));
  }
  size(w, h) {
    this.#chain.forEach((c) => this.card.drop(c));
    this.#chain = [];
    for (let i = 0; i < HALVES && w > 3 && h > 3; i++) {
      this.#chain.push(this.card.target(AT.glow, w, h));
      w >>= 1;
      h >>= 1;
    }
  }
  begin() {
    this.card.into(this.#chain[0]);
  }
  #pass(program, from, to, more) {
    const { card } = this;
    card.bind(AT.from, from.t);
    card.into(to);
    card.tell(program, { t: AT.from, px: [1 / from.w, 1 / from.h], ...more });
    card.paint();
  }
  /* look: { uT, uAsp, uWhite, uNeg } */
  finish(W, H, look) {
    const { card } = this;
    const { gl } = card;
    const c = this.#chain;
    const [down, up, post] = this.programs;
    for (let i = 1; i < c.length; i++) this.#pass(down, c[i - 1], c[i], { first: i === 1 ? 1 : 0 });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = c.length - 1; i > 1; i--) this.#pass(up, c[i], c[i - 1]);
    gl.disable(gl.BLEND);
    card.bind(AT.glow, (c[1] || c[0]).t);
    this.#pass(post, c[0], { f: null, w: W, h: H }, { b: AT.glow, ...look });
  }
}
