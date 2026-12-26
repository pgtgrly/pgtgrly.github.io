/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whatever is built goes into a bag first: pieces sorted by material, each in its own place, and joined at the end.
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';
import { ways } from './sight.js';

const size = (list = []) => list.reduce((n, g) => n + (g.index?.count ?? g.attributes.position.count), 0);

// the pieces of one material as one shape, with where the close version and the plain one are in it
export function pack({ near, all, far }) {
  const [n, a, f] = [near, all, far].map(size);
  return [join([near, all, far]), [0, n + a], [n, a + f]];
}
export class Bag {
  constructor(m = new T.Matrix4(), lists = {}, when = 'all', seen = true) {
    Object.assign(this, { m, lists, when, seen });
  }
  in(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    const k = Array.isArray(s) ? V(...s) : V(s, s, s);
    return new Bag(
      this.m
        .clone()
        .multiply(
          new T.Matrix4().compose(
            V(x, y, z),
            new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
            k,
          ),
        ),
      this.lists,
      this.when,
      this.seen,
    );
  }
  // for pieces that are only there when you stand close, and for what takes their place from further off, in shadows and in the water
  get near() {
    return new Bag(this.m, this.lists, this.seen ? 'near' : 'never', this.seen);
  }
  get far() {
    return new Bag(this.m, this.lists, this.seen ? 'far' : 'all', this.seen);
  }
  // for a side that is always turned away from you: nothing on it is ever close
  get hind() {
    return new Bag(this.m, this.lists, this.when, false);
  }
  put(mat, ...gs) {
    if (this.when === 'never') return this;
    const l = (this.lists[mat] ||= { near: [], all: [], far: [] })[this.when];
    for (const g of gs.flat(9)) if (g) l.push(g.clone().applyMatrix4(this.m));
    return this;
  }
  pair(mat, near, far) {
    this.near.put(mat, near);
    return this.far.put(mat, far);
  }
  // one mesh for each material. reach: how close you have to be to see the small pieces, in metres
  all(M, parent, reach) {
    const out = [];
    for (const k in this.lists) {
      const [g, close, plain] = pack(this.lists[k]),
        o = new T.Mesh(g, M[k]);
      o.castShadow = o.receiveShadow = true;
      o.name = k;
      parent.add(o);
      ways(o, { close, plain, reach });
      out.push(o);
    }
    this.lists = {};
    return out;
  }
}
