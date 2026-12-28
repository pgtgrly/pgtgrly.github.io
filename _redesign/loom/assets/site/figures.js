/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Woven figures that move. A pose is not drawn, it is laid over the cloth from the top down, row by row; only the rows that change are spun again.
import { EMPTY, I, art, rare } from './draft.js';

const LAY = 0.1, // seconds to lay one pose
  SOLID = new Set([I.night, I.frost]);

class Figure {
  // kind: { draw, SIZE, ONLY }; k: how many threads one unit of the drawing takes; `top`: goes over everything, torn cloth too
  constructor(kind, k, top) {
    const [w, h] = kind.SIZE;
    Object.assign(this, { kind, k, top, w: Math.ceil(w * k), h: Math.ceil(h * k) });
    this.now = null; // what is on the cloth: { i, j, px }
    this.next = null; // what is being laid over it
    this.row = 0; // how far that has got
  }
  frame(pose, i, j) {
    const { kind, k, w, h } = this,
      px = art(
        w,
        h,
        (x) => {
          x.scale(k, k);
          kind.draw(x, pose, k);
        },
        kind.ONLY,
      );
    return { i: Math.round(i), j: Math.round(j), px };
  }
  // the threads this figure covers now and will cover next
  get box() {
    const all = [this.now, this.next].filter(Boolean);
    if (!all.length) return null;
    const i = Math.min(...all.map((f) => f.i)),
      j = Math.min(...all.map((f) => f.j));
    return {
      i,
      j,
      w: Math.max(...all.map((f) => f.i)) + this.w - i,
      h: Math.max(...all.map((f) => f.j)) + this.h - j,
    };
  }
  // is there a thread of it here?
  over(i, j) {
    const f = this.now,
      a = i - (f?.i ?? 0),
      b = j - (f?.j ?? 0);
    return !!f && a >= 0 && a < this.w && b >= 0 && b < this.h && f.px[b * this.w + a] !== EMPTY;
  }
  lay(out, i0, j0, w, h, nx) {
    const b = this.box;
    if (!b) return;
    for (let j = Math.max(j0, b.j); j < Math.min(j0 + h, b.j + b.h); j++) {
      const f = this.next && j < b.j + this.row ? this.next : this.now;
      if (!f || f.gone || j < f.j || j >= f.j + this.h) continue;
      for (let i = Math.max(i0, f.i, 0); i < Math.min(i0 + w, f.i + this.w, nx); i++) {
        const c = f.px[(j - f.j) * this.w + i - f.i];
        if (c === EMPTY) continue;
        const k = ((j - j0) * w + i - i0) * 4;
        out[k + 1] = c;
        if (SOLID.has(c)) out[k] = c; // dark glass and bright eyes: the warp is dyed there too
        out[k + 2] = rare(i, j) ? 255 : 0;
        out[k + 3] = 0;
      }
    }
  }
}

export class Figures {
  constructor(w) {
    this.w = w;
    this.all = [];
    this.patch = new Uint8Array(0);
  }
  add(kind, k, top = false) {
    const f = new Figure(kind, k, top);
    this.all.push(f);
    return f;
  }
  clear() {
    this.all = [];
    this.patch = new Uint8Array(0);
  }
  // the next pose, with its top left corner at i, j; no pose: the figure leaves. `now`: all of it at once, for whoever is running
  pose(f, pose, i, j, now = this.w.calm) {
    this.#finish(f);
    f.next = pose ? f.frame(pose, i, j) : { i: f.now?.i ?? 0, j: f.now?.j ?? 0, px: f.now?.px, gone: true };
    f.row = 0;
    if (now) this.#finish(f);
  }
  step(dt) {
    for (const f of this.all) if (f.next) this.#on(f, Math.ceil((f.box.h * dt) / LAY));
  }
  #on(f, rows) {
    const b = f.box,
      from = f.row;
    f.row = Math.min(b.h, from + rows);
    this.send(b.i, b.j + from, b.w, f.row - from);
    if (f.row < b.h) return;
    f.now = f.next.gone ? null : f.next;
    f.next = null;
  }
  #finish(f) {
    if (f.next) this.#on(f, 1e4);
  }
  // spins these crossings again
  send(i, j, wide, high) {
    const { D, spinner } = this.w,
      a = Math.max(0, Math.floor(i)),
      b = Math.max(0, Math.floor(j)),
      w = Math.min(D.nx, Math.ceil(i + wide)) - a,
      h = Math.min(D.ny, Math.ceil(j + high)) - b;
    if (w <= 0 || h <= 0) return;
    // texSubImage2D copies the strip before returning. Reuse it through
    // all the poses of the two figures, even while a tear is mended.
    const n = w * h * 4;
    if (this.patch.length < n) this.patch = new Uint8Array(n);
    spinner.change(a, b, w, h, this.compose(a, b, w, h, false, this.patch));
  }
  // the cloth with everything that is on it. `plain`: without what has been torn, and without whoever is mending it
  compose(i0, j0, w, h, plain = false, out = new Uint8Array(w * h * 4)) {
    const { D, mend } = this.w,
      lay = (top) => this.all.forEach((f) => (f.top || !mend.torn) === top && f.lay(out, i0, j0, w, h, D.nx));
    for (let j = 0; j < h; j++) {
      const k = ((j0 + j) * D.nx + i0) * 4;
      out.set(D.a.subarray(k, k + w * 4), j * w * 4);
    }
    if (plain) {
      for (const f of this.all) if (!f.top) f.lay(out, i0, j0, w, h, D.nx);
      return out;
    }
    lay(false);
    mend.over(out, i0, j0, w, h);
    lay(true);
    return out;
  }
}
