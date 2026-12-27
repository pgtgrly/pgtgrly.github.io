/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pencil resting in the margin. Each tap casts a ray through the desk.
import { state } from './state.js';
import * as T from './kit/three.min.js';

import { V } from './kit/geo.js';
import './pen.js';
import { scene, cam, D, Z, marks, G } from './stage.js';
import { W, H, vw } from './view.js';
const { abs } = Math;
const pencil = new T.Group(),
  body = new T.Mesh(D.pencil(15.5), D.M);
body.castShadow = body.receiveShadow = true;
pencil.add(body);
scene.add(pencil);
pencil.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.99, -0.12, 0.02).normalize());
const ray = new T.Raycaster();
export const flat = (x, y, z) => {
  ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, cam);
  const o = ray.ray.origin,
    d = ray.ray.direction,
    k = (z - o.z) / d.z;
  return [o.x + d.x * k, o.y + d.y * k];
};
export const hand = () => {
  const i = Math.round(state.fc),
    zone = Z[i];
  const [x, y] = zone.rest || [zone.cx + vw * 0.25, zone.cy - (vw / cam.aspect) * 0.5 + 0.7];
  pencil.position.set(x, y, zone.z + 0.36);
  pencil.visible = abs(i - state.fc) < 0.48;
};
// what every part of the desk draws anew at every step
export const net = () => {
  marks.clear();
  for (const z of Z) if (abs(z.i - state.fc) < 1.05) z.marks2?.(marks, G);
};
