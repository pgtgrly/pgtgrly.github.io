/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes that carry what they are made of: which ink, how light, what kind of mark, which page of words.
import * as T from '../kit/three.min.js';
import { KIND as K } from '../letters/kinds.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) =>
  new T.Matrix4().compose(
    V(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
    Array.isArray(s) ? V(...s) : V(s, s, s),
  );
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export const lump = (r, detail = 2) => new T.IcosahedronGeometry(r, detail);
export const can = (top, foot, h, n = 12) => new T.CylinderGeometry(top, foot, h, n);
export const cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n);

const PLAINLY = { ink: 0, tone: 0.8, kind: K.words, page: 0, id: 0, flat: 1, sway: 0, rune: 0 };
const buffer = (list, size) => new T.BufferAttribute(new Float32Array(list), size);
let made = 0;

export class Mould {
  constructor() {
    this.P = [];
    this.N = [];
    this.A = [];
    this.B = [];
  }
  // a shape, where it goes, and what it is made of. id: surfaces with different ones get a line between them
  put(g, m, what = {}) {
    const { ink, tone, kind, page, id, flat, sway, rune } = { ...PLAINLY, ...what };
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.normal) g.computeVertexNormals();
    const { position, normal } = g.attributes;
    const v = V();
    const turn = new T.Matrix3();
    if (m) turn.getNormalMatrix(m);
    const own = (id || ++made) % 211;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      if (m) v.applyMatrix4(m);
      this.P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i);
      if (m) v.applyMatrix3(turn).normalize();
      this.N.push(v.x, v.y, v.z);
      this.A.push(ink, tone, kind, page);
      this.B.push(own, flat, sway, rune);
    }
    return this;
  }
  quad(a, b, c, d, what) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', buffer([...a, ...b, ...c, ...a, ...c, ...d], 3));
    g.computeVertexNormals();
    return this.put(g, null, what);
  }
  ball(size, x, y, z, what, rx = 0) {
    return this.put(new T.SphereGeometry(1, 12, 9), M(x, y, z, 0, rx, 0, size), { flat: 0, ...what });
  }
  mesh(material) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', buffer(this.P, 3));
    g.setAttribute('normal', buffer(this.N, 3));
    g.setAttribute('aA', buffer(this.A, 4));
    g.setAttribute('aB', buffer(this.B, 4));
    const o = new T.Mesh(g, material);
    o.frustumCulled = false;
    return o;
  }
}
