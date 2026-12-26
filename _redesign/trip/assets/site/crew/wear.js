/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dresses a puppet's joints in the room's own materials, so that whatever happens to the room happens to them too.
import * as T from '../kit/three.min.js';
import { join } from '../kit/geo.js';
import { skin } from '../skin.js';
import { guests } from '../stage.js';

// wear(joint, 'gloss', [pieces]): one mesh, which casts a shadow like the furniture
export function wear(joint, mat, pieces) {
  const m = new T.Mesh(join([pieces]), skin(mat, { own: 1 }));
  m.lit = m.material;
  m.frustumCulled = false; // the room bends, so where a thing was says nothing about where it is seen
  m.casts = true;
  m.name = mat;
  joint.add(m);
  guests.push(m);
  return m;
}
// Corduroy that runs from front to back: every rib has a number, counted along the cloth from the middle of the top
export function cord(g, top) {
  const p = g.attributes.position,
    uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    uv[i * 2] = Math.sign(x || 1) * (Math.abs(x) + (top - p.getY(i)));
    uv[i * 2 + 1] = p.getZ(i);
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}
