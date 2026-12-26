/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small picture that Botch and Fetch are drawn in, one half each, before the big shader bends it.
import { AT } from '../space/gl.js';
import { FIGURES } from '../glsl/figures.js';

const SHOW = 512; // for a picture that stays
const LIVE = 320;
const SLOW = 176;

export class Crew {
  #program;
  #target;
  constructor(card, stays) {
    this.card = card;
    this.size = stays ? SHOW : card.slow ? SLOW : LIVE;
    this.#program = card.make(FIGURES);
  }
  get programs() {
    return [this.#program];
  }
  ready() {
    this.card.look(this.#program);
    this.#target = this.card.target(AT.crew, this.size * 2, this.size);
  }
  /* half 0 is Botch's, half 1 is Fetch's */
  draw(half, figure, t) {
    const { card, size } = this;
    card.into(this.#target, half * size, 0, size, size);
    card.tell(this.#program, { ...figure, uT: t, uSize: size, uN: AT.cloud });
    card.paint();
  }
  show() {
    this.card.bind(AT.crew, this.#target.t);
  }
}
