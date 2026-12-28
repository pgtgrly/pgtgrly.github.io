/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room, worked out once for every seat: a rough one at once, then the careful one a few tiles at a time.
import { FULL } from './gl.js';
import { BAKE } from './shaders/bake.js';

const JITTER = [
    [0, 0],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.3, 0.3],
    [-0.3, -0.3],
  ],
  MOST = 1.02e6; // points to work out for one seat

export class Room {
  constructor(w) {
    this.w = w;
    this.bake = w.card.program(BAKE);
    this.sets = []; // for each seat: what can be shown now, what is being worked out, and by whom
    this.pace = 1;
  }
  #store(wide, high) {
    const { card } = this.w,
      t = [0, 1, 2, 3].map(() => card.texture(wide, high, { float: true }));
    return Object.assign(card.target(...t), { w: wide, h: high });
  }
  fit(places) {
    const { card, canvas, W, H, spare, band } = this.w;
    // Changing the resolution of the final picture should never
    // trace and allocate both sets of four room textures again.
    if (W === this.width && H === this.height && places.length === this.sets.length) return;
    this.width = W;
    this.height = H;
    const cap = spare ? 420000 : band ? 560000 : MOST;
    const m = Math.min(1, Math.sqrt(cap / (canvas.width * canvas.height)));
    for (const s of this.sets) {
      card.drop(s.rough);
      card.drop(s.fine);
    }
    this.sets = places.map((place) => {
      const s = {
        place,
        rough: null,
        fine: null,
        size: [Math.round(canvas.width * m), Math.round(canvas.height * m)],
        shown: null,
        job: null,
      };
      s.job = this.#carefully(s);
      return s;
    });
  }
  // what there is to see from this seat so far
  from(n) {
    const s = this.sets[n];
    if (!s.shown) {
      const { W, H } = this.w;
      const k = Math.max(3.2, Math.sqrt((W * H) / (this.w.spare ? 47000 : 100000)));
      s.rough = this.#store(Math.ceil(W / k), Math.ceil(H / k));
      this.#trace(s, s.rough, FULL, 0, 0, 0);
      s.shown = s.rough;
    }
    return s.shown;
  }
  #trace(s, to, [a, b, c, d], jx, jy, k) {
    const { gl, card, W, H, t } = this.w,
      { place: p } = s,
      sx = W / to.w,
      sy = H / to.h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.b);
    gl.viewport(0, 0, to.w, to.h);
    card.use(this.bake, {
      ...{ uR: [W, H], uC: [p.cx, p.cy], uK: p.K, uD: p.D, uEye: p.eye },
      ...{ uBox: [a, b, c, d], uPh: p.phone ? 1 : 0, uRem: p.rem, uSeed: k, uT: t },
      uKeys: { list: p.keys, size: 4 },
      uArea: [a * W + jx * sx, (1 - b) * H + jy * sy, c * W + jx * sx, (1 - d) * H + jy * sy],
    });
    if (k) {
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, 1 / (k + 1));
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    }
    card.draw();
    gl.disable(gl.BLEND);
  }
  *#carefully(s) {
    const { w } = this,
      nx = 6,
      ny = Math.max(3, Math.round((6 * w.H) / w.W)),
      passes = w.spare ? 1 : w.card.soft ? 2 : 4;
    s.fine = this.#store(...s.size);
    for (let k = 0; k < passes; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          this.#trace(s, s.fine, [i / nx, j / ny, (i + 1) / nx, (j + 1) / ny], ...JITTER[k], k);
          if (k === 0 && i === nx - 1 && j === ny - 1) {
            s.shown = s.fine;
            w.card.drop(s.rough);
            s.rough = null;
          }
          yield k;
        }
  }
  get busy() {
    return this.sets.some((s) => s.job);
  }
  // some tiles in every frame, as many as the machine has time for; the seat you are in comes first
  step(raw, here) {
    if (raw < 0.022) this.pace = Math.min(24, this.pace + 1);
    else if (raw > 0.05) this.pace = Math.max(1, this.pace >> 1);
    const s = this.sets[here]?.job ? this.sets[here] : this.sets.find((q) => q.job);
    for (let i = 0; s && i < this.pace && s.job; i++) if (s.job.next().done) s.job = null;
  }
  finish(n) {
    const s = this.sets[n];
    if (s.job && !s.fine) {
      // A fixed picture needs no progressive tiles. Use the same
      // sub-pixel samples, one draw per pass for the entire room.
      const passes = this.w.spare ? 1 : this.w.card.soft ? 2 : 4;
      s.fine = this.#store(...s.size);
      for (let k = 0; k < passes; k++) this.#trace(s, s.fine, FULL, ...JITTER[k], k);
      s.shown = s.fine;
      this.w.card.drop(s.rough);
      s.rough = null;
    } else while (s.job && !s.job.next().done);
    s.job = null;
  }
}
