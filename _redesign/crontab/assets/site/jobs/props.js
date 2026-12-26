/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every room needs: paint, somewhere to put things, sparks and smoke.
import { paint, mesh } from '../kit/geo.js';
import { W0 } from '../clock/stuffs.js';
import { smooth } from '../kit/shape.js';
import { Sparks } from '../kit/nature.js';
import { w } from '../clock/page.js';
import { scene } from '../clock/workshop.js';

export const pt = (g, c, a = 0.5, b = 0) => paint(g, c, a, b);
export const prop = (R, g, m = W0) => {
  const k = mesh(g, m);
  R.g.add(k);
  return k;
};
export const S0 = (t, a, b) => smooth(a, b, t);
export const spark = new Sparks(w, 700, { gravity: -9, drag: 0.8, soft: 0.7 });
export const puff = new Sparks(w, 260, { glow: false, gravity: 0.5, drag: 2.6, soft: 0.95 });
scene.add(spark.mesh, puff.mesh);
