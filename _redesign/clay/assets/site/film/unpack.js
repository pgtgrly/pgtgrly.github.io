/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What came from the workshop, as pieces that can be drawn.
import * as T from '../kit/three.min.js';
import { stuff, LAYER } from './stuff.js';

const geometry = ({ at, N, uv, index }) => {
  const g = new T.BufferGeometry(),
    n = new T.InterleavedBuffer(N, 4);
  g.setAttribute('position', new T.BufferAttribute(at, 3));
  g.setAttribute('normal', new T.InterleavedBufferAttribute(n, 3, 0, true));
  g.setAttribute('fold', new T.InterleavedBufferAttribute(n, 1, 3, true));
  if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  if (index) g.setIndex(new T.BufferAttribute(index, 1));
  return g;
};

export const layer = (o, name) =>
  o.traverse((c) => c.layers.set(c.userData.ghost ? LAYER.ghost : LAYER[name]));

export function unpack({ nodes, shapes }) {
  const geos = shapes.map(geometry),
    all = [];
  for (const n of nodes) {
    let o;
    if (n.many) {
      o = new T.InstancedMesh(geos[n.shape], stuff(n.spec), n.many.at.length / 16);
      o.instanceMatrix = new T.InstancedBufferAttribute(n.many.at, 16);
      if (n.many.hue) o.instanceColor = new T.InstancedBufferAttribute(n.many.hue, 3);
    } else if (n.shape !== undefined) o = new T.Mesh(geos[n.shape], stuff(n.spec));
    else o = new T.Group();
    o.name = n.name;
    o.position.fromArray(n.at);
    o.quaternion.fromArray(n.turn);
    o.scale.fromArray(n.size);
    o.visible = !n.off;
    o.userData = { spec: n.spec, ghost: n.ghost, live: n.live };
    o.layers.set(n.ghost ? LAYER.ghost : LAYER.still);
    all.push(o);
    if (n.up >= 0) all[n.up].add(o);
  }
  for (const o of all) if (o.userData.live) layer(o, 'live');
  all[0].userData.all = all;
  return all[0];
}
// the same set modelled more finely: only the shapes change, wherever everything is by now
export function refine(root, { nodes, shapes }) {
  const geos = shapes.map(geometry),
    { all } = root.userData,
    old = new Set();
  nodes.forEach((n, i) => {
    if (n.shape === undefined) return;
    old.add(all[i].geometry);
    all[i].geometry = geos[n.shape];
    if (all[i].isInstancedMesh) all[i].boundingSphere = null;
  });
  for (const g of old) g.dispose();
  return root;
}
// a set that has been and gone gives its room back
export function scrap(root) {
  root.userData.discarded = true;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    if (o.isInstancedMesh) o.dispose();
    o.material.uniforms.card?.value?.dispose();
    if (!o.userData.own) return;
    o.material.userData.met?.dispose();
    o.material.dispose();
  });
}
