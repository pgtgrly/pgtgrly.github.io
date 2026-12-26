/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where on an animal somebody is touching.
import { V3 } from '../coat.js';
import { FORMS } from '../forms/index.js';
import { berth } from '../forms/box.js';

const A = V3();
const trace = (F, o, d, map) => {
  let t = 0;
  for (let i = 0; i < 90; i++) {
    A.copy(o).addScaledVector(d, t);
    const p = map ? map(A) : A,
      h = F(p.x, p.y, p.z);
    if (h < 0.012) return p.clone();
    t += Math.max(h, 0.01) * 0.92;
    if (t > 40) return null;
  }
  return null;
};
export function touch(who, o, d) {
  // o, d: a ray where the animal stands
  if (who.rest) {
    const t = -o.z / d.z;
    return who.rest(V3(o.x + d.x * t, o.y + d.y * t, 0));
  }
  const F = who.f || FORMS[who.constructor.form].f;
  o = o.clone();
  d = d.clone();
  if (who.turn) {
    const c = Math.cos(-who.face),
      s = Math.sin(-who.face),
      R = (v) => {
        const x = v.x * c + v.z * s,
          z = -v.x * s + v.z * c;
        v.x = x;
        v.z = z;
        return v;
      };
    R(o);
    R(d);
  }
  // jump to just outside the box the animal fits in
  o.addScaledVector(d, Math.max(0, (o.z - 3.2) / -d.z));
  if (who.fish) {
    const n = who.fish.length;
    for (const [i, q] of who.fish.entries()) {
      const h = trace(F, V3((o.x - q.x) / who.size + berth(i, n), (o.y - q.y) / who.size, o.z / who.size), d);
      if (h && Math.abs(h.x - berth(i, n)) < 1.45) return h;
    }
    return null;
  }
  return trace(F, o, d);
}
