/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one that is not a watch part.
import * as T from '../kit/three.min.js';
import { bomb } from '../kit/studio.js';
import { M } from '../finish.js';
import { BOMB } from './where.js';
export function stranger(add) {
  /* what the others missed: BOMB is not a watch part */
  {
    const k = bomb({ fine: 0.9 }),
      s = 1.55,
      mk = (g, mat, name) => {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        m.name = name;
        return m;
      },
      p = add('bomb', k.body.scale(s, s, s), M.black(), [...BOMB, 0.05], -27, { out: [9, -23] });
    for (const [n, mat] of [
      ['cap', M.grey()],
      ['fuse', M.ivory()],
      ['star', M.ivory()],
      ['crack', M.ivory()],
    ]) {
      const m = mk(k[n].scale(s, s, s), mat, n);
      m.userData.part = p;
      p.mesh.add(m);
    }
    p.end = k.end.multiplyScalar(s);
    p.r = 3;
  }
}
