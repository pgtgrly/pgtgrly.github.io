/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Weaving the same rows a second time. What was there stays until the runner has passed with the thread, strip by strip, one way and then the other.
import { I } from './draft.js';

export class Mend {
  constructor(w) {
    this.w = w;
    this.old = null; // the rows as they were
    this.torn = false;
  }
  get on() {
    return !!this.old;
  }
  // rows from..to of the cloth: keep them as they look now. `high` is how many rows go with one run, `pace` threads a second
  begin({ from, to, high, pace, dir, torn = null }) {
    const { nx } = this.w.D;
    this.old = torn ? this.#tear(from, to, torn) : this.w.D.a.slice(from * nx * 4, to * nx * 4);
    Object.assign(this, { from, to, high, pace, dir, torn: !!torn, row: from, x: dir > 0 ? 0 : nx });
  }
  // the blast throws rows sideways and leaves the middle singed
  #tear(from, to, { x, y, wide, step, shift }) {
    const { D, figures } = this.w,
      { nx } = D,
      was = figures.compose(0, from, nx, to - from, true),
      out = was.slice();
    for (let j = 0; j < to - from; j++) {
      const slip = Math.round(Math.sin(j / step) * shift + (((j / step) | 0) % 3) * shift * 0.4);
      for (let i = 0; i < nx; i++) {
        const k = (j * nx + i) * 4,
          z = (j * nx + ((i + slip + nx) % nx)) * 4,
          d = Math.hypot(i - x, j + from - y) / wide;
        for (let c = 0; c < 4; c++) out[k + c] = was[z + c];
        if (d < 0.55 + 0.4 * Math.sin(i * 1.7) * Math.sin(j * 2.3) && (i * 7 + j * 5) % 3) {
          out[k + 1] = I.fuse;
          out[k + 3] = 1;
        }
      }
    }
    return out;
  }
  // lays the old threads over the new ones wherever nobody has been yet
  over(out, i0, j0, w, h) {
    if (!this.old) return;
    const { old, from, to, row, high, dir, x, torn } = this,
      { nx } = this.w.D;
    for (let j = 0; j < h; j++) {
      const at = j0 + j;
      if (at < from || at >= to) continue;
      const now = at >= row && at < row + high;
      for (let i = 0; i < w; i++) {
        const k = (j * w + i) * 4,
          passed = at < row || (now && (dir > 0 ? i0 + i < x : i0 + i >= x));
        if (passed) {
          if (torn) out[k + 3] = 0; // the fuse is a new one here, though the old one has burnt
          continue;
        }
        const z = ((at - from) * nx + i0 + i) * 4;
        for (let c = 0; c < 4; c++) out[k + c] = old[z + c];
      }
    }
  }
  // true when the last strip is done
  step(dt) {
    if (!this.old) return false;
    const { w, dir, pace, row, to } = this,
      { nx } = w.D,
      was = this.x;
    this.x = Math.max(0, Math.min(nx, was + dir * pace * dt));
    const high = Math.min(this.high, to - row);
    w.figures.send(Math.min(was, this.x), row, Math.abs(this.x - was), high);
    if (dir > 0 ? this.x < nx : this.x > 0) return false;
    this.row += this.high;
    this.dir = -dir;
    if (this.row < to) return false;
    this.end();
    return true;
  }
  // everything as it should be, at once
  end() {
    if (!this.old) return;
    const { from, to } = this,
      { D, figures } = this.w;
    this.old = null;
    this.torn = false;
    figures.send(0, from, D.nx, to - from);
  }
}
