/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A drawing that is made again many times a second: flat shapes of powder and lines of flour, gathered first and poured at one go.
import * as T from '../kit/three.min.js';
import { stroke } from '../floor/flour.js';
import { flour } from '../stage.js';
import { WHITE } from '../page.js';

// A sketch is stamped into the floor immediately. One pair of attributes
// therefore serves both bodies and the ring, however often they move.
let triangles;
function sheetFor({ v, c }) {
  const n = v.length / 2;
  if (!triangles || n > triangles.attributes.position.count) {
    triangles?.dispose();
    triangles = new T.BufferGeometry();
    triangles.boundingSphere = new T.Sphere();
    const size = 2 ** Math.ceil(Math.log2(Math.max(256, n)));
    for (const [key, k] of [
      ['position', 2],
      ['color', 3],
    ]) {
      const attr = new T.BufferAttribute(new Float32Array(size * k), k);
      triangles.setAttribute(key, attr.setUsage(T.DynamicDrawUsage));
    }
  }
  const { position, color } = triangles.attributes;
  position.array.set(v);
  color.array.set(c);
  for (const a of [position, color]) {
    a.clearUpdateRanges();
    a.addUpdateRange(0, n * a.itemSize);
    a.needsUpdate = true;
  }
  return triangles;
}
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
      last.c.push(c[0], c[1], c[2], c[0], c[1], c[2], c[0], c[1], c[2]);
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
        const g = sheetFor(j),
          n = j.v.length / 2;
        flour.clearShape(g, this.now, n);
        for (let i = 0; i < 2; i++) flour.tint(g, 0, n, this.now, 0.985);
      } else {
        const s = stroke(j.p);
        flour.run(s.g, 0, s.n - 1, s.box, { w: j.w, seed: j.seed, c: j.col });
      }
    }
    flour.only = null;
    const m = 0.03;
    this.box = [this.now[0] - m, this.now[1] - m, this.now[2] + m, this.now[3] + m];
    this.clear();
  }
}
