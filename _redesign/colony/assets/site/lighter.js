/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fewer triangles where nobody can tell: one shape kept at several levels of detail, and big shapes cut into pieces so that what is off screen isn't drawn.
import * as T from './kit/three.min.js';

// the same thing at several levels of detail, finest first, in one geometry; "spans" says which run of the index is which
export function levels(shapes, g = new T.BufferGeometry()) {
  const first = shapes[0].attributes;
  for (const k in first) {
    const size = first[k].itemSize,
      all = new Float32Array(shapes.reduce((n, s) => n + s.attributes[k].count * size, 0));
    let at = 0;
    for (const s of shapes) {
      all.set(s.attributes[k].array, at);
      at += s.attributes[k].count * size;
    }
    g.setAttribute(k, new T.BufferAttribute(all, size));
  }
  // The vertex count tells us the index width up front. Fill the final
  // allocation directly instead of growing a JS list and copying it.
  const Index = g.attributes.position.count >= 65535 ? Uint32Array : Uint16Array;
  const count = (s) => (s.index ? s.index.count : s.attributes.position.count);
  const I = new Index(shapes.reduce((n, s) => n + count(s), 0));
  g.spans = [];
  let from = 0,
    at = 0;
  for (const s of shapes) {
    const n = count(s);
    g.spans.push([at, n]);
    const input = s.index?.array;
    for (let i = 0; i < n; i++) I[at++] = from + (input ? input[i] : i);
    from += s.attributes.position.count;
  }
  g.setIndex(new T.BufferAttribute(I, 1));
  return g;
}
// draw this mesh at level m.level, and its shadow at the plainest one
export function thrifty(m, level = 0) {
  m.level = level;
  m.onBeforeRender = () => m.geometry.setDrawRange(...m.geometry.spans[m.level]);
  m.onBeforeShadow = () =>
    m.geometry.setDrawRange(...m.geometry.spans[m.shade ?? m.geometry.spans.length - 1]);
  return m;
}
// one big mesh as several, by squares of the given size: each is left out when the camera, or the light, can't see it
export function pieces(g, size, make) {
  const P = g.attributes.position,
    I = g.index.array,
    bins = new Map();
  for (let i = 0; i < I.length; i += 3) {
    const k = Math.floor(P.getX(I[i]) / size) + '_' + Math.floor(P.getY(I[i]) / size);
    (bins.get(k) || bins.set(k, []).get(k)).push(I[i], I[i + 1], I[i + 2]);
  }
  const Index = P.count >= 65535 ? Uint32Array : Uint16Array;
  return [...bins.values()].map((list) => {
    const h = new T.BufferGeometry(),
      box = new T.Box3(),
      v = new T.Vector3();
    for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
    h.setIndex(new T.BufferAttribute(new Index(list), 1));
    for (const n of list) box.expandByPoint(v.fromBufferAttribute(P, n));
    h.boundingBox = box;
    h.boundingSphere = box.getBoundingSphere(new T.Sphere());
    return make(h);
  });
}
