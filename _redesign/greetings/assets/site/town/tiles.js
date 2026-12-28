/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wide sheet cut into squares that share their points. A square nobody looks at isn't drawn.
import * as T from '../kit/three.min.js';

// g: the points. squares: for each of them the corners of its triangles
export function tiles(g, squares, material) {
  const group = new T.Group(),
    P = g.attributes.position,
    Index = P.count < 65536 ? Uint16Array : Uint32Array,
    v = new T.Vector3();
  for (const list of squares) {
    if (!list?.length) continue;
    const one = new T.BufferGeometry(),
      box = new T.Box3();
    for (const [name, a] of Object.entries(g.attributes)) one.setAttribute(name, a);
    one.setIndex(new T.BufferAttribute(new Index(list), 1));
    for (const i of list) box.expandByPoint(v.fromBufferAttribute(P, i));
    one.boundingBox = box;
    one.boundingSphere = box.getBoundingSphere(new T.Sphere());
    group.add(new T.Mesh(one, material));
  }
  return group;
}
