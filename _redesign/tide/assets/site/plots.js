/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is planted by the thousand stands in nine plots. A plot out of sight isn't drawn, one far off has fewer sides, and its shadow fewer still.
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';

const SIDE = 54, // metres along a plot
  ACROSS = 3;

/* shapes: [near, far, shadow], or without the last for things that cast none. list: [x, y, z, turn, tilt, tilt, width, height] */
export function plots(w, shapes, list, material, depth) {
  const from = [],
    long = shapes.map((g) => g.index?.count ?? g.attributes.position.count);
  long.reduce((n, k, i) => ((from[i] = n), n + k), 0);
  const all = join(shapes),
    use = (i) => all.setDrawRange(from[i], long[i]),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    near = w.phone ? 34 : 50,
    lots = Array.from({ length: ACROSS * ACROSS }, () => []);
  const place = (v, mid) => Math.min(ACROSS - 1, Math.max(0, Math.floor((v - mid) / SIDE + ACROSS / 2)));
  for (const p of list) lots[place(p[0], 0) + ACROSS * place(p[2], -15)].push(p);
  return lots
    .filter((lot) => lot.length)
    .map((lot) => {
      const m = new T.InstancedMesh(all, material, lot.length),
        box = new T.Box3();
      lot.forEach((p, i) => {
        const at = V(p[0], p[1], p[2]);
        box.expandByPoint(at);
        m.setMatrixAt(i, M.compose(at, Q.setFromEuler(E.set(p[4], p[3], p[5])), V(p[6], p[7], p[6])));
      });
      m.boundingSphere = box.getBoundingSphere(new T.Sphere());
      m.boundingSphere.radius += 12; // they are tall, and now and then they shoot up
      m.castShadow = shapes.length > 2;
      m.receiveShadow = true;
      if (depth) m.customDepthMaterial = depth;
      m.onBeforeRender = (r, scene, cam) => use(box.distanceToPoint(cam.position) < near ? 0 : 1);
      m.onBeforeShadow = () => use(2);
      w.scene.add(m);
      return m;
    });
}
