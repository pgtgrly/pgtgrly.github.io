/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bigger things stand in numbered places along the road. When you pass one it is used again further on.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { LOOP, rise, roadX, roadY } from './shape.js';

const NEAR = 48; // metres; what stands further on may be drawn with fewer leaves

/* meshes: for each kind of thing the meshes it is made of. far: the same again, plainer, for those a long way off */
export class Row {
  constructor(meshes, step, count, spot, far = []) {
    Object.assign(this, { meshes: [...meshes, ...far], kinds: meshes.length, step, count, spot, last: -1 });
    this.plain = far.length;
    // any one kind may come up at every place: without room for that many, the graphics card draws none of them
    for (const o of this.meshes.flat())
      if (o.instanceMatrix.count < count)
        o.instanceMatrix = new T.InstancedBufferAttribute(new Float32Array(count * 16), 16);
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
        i = (which % this.kinds) + (this.plain && k * this.step - 14 > NEAR ? this.kinds : 0),
        m = this.meshes[i],
        n = cnt[i]++,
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
