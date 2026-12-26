/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A drawing that is made again many times a second: flat shapes of powder and lines of flour, gathered first and poured at one go.
import * as T from '../kit/three.min.js';
import { strip } from '../floor/flour.js';
import { flour } from '../stage.js';
import { WHITE } from '../page.js';

export class Sketch {
  constructor() {
    this.box = null; // what the last drawing covered, in metres
    this.clear();
  }
  clear() {
    this.jobs = [];
    this.now = [1e9, 1e9, -1e9, -1e9];
  }
  #reach(x, z) {
    const b = this.now;
    if (x < b[0]) b[0] = x;
    if (z < b[1]) b[1] = z;
    if (x > b[2]) b[2] = x;
    if (z > b[3]) b[3] = z;
  }
  // a shape that can be seen whole from its middle. pts: [x, z, …] in metres; c: a colour, 0 to 1
  shape(pts, mid, c) {
    let last = this.jobs.at(-1);
    if (!last?.v) this.jobs.push((last = { v: [], c: [] }));
    for (let i = 0, n = pts.length; i < n; i += 2) {
      const j = (i + 2) % n;
      last.v.push(mid[0], mid[1], pts[i], pts[i + 1], pts[j], pts[j + 1]);
      last.c.push(...c, ...c, ...c);
      this.#reach(pts[i], pts[i + 1]);
    }
  }
  line(pts, w, { c = WHITE, closed = false, seed = 1 } = {}) {
    const p = closed ? [...pts, pts[0], pts[1]] : pts;
    for (let i = 0; i < p.length; i += 2) this.#reach(p[i], p[i + 1]);
    this.jobs.push({ p, w, col: c, seed });
  }
  // pour it on one sheet
  pour(sheet) {
    flour.only = sheet;
    for (const j of this.jobs) {
      if (j.v) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(j.v), 2));
        g.setAttribute('color', new T.BufferAttribute(new Float32Array(j.c), 3));
        g.boundingSphere = new T.Sphere();
        flour.clearShape(g, this.now);
        for (let i = 0; i < 2; i++) flour.shape(g, this.now, 0.985); // twice, so that no stone shines through
        g.dispose();
      } else {
        const s = strip(j.p);
        flour.run(s.g, 0, s.n - 1, s.box, { w: j.w, seed: j.seed, c: j.col });
        s.g.dispose();
      }
    }
    flour.only = null;
    const m = 0.03;
    this.box = [this.now[0] - m, this.now[1] - m, this.now[2] + m, this.now[3] + m];
    this.clear();
  }
}
