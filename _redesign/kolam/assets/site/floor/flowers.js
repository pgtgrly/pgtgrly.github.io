/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Marigolds, loose petals and garlands, and the list of everything that lies about in numbers.

// things that lie about in numbers are drawn together: each kind is made once, and put down again when the page is laid out anew
import { Many, paint, petal, painted, T, marigold, rng, TAU, V } from './things.js';
import { scene, solids } from '../stage.js';
export const kinds = [];
export const lots = (...what) => {
  const m = new Many(...what);
  scene.add(m.mesh);
  kinds.push(m);
  return m;
};
const petals = lots(paint(petal(), '#ff8a00', 0.6), painted({ side: T.DoubleSide, vary: 0.3 }), 1500);
const heads = lots(marigold(4), painted({ side: T.DoubleSide, vary: 0.18 }), 260);
let dice = rng(11);
export const R = () => dice(); // the same chances again for every window
export const fresh = () => {
  dice = rng(11);
  for (const m of kinds) m.clear();
};
// everything stands where it was put: the graphics card has to be told
export const placed = () => {
  for (const m of kinds) m.done();
};
export const flower = (x, z, r = 0.026) => {
    heads.put(x, r * 0.12, z, (R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3, r);
    solids.push([x, r * 0.3, z, r * 0.7]);
  },
  strew = (x, z, n, d, e = d * 0.8) => {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU,
        k = Math.sqrt(-2 * Math.log(R() + 1e-5)),
        px = x + Math.cos(a) * k * d,
        pz = z + Math.sin(a) * k * e,
        t = [(R() - 0.5) * 0.5, R() * TAU, (R() - 0.5) * 0.5, 0.013 + R() * 0.007];
      petals.put(px, 0.0015, pz, ...t);
    }
  };
// a garland lying on the floor
export const garland = (pts, r = 0.02, gap = 1.35) => {
  const c = new T.CatmullRomCurve3(pts.map((p) => V(p[0], 0, p[1]))),
    n = Math.round(c.getLength() / (r * gap));
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n);
    flower(p.x + (R() - 0.5) * r * 0.5, p.z + (R() - 0.5) * r * 0.5, r * (0.88 + R() * 0.24));
    solids.pop();
  }
};
