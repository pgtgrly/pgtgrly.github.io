/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture itself: a programme is drawn small, sent down the cable, and lands on the glass with a trace of the one before.
import { smooth, mix } from './kit/shape.js';
import { FULL } from './gl.js';
import { CABLE } from './shaders/cable.js';
import { ident } from './shaders/shows/ident.js';
import { weather } from './shaders/shows/weather.js';
import { whale } from './shaders/shows/whale.js';
import { text } from './shaders/shows/text.js';
import { snow } from './shaders/shows/snow.js';
import { card as last } from './shaders/shows/card.js';
import { PICTURE } from './shaders/picture.js';
import { PUPPETS } from './shaders/puppets/stage.js';

const PAINTED = { ident, weather, whale, text, snow, card: last },
  EVERY = 1 / 32; // seconds from one picture to the next

export class Tube {
  constructor(w) {
    const { card, calm, pinned, small } = w;
    this.w = w;
    this.cable = card.program(CABLE);
    this.programmes = {};
    this.size =
      w.spare && !(card.soft && !pinned)
        ? [320, 240]
        : card.soft && !pinned
          ? calm
            ? [320, 240]
            : [256, 192]
          : small
            ? [400, 300]
            : [512, 384];
    this.raw = card.target(card.texture(...this.size));
    this.glass = [0, 1].map(() => card.target(card.texture(...this.size, { far: true })));
    this.lit = 0; // which of the two is on the glass now
    this.field = 0;
    this.at = -1;
  }
  // a programme is only put together when somebody is about to watch it
  get(kind) {
    return (this.programmes[kind] ||= this.w.card.program(
      kind === 'puppets' ? PUPPETS : PICTURE + PAINTED[kind],
    ));
  }
  ready(kind) {
    return this.w.card.done(this.get(kind));
  }
  get picture() {
    return this.glass[this.lit].t[0];
  }
  draw(kind, numbers, pictures, force) {
    const { w } = this,
      { gl, card, t } = w;
    if (!force && t - this.at < EVERY && this.at <= t) return;
    if (!this.ready(kind) && !force) return;
    this.at = t;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.raw.b);
    gl.viewport(0, 0, ...this.size);
    card.use(
      this.get(kind),
      { uBox: FULL, uT: w.clock, uAge: w.calm || w.band ? 9 : w.age, ...numbers },
      pictures,
    );
    card.draw();
    this.#send();
  }
  #send() {
    const { w } = this,
      { gl, card, power, calm } = w,
      next = 1 - this.lit;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.glass[next].b);
    card.use(
      this.cable,
      {
        ...{ uBox: FULL, uT: w.clock, uBad: calm ? 0 : w.bad, uSw: w.switched, uN: this.size },
        ...{ uFrame: this.field++ % 2, uKeep: calm ? 0 : 0.5, uMono: 0 },
        uPow: [
          smooth(0, 0.45, power) * 0.998 + 0.002,
          smooth(0.25, 1, power) * 0.997 + 0.003,
          power <= 0 ? 0 : mix(1.6, 1, smooth(0, 1, power)),
        ],
      },
      { tS: this.raw.t[0], tO: this.picture },
    );
    card.draw();
    this.lit = next;
    gl.bindTexture(gl.TEXTURE_2D, this.picture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
}
