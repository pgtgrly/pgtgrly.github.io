/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 3: the wheel. It has a cup for every marble that comes down.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { at, box, can, mesh, join, Many, ring, turn } from '../kit/geo.js';
import { GAP } from '../run/track.js';
import { WALL } from '../run/lay.js';

export function wheel(w, { rod, brass, steel, walnutV }) {
  const { M, scene, acts, hear } = w;
  const { x, y, rad, cups, w: om, a0, t0 } = M.wheel,
    g = new T.Group();
  g.position.set(x, y, 0);
  const rim = [];
  for (const z of [-0.42, 0.9]) rim.push(at(ring(rad - 0.55, 0.11, 90, 10), 0, 0, z));
  g.add(mesh(join(rim), brass));
  const sp = new Many(at(box(0.34, rad * 2 - 1.1, 0.22, 0.06), 0, 0, 0), walnutV, 9);
  for (let i = 0; i < 9; i++) sp.put(0, 0, i % 2 ? 0.1 : 0.3, 0, 0, (i / 9) * Math.PI);
  g.add(
    sp.done().mesh,
    mesh(
      at(
        turn(
          [
            [0, -0.9],
            [1.1, -0.9],
            [1.2, -0.7],
            [1.05, 0.3],
            [0.7, 0.8],
            [0.5, 1.3],
            [0.2, 1.45],
            [0, 1.45],
          ],
          36,
        ),
        0,
        0,
        0.1,
        Math.PI / 2,
      ),
      brass,
    ),
  );
  const cup = new Many(
      turn(
        [
          [0.0, -0.44],
          [0.24, -0.4],
          [0.4, -0.22],
          [0.46, 0.02],
          [0.42, 0.02],
          [0.36, -0.2],
          [0.2, -0.36],
          [0, -0.38],
        ],
        22,
      ),
      brass,
      cups,
    ),
    arms = new Many(can(0.05, 0.05, 0.9, 8), steel, cups);
  g.add(cup.mesh, arms.mesh);
  scene.add(g);
  rod([x, y, 0], [x, y, WALL], 0.22, steel);
  acts.push(() => {
    const ph = a0 - om * ((w.clock - t0) % GAP),
      roll = -om * w.clock;
    for (const o of g.children) if (o !== cup.mesh && o !== arms.mesh) o.rotation.z = roll;
    for (let i = 0; i < cups; i++) {
      const a = ph + (i / cups) * TAU,
        cx = Math.cos(a) * rad,
        cy = Math.sin(a) * rad,
        tip = Math.cos(a) > 0 && Math.sin(a) < -0.85 ? -0.9 : 0;
      cup.put(cx, cy - 0.02, 0.25, 0, 0, tip, 1, 1, 1, i);
      arms.put(
        Math.cos(a) * (rad - 0.45),
        Math.sin(a) * (rad - 0.45),
        0.25,
        0,
        0,
        a + Math.PI / 2,
        1,
        1,
        1,
        i,
      );
    }
    cup.done();
    arms.done();
  });
  acts.at(-1)();
  hear.push({ t: t0, f: () => w.noise('cup', { pan: x / 16, gain: 0.5 }) });
}
