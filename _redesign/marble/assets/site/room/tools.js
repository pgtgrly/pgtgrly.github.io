/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Putting things in the room: a mesh, a solid for loose marbles to bounce off, a rod from one place to another.
import { V, can, mesh } from '../kit/geo.js';

export function tools(w, mats) {
  const X = V(),
    A = V(),
    UP = V(0, 1, 0);
  const put = (g, m, o) => {
    const k = mesh(g, m, o);
    w.scene.add(k);
    return k;
  };
  const solid = (x, y, z, a, b, c) =>
    w.boxes.push([x - a / 2, y - b / 2, z - c / 2, x + a / 2, y + b / 2, z + c / 2]);
  const rod = (a, b, r = 0.07, m = mats.brass) => {
    X.set(...b).sub(A.set(...a));
    const L = X.length(),
      g = can(r, r, L, 8);
    g.translate(0, L / 2, 0);
    const k = put(g, m);
    k.position.set(...a);
    k.quaternion.setFromUnitVectors(UP, X.normalize());
    return k;
  };
  return { put, solid, rod, ...mats };
}
