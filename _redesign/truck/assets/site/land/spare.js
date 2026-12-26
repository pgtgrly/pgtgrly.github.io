/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fewer triangles where nobody would see them: a shape without its empty ones, and a leaf in two pieces for trees further on.
import * as T from '../kit/three.min.js';

// takes out triangles that have no size, as at the two ends of every leaf
export function lean(g) {
  const p = g.attributes.position;
  const [a, b, c] = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const kept = [];
  for (let i = 0; i < g.index.count; i += 3) {
    const t = [0, 1, 2].map((k) => g.index.getX(i + k));
    a.fromBufferAttribute(p, t[0]);
    b.fromBufferAttribute(p, t[1]).sub(a);
    c.fromBufferAttribute(p, t[2]).sub(a);
    if (b.cross(c).lengthSq() > 1e-14) kept.push(...t);
  }
  g.setIndex(kept);
  return g;
}
// as wide and as long as leaf(wide, long) in kit/nature.js
export function farLeaf(wide, long) {
  const g = new T.BufferGeometry();
  const k = wide * 0.94;
  const at = [0, 0, 0, k, long * 0.5, 0, 0, long, long * -0.18, -k, long * 0.5, 0];
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0.5, 0, 1, 0.5, 0.5, 1, 0, 0.5], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}
/* one mesh with a full shape and a plain one behind it: the shadow is drawn with the plain one */
export function plainShadow(mesh, full, plain) {
  const draw = (from, n) => mesh.geometry.setDrawRange(from, n);
  mesh.castShadow = true;
  mesh.onBeforeShadow = () => draw(full, plain);
  mesh.onAfterShadow = () => draw(0, full);
  draw(0, full);
  return mesh;
}
