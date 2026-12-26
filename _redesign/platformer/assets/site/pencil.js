/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big pencil on the desk is yours: it follows your pointer.
import { state } from './state.js';
import * as T from './kit/three.min.js';

import { V } from './kit/geo.js';
import './pen.js';
import { still } from './page.js';
import { scene, cam, D, Z, marks, G } from './stage.js';
import { W, H, vw } from './view.js';
import { A } from './runner.js';
const { abs, min, hypot } = Math;

/* the pencil in your hand */
const pencil = new T.Group(),
  body = new T.Mesh(D.pencil(15.5), D.M);
body.castShadow = body.receiveShadow = true;
pencil.add(body);
scene.add(pencil);
export const up = V(0, 1, 0),
  hold = new T.Quaternion().setFromUnitVectors(up, V(0.52, -0.5, 0.69).normalize()),
  lie = new T.Quaternion().setFromUnitVectors(up, V(0.985, -0.17, 0.02).normalize()),
  pq = lie.clone(),
  P = { x: 0, y: 0, z: 0, k: 0 };
/* the pointer is the pencil */
export const M = { x: 0, y: 0, in: 0, down: null, moved: -99 },
  ray = new T.Raycaster(),
  flat = (x, y, z) => {
    ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, cam);
    const o = ray.ray.origin,
      d = ray.ray.direction,
      k = (z - o.z) / d.z;
    return [o.x + d.x * k, o.y + d.y * k];
  };
export const hand = (dt) => {
  const z = Z[A.i].z;
  let on = 0,
    tx = P.x,
    ty = P.y,
    tz = 0;
  if (M.in && G.time - M.moved < 4 && !M.overText) {
    [tx, ty] = flat(M.x, M.y, z);
    on = 1;
    tz = M.down?.d ? 0 : 0.5;
  }
  const rest = Z[Math.round(state.fc)].rest || [
    Z[Math.round(state.fc)].cx + vw * 0.16,
    Z[Math.round(state.fc)].cy - (vw / cam.aspect) * 0.5 + 0.7,
  ];
  if (!on) {
    [tx, ty] = rest;
  }
  if (still) {
    P.x = tx;
    P.y = ty;
    P.k = on;
  }
  const far = hypot(tx - P.x, ty - P.y),
    k = 1 - Math.exp(-dt * (on ? (M.down?.d ? 60 : 22) : 5));
  P.x += (tx - P.x) * k;
  P.y += (ty - P.y) * k;
  P.k += (on - P.k) * (1 - Math.exp(-dt * 9));
  P.z += ((on ? tz : 0.36 + min(3, far * 0.4)) - P.z) * (still ? 1 : 1 - Math.exp(-dt * 14));
  pq.copy(lie).slerp(hold, P.k);
  pencil.quaternion.copy(pq);
  pencil.position.set(P.x, P.y, z + P.z);
};
// what every part of the desk draws anew at every step
export const net = () => {
  marks.clear();
  for (const z of Z) if (abs(z.i - state.fc) < 1.05) z.marks2?.(marks, G);
};
