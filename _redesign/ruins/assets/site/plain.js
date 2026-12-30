/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plain round the city, full of houses.
import * as T from './kit/three.min.js';
import { V } from './kit/geo.js';
import { EVERYWHERE, inSight, ways } from './sight.js';

/* one of each, far enough away to be simple, repeated all over the plain. Only the ones in view are drawn, and none that stands behind the gate */
export class Plain {
  // cut(kind): the shapes of one kind of house. unit: how long one step of their numbers is
  constructor(M, parent, r, spots, cut, unit) {
    Object.assign(this, { M, parent, cut, sets: {} });
    const fix = (x, y, z, a, s, k = 1) =>
      new T.Matrix4().compose(
        V(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler((r() - 0.5) * 0.03, a, (r() - 0.5) * 0.03)),
        V(s, s * k, s).multiplyScalar(unit),
      );
    for (const [kind, ...p] of spots)
      (this.sets[kind] ||= { all: [], os: [] }).all.push({ m: fix(...p), box: new T.Box3() });
  }
  *make() {
    for (const kind in this.sets) {
      const { all, os } = this.sets[kind],
        size = new T.Box3();
      for (const { m, g, close, plain } of this.cut(kind)) {
        const o = new T.InstancedMesh(g, this.M.far(m), all.length);
        size.union(g.boundingBox ?? (g.computeBoundingBox(), g.boundingBox));
        o.frustumCulled = false;
        o.receiveShadow = true;
        o.castShadow = false;
        o.name = 'city ' + kind + ' ' + m;
        all.forEach((e, i) => o.setMatrixAt(i, e.m));
        this.parent.add(ways(o, { close, plain, box: EVERYWHERE }));
        os.push(o);
      }
      for (const e of all) e.box.copy(size).applyMatrix4(e.m).min.y = -90; // the water shows them too, upside down
      yield;
    }
  }
  look(cam) {
    for (const k in this.sets) {
      const { all, os } = this.sets[k],
        seen = all.filter((e) => inSight(cam, e.box));
      for (const o of os) {
        seen.forEach((e, i) => o.setMatrixAt(i, e.m));
        o.count = seen.length;
        o.visible = seen.length > 0;
        o.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
