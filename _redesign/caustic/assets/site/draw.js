/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture, from the lamp to the screen: light on the table, the glasses on it, the glow of the brightest places, the camera.
import { smooth } from './kit/shape.js';
import { still } from './page.js';
import { BURN, TABLE } from './shaders/table.js';
import { GLOW, LOOK, SMALL } from './shaders/show.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

export class Draw {
  constructor(w) {
    this.w = w;
    const { card } = w;
    this.table = card.make(TABLE);
    this.burn = card.make(BURN);
    this.small = card.make(SMALL);
    this.glow = card.make(GLOW);
    this.look = card.make(LOOK);
    this.programs = [this.table, this.burn, this.small, this.glow, this.look];
  }
  fit() {
    const { card, place } = this.w,
      { gl, grey, small } = card,
      { width: w, height: h } = gl.canvas,
      full = () => card.target(w, h, card.texture(w, h)),
      quarter = () =>
        card.target(
          Math.ceil(w / 4),
          Math.ceil(h / 4),
          card.texture(Math.ceil(w / 4), Math.ceil(h / 4), small),
        ),
      tiles = lowPower ? 3.5 : 2,
      bw = Math.ceil(place.W / tiles),
      bh = Math.min(lowPower ? 2048 : 4096, Math.ceil(place.page / tiles));
    for (const t of [this.lit, this.stood, this.light, this.wide, this.halo, this.burns]) card.drop(t);
    this.light = full(); // what the words throw
    this.lit = full(); // the table under it
    this.stood = full(); // and with the glasses on it
    this.wide = quarter();
    this.halo = quarter();
    this.burns = card.target(bw, bh, card.texture(bw, bh, grey));
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // a mark burnt into the cloth, at a spot of the page
  scorch(x, y, r, heat) {
    const { card, place } = this.w,
      { W, page } = place;
    card.onto(this.burns);
    card.add();
    card.use(this.burn);
    card.set({ uHeat: heat });
    card.textures({});
    card.draw([(x - r) / W, (y - r) / page, (x + r) / W, (y + r) / page]);
  }
  render() {
    const { w } = this,
      { card, flock, glasses, cloth } = w,
      { gl } = card,
      a = w.boxOf(w.from),
      b = w.boxOf(w.to),
      flicker = still ? 1 : 1 + 0.03 * Math.sin(w.t * 7.3) + 0.02 * Math.sin(w.t * 13.1);
    glasses.look();
    flock.fly(a, b);
    card.onto(this.light);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    flock.shine(this.light, a, b);
    w.stage?.shine();
    card.onto(this.wide);
    card.use(this.small);
    card.textures({ tI: this.light.t[0] });
    card.draw();
    card.soften(this.wide.t[0]);
    cloth.show(w.sy);
    this.#table(a, b, flicker);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.lit.buffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.stood.buffer);
    const { width, height } = gl.canvas;
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    card.onto(this.stood);
    glasses.draw(this.lit.t[0], flicker);
    this.#look();
  }
  #table(a, b, flicker) {
    const { w } = this,
      { card, cloth, place, m } = w,
      { U } = place,
      { numbers, textures } = w.glasses.lamps(flicker);
    card.onto(this.lit);
    card.use(this.table);
    card.set({
      ...numbers,
      uR: [place.W, place.H],
      uY: w.sy,
      uT: still ? 3 : w.t,
      uU: U,
      uRing: cloth.ring,
      uPage: place.page,
      uFlash: w.flash * 0.5,
      uHot: [m.x, m.y, U * 0.16, w.hot * w.gather * 0.9],
      uW0: a,
      uW1: b,
      uWs: smooth(0, 1, w.s),
    });
    card.lists({ uEd: [place.edges, 1] });
    card.textures({
      ...cloth.textures,
      ...textures,
      tL: this.light.t[0],
      tM: this.wide.t[0],
      tBu: this.burns.t[0],
    });
    card.draw();
  }
  #look() {
    const { w } = this,
      { card, place, smoke } = w;
    card.onto(this.halo);
    card.use(this.glow);
    card.textures({ tI: this.stood.t[0] });
    card.draw();
    card.soften(this.halo.t[0]);
    card.onto(null);
    card.use(this.look);
    card.set({
      uR: [place.W, place.H],
      uT: w.t,
      uStill: +still,
      uHurt: w.hurt,
      uSmoke: [smoke.x, smoke.y - w.sy, place.U * 1.1, smoke.k],
    });
    card.textures({ tI: this.stood.t[0], tG: this.halo.t[0] });
    card.draw();
  }
}
