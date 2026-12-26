/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky, the sea and the ground: what is there before anything is built.
import * as T from '../kit/three.min.js';
import { grid, ground, offPath } from './ground.js';
import { V } from './mould.js';

const ACROSS = 150;
const ALONG = 190;

const attribute = (list, size) => new T.BufferAttribute(new Float32Array(list), size);

function sky(material) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', attribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const o = new T.Mesh(g, material);
  o.renderOrder = -9;
  return o;
}
function sea(material) {
  const g = new T.PlaneGeometry(1300, 1100, 1, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(390, 0, -100);
  return new T.Mesh(g, material);
}
function land(material) {
  const [P, N, A, B, I] = [[], [], [], [], []];
  const e = 0.6;
  for (let j = 0; j <= ALONG; j++)
    for (let i = 0; i <= ACROSS; i++) {
      const x = grid.x(i / ACROSS);
      const z = grid.z(j / ALONG);
      P.push(x, ground(x, z), z);
      const n = V(
        ground(x - e, z) - ground(x + e, z),
        2 * e,
        ground(x, z - e) - ground(x, z + e),
      ).normalize();
      N.push(n.x, n.y, n.z);
      const trodden = offPath(x, z) < 2.3 || Math.hypot(x - 7, z + 136) < 15; // the path, and the square by the water
      A.push(trodden ? 1 : 0, 0.86, 3, 0);
      B.push(212, 0, 0, 0);
      if (i === ACROSS || j === ALONG) continue;
      const a = j * (ACROSS + 1) + i;
      const b = a + ACROSS + 1;
      I.push(a, a + 1, b + 1, a, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', attribute(P, 3));
  g.setAttribute('normal', attribute(N, 3));
  g.setAttribute('aA', attribute(A, 4));
  g.setAttribute('aB', attribute(B, 4));
  g.setIndex(I);
  return new T.Mesh(g, material);
}

export function country(materials) {
  const above = [sky(materials.sky), sea(materials.sea)];
  for (const o of above) o.layers.set(1); // they throw no shadows
  return [...above, land(materials.land)];
}
