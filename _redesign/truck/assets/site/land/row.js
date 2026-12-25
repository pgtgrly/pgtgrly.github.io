// Bigger things stand in numbered places along the road. When you pass one it is used again further on.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { LOOP, rise, roadX, roadY } from './shape.js';

export class Row {
  constructor(meshes, step, count, spot) {
    Object.assign(this, { meshes, step, count, spot, from: null, last: -1 });
  }
  run(S) {
    const a = Math.floor((S - 14) / this.step);
    if (a === this.last) return;
    this.last = a;
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      p = V(),
      z = V();
    const cnt = this.meshes.map(() => 0);
    for (let k = 0; k < this.count; k++) {
      const j = a + k,
        r = rng(((j % Math.round(LOOP / this.step)) + 999) * 7919),
        s = this.spot(j * this.step, r, j);
      if (!s) continue;
      const [ds, l, size, ry = 0, dy = 0, which = 0, lean = 0] = s,
        m = this.meshes[which % this.meshes.length],
        n = cnt[which % this.meshes.length]++,
        S1 = j * this.step + ds;
      p.set(roadX(S1) + l, roadY(S1) + rise(S1, l) + dy, -S1);
      M.compose(p, q.setFromEuler(e.set(0, ry, lean)), z.set(size, size, size));
      for (const o of m) o.setMatrixAt(n, M);
    }
    this.meshes.forEach((m, i) =>
      m.forEach((o) => {
        o.count = cnt[i];
        o.instanceMatrix.needsUpdate = true;
      }),
    );
  }
}
