/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A moth at the tall lamp.
import { geo, T, paint, painted } from '../floor/things.js';
import { scene, lamps, time } from '../stage.js';
import { live } from '../live.js';

const moth = (() => {
  const g = geo(
    [
      0, 0, -0.6, 0, 0, 0.5, 1, 0.1, 0.5, 0.95, 0.1, -0.35, 0, 0, -0.6, 0, 0, 0.5, -1, 0.1, 0.5, -0.95, 0.1,
      -0.35,
    ],
    null,
    [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6],
  );
  g.computeVertexNormals();
  const m = new T.Mesh(paint(g, '#b9a483', 0.9), painted({ side: T.DoubleSide }));
  m.visible = false;
  scene.add(m);
  return m;
})();
export function flutter() {
  const l = lamps.find((l) => l.kind !== 'clay');
  if (!l || l.k < 0.5 || live.morning > 0.2) {
    moth.visible = false;
    live.movers = [];
    return;
  }
  const t = time.value,
    r = l.r * (0.36 + 0.1 * Math.sin(t * 0.9)),
    A = t * 2.6 + Math.sin(t * 1.7) * 1.2,
    x = l.x + Math.cos(A) * r,
    z = l.z + Math.sin(A) * r,
    y = l.r * (0.92 + 0.16 * Math.sin(t * 2.3));
  moth.visible = true;
  moth.position.set(x, y, z);
  const f = Math.abs(Math.sin(t * 31));
  moth.scale.set(0.014 * (0.35 + 0.65 * f), 0.014 * (1 + 4 * (1 - f)), 0.014);
  moth.rotation.y = -A;
  live.movers = [[x, y - 0.02, z, 0.006]];
}
