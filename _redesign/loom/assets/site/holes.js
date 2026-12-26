/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Snip a thread and the weft lets go. The hole runs, and then somebody comes to darn it in gold.
import { PAL } from './draft.js';
import { clamp } from './kit/shape.js';

const MANY = 6;

export class Holes {
  constructor(w) {
    this.w = w;
    this.all = Array.from({ length: MANY }, () => ({ x: 0, y: 0, a: 0, h: 5, state: '', t: 0 }));
    this.list = new Float32Array(MANY * 4); // for the shaders: x, y, how wide (below 0: darned), how high
    this.next = 0;
    this.call = []; // holes that wait for somebody to darn them
  }
  colour(x, y) {
    const { D, pitch } = this.w,
      i = clamp((x / pitch) | 0, 0, D.nx - 1),
      j = clamp((y / pitch) | 0, 0, D.ny - 1),
      k = D.a[(j * D.nx + i) * 4 + 1] * 4;
    return [PAL[k], PAL[k + 1], PAL[k + 2]].map((v) => Math.sqrt(v) * 0.85);
  }
  // x, y on the page
  snip(x, y) {
    const { w } = this,
      { air, spinner, Y, W } = w,
      { r } = air,
      o = this.all[this.next++ % MANY];
    if (o.a) spinner.dirty.push([o.x - 230, o.y - 60, o.x + 230, o.y + 60]);
    this.call = this.call.filter((q) => q !== o);
    Object.assign(o, { x, y, a: 0.01, h: 6.5 + r() * 4, state: 'runs', t: 0 });
    o.max = (w.phone ? 13 : 19) + r() * 9;
    const c = this.colour(x, y);
    for (let i = 0; i < 16; i++)
      air.bit(
        x + (r() - 0.5) * 60,
        y - Y + (r() - 0.5) * 18,
        (r() - 0.5) * 160,
        -40 - r() * 120,
        5 + r() * 22,
        c,
        1.6 + r(),
      );
    air.push(x, y - Y, 60, 26);
    w.sound.play('snip', { pan: (x / W - 0.5) * 1.4 });
    if (w.calm) this.darn(o);
    return o;
  }
  darn(o) {
    o.a = -(o.max + 1.5);
    o.state = '';
    this.#again(o, o.max + 2);
  }
  #again(o, wide) {
    const { pitch, spinner } = this.w,
      w = wide * pitch * 1.6 + 12;
    spinner.dirty.push([o.x - w, o.y - o.h * pitch - 12, o.x + w, o.y + o.h * pitch + 12]);
  }
  step(dt) {
    const { pitch } = this.w;
    this.all.forEach((o, i) => {
      if (o.state === 'runs') {
        o.t += dt;
        const was = o.a;
        o.a = o.max * (1 - Math.exp(-o.t * 3.2));
        if (o.a - was > 0.15) this.#again(o, o.a);
        if (o.t > 1.6) {
          o.state = 'waits';
          this.call.push(o);
        }
      }
      this.list.set([o.x / pitch, o.y / pitch, o.a, o.h], i * 4);
    });
  }
  clear() {
    for (const o of this.all) Object.assign(o, { a: 0, state: '' });
    this.call = [];
    this.list.fill(0);
  }
}
