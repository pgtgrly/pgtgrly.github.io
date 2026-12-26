/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other side of the paper: what the camera sees among the hammers and above the keys, and the hole itself from near by.
import { smooth } from './kit/shape.js';
import { ABOVE } from './shaders/above.js';
import { INSIDE } from './shaders/inside.js';
import { LENS } from './shaders/lens.js';
import { TISSUES } from './roll.js';

export class Through {
  constructor(w, draw) {
    this.w = w;
    this.draw = draw;
    const { card } = w;
    this.make = { inside: card.make(INSIDE), above: card.make(ABOVE), lens: card.make(LENS) };
    this.shot = null;
    this.near = null; // the hole, the view through it, and that view with a lens on it
    this.seen = -9;
  }
  drop() {
    const { card } = this.w;
    if (this.near) for (const t of Object.values(this.near)) card.drop(t);
    this.near = null;
  }
  // got ready quietly, once the first picture is up
  warm() {
    const { w, draw } = this,
      { card } = w;
    if (
      (card.soft && w.pos < w.way.pos[0] - w.p.H * 1.4) ||
      !Object.values(this.make).every((p) => card.done(p))
    )
      return void setTimeout(() => this.warm(), 400);
    const s = card.target(4, 4, card.texture(4, 4));
    for (const p of Object.values(this.make)) {
      card.onto(s);
      card.use(p);
      card.set({ uR: [4, 4], uDpr: 1, uFoc: 4, uMid: [2, 2], uRows: w.roll.rows, uPitch: 8, uFocus: 1 });
      card.textures({
        ...draw.base,
        tH: w.roll.table,
        tK: w.keys.texture,
        tAb: w.tiles.texture,
        tC: draw.noise,
      });
      card.draw();
    }
    card.drop(s);
  }
  #begin() {
    const { card } = this.w,
      { width, height } = card.gl.canvas,
      k = this.draw.lazy ? 0.7 : 1,
      [a, b] = [Math.round(width * k), Math.round(height * k)];
    this.near = {
      hole: card.layers(width, height),
      view: card.target(a, b, card.texture(a, b)),
      lens: card.target(a, b, card.texture(a, b)),
    };
    this.seen = -9;
  }
  get textures() {
    if (!this.near) return {};
    const { hole, lens } = this.near;
    return { tX: hole.t[0], tY: hole.t[1], tZ: hole.t[2], tI: lens.t[0] };
  }
  render(gone) {
    const { w, draw } = this,
      { card, way, p, fresh } = w,
      { view } = way,
      up = view.at === 2;
    if (!this.near) this.#begin();
    this.shot = up ? way.above() : way.inside();
    if (view.z > 1.25 && !(draw.lazy && draw.turn - this.seen < 2)) {
      this.seen = draw.turn;
      this.#look(up);
    }
    if (gone) return;
    card.onto(this.near.hole);
    draw.paper({
      uZz: view.z,
      uZc: [...this.shot.c, ...this.shot.m],
      uSoft: 0.55 + 9 * smooth(6, way.zm * 0.6, view.z) * draw.dpr,
    });
    card.draw();
    fresh.paper = p.H > 0;
  }
  #look(up) {
    const { w, draw, shot } = this,
      { card, p, roll } = w,
      { view, lens } = this.near;
    card.onto(view);
    card.use(up ? this.make.above : this.make.inside);
    card.set(
      {
        ...draw.camera,
        uDpr: view.w / p.W,
        uCam: shot.C,
        uFoc: shot.foc,
        uMid: shot.mid,
        uGo: shot.go,
        uPitch: p.pit,
        uMar: p.mar,
        uRows: roll.rows,
        uSteps: up ? 0 : draw.lazy ? 9 : 22,
        uOf: -2,
        uLamp: 1,
        uCut: w.bang.cut,
        uOn: [0, 0, 1],
        ...(up ? this.#candles() : {}),
      },
      { uTis: [TISSUES, 3] },
    );
    card.gl.uniformMatrix3fv(card.now.at.uAim, false, shot.aim);
    card.textures({ ...draw.base, tH: roll.table, tK: w.keys.texture, tAb: w.tiles.texture });
    card.draw();
    card.onto(lens);
    card.use(this.make.lens);
    card.set({
      ...draw.camera,
      uDpr: lens.w / p.W,
      uFocus: shot.focus,
      uAp: p.H * (up ? 0.55 : 0.085),
      uMost: p.H * (up ? 0.006 : 0.016),
    });
    card.textures({ tC: view.t[0] });
    card.draw();
  }
  // from above, the two candles stand on the lid
  #candles() {
    const { room, way, p } = this.w,
      { n } = way.keysAt,
      x = n / 2 - (p.phone ? -0.45 : 1.75),
      z = p.phone ? -1.1 : -1.75;
    return {
      uA0: [-x, 0, z],
      uA1: [x, 0, z],
      uLit: [room.light(0), room.light(1)],
      uLid: n / 2 - (p.phone ? 0.22 : 2.95),
    };
  }
}
