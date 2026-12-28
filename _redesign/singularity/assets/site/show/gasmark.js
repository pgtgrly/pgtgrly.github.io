/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in front of the hole for an app that is not the featured one: its picture, out of hot gas.
// It comes from straight behind the hole, so it begins as a ring of light, swings round the side and closes into its picture.
// The one before it falls in: smaller, slower, redder.
import { clamp, mix, smooth } from '../kit/shape.js';
import { KIND } from '../glsl/things.js';
import { draw } from '../marks.js';
import { AT } from '../space/gl.js';
import { measured } from '../space/measure.js';
import { orbit } from '../space/sight.js';

const SIDE = 176;
const REST = 9; // how far in front of the hole it stands
const COME = 0.55;
const GO = 0.32;
const motion = { attract: 1, orbit: 2, pour: 3 };

export class Gasmark {
  #pad = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  #cell = 0;
  #stencils = new Map();
  #now = null; // { cell, t }
  #old = null;
  constructor(card) {
    this.card = card;
    const { gl, flat } = card;
    this.sheet = card.bind(AT.marks, gl.createTexture());
    gl.texImage2D(flat, 0, gl.R16F, SIDE * 2, SIDE, 0, gl.RED, gl.FLOAT, null);
    card.finish(flat, 'LINEAR');
  }
  get on() {
    return !!(this.#now || this.#old);
  }
  /* app: the one to show, or null for none. at once: no journey */
  show(app, atOnce) {
    if (this.#now) this.#old = atOnce ? null : { ...this.#now, t: 0, from: this.#now.t / COME };
    this.#now = app ? { cell: this.#ink(app), t: atOnce ? COME : 0, motion: motion[app.motion] ?? 0 } : null;
  }
  #ink(app) {
    const { card } = this;
    const { gl, flat } = card;
    // One stencil per hot outline. Keep only enough to cycle through
    // the current games. The two GL slots carry the incoming and outgoing gas.
    if (!this.#stencils.has(app.mark)) {
      const x = this.#pad.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#000';
      x.fillRect(0, 0, SIDE, SIDE);
      x.fillStyle = '#fff';
      draw(x, app, SIDE / 2, SIDE / 2, SIDE * 0.92);
      if (this.#stencils.size === 3) this.#stencils.delete(this.#stencils.keys().next().value);
      this.#stencils.set(app.mark, measured(x, SIDE, SIDE, 14));
    }
    this.#cell = 1 - this.#cell;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    card.bind(AT.marks, this.sheet);
    gl.texSubImage2D(
      flat,
      0,
      this.#cell * SIDE,
      0,
      SIDE,
      SIDE,
      gl.RED,
      gl.FLOAT,
      this.#stencils.get(app.mark),
    );
    return this.#cell;
  }
  move(dt) {
    if (this.#now) this.#now.t += dt;
    if (this.#old && (this.#old.t += dt) > GO) this.#old = null;
  }
  /* half: how large it is on the screen when it stands still. right: which side it swings round by */
  things(C, half, right) {
    const size = (half * (C.r - REST)) / C.foc;
    const out = [];
    if (this.#now) {
      const { motion } = this.#now;
      const k = clamp(this.#now.t / COME);
      const e = smooth(0, 1, k);
      const X = orbit(C, {
        r: mix(30, REST, e),
        turn: mix(Math.PI, Math.PI * 2, e),
        way: motion === 3 ? Math.PI * 0.53 : motion === 2 ? Math.PI * (0.32 + e) : right ? Math.PI : 0.32,
      });
      out.push(this.#thing(X, size, this.#now.cell, 1, smooth(0, 0.12, k) * mix(1.7, 1, e), 1, motion));
    }
    if (this.#old) {
      const z = this.#old.t / GO;
      const g = 1 - 0.75 * z ** 1.5;
      const X = orbit(C, { r: mix(REST, 2.3, z ** 1.6), turn: 0.9 * z * z, way: 2.2 + 2 * z });
      out.push(
        this.#thing(
          X,
          size * (1 - 0.72 * z),
          this.#old.cell,
          g,
          smooth(1, 0.7, z) * smooth(0, 0.4, this.#old.from),
          1 + z,
          this.#old.motion,
        ),
      );
    }
    return out;
  }
  #thing(X, size, cell, red, light, long, kind) {
    return { X, size, is: [KIND.mark, cell, red, light], how: [0, 0, long, kind] };
  }
}
