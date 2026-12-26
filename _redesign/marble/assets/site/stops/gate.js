/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gate by the first letter: a brass lever that holds everybody up.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, mesh } from '../kit/geo.js';
import { STEP } from '../run/track.js';

export function gate(w, { brass, steel }) {
  const { M, scene, acts } = w,
    tr = M.track;
  const g = (w.gate = new T.Group()),
    q = tr.wires[0].q,
    i = q.findIndex((p) => p[1] < M.H * 0.82 && p[0] > M.left - 0.3),
    p = q[Math.max(i, 1)];
  g.position.set(p[0], p[1], 0.1);
  const arm = new T.Group();
  arm.add(
    mesh(at(can(0.09, 0.09, 2.4, 10), -1.2, 0, 0.3, 0, 0, Math.PI / 2), brass),
    mesh(
      at(ball(0.3, 20, 14), -2.5, 0, 0.3),
      new T.MeshPhysicalMaterial({ color: '#b01e14', roughness: 0.2, clearcoat: 1 }),
    ),
    mesh(at(box(0.16, 0.7, 0.6, 0.05), 0.02, 0, 0.1), brass),
  );
  g.add(arm, mesh(at(can(0.2, 0.2, 0.5, 16), -0.75, 0, 0.1, Math.PI / 2), steel));
  scene.add(g);
  const t =
    tr.P.findIndex((a, k) => k > 60 && a[1] < p[1] + 0.1 && a[0] > M.left - 0.4 && a[2] > -0.6) * STEP;
  w.jams.gate = { t: t - 0.05, on: false };
  let a = 0;
  acts.push((dt) => {
    a += ((w.jams.gate.on ? 0 : 0.9) - a) * Math.min(1, dt * 14);
    arm.rotation.z = -a;
  });
}
