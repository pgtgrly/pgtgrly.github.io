/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch knows the way. He trots ahead along the brass line with a lantern in his mouth, sits down where there is something to
// see, looks back until you have come after him, and is beside himself when the star wakes up.
import * as T from './kit/three.min.js';
import { can, join, mesh, at } from './kit/geo.js';
import { fetch } from './kit/mascot.js';
import { mix, smooth } from './kit/shape.js';
import { box } from './lean.js';
import { U } from './stone.js';

const ROAD = 0.38, // how high the top of the road lies over the water
  PACE = 11; // metres a second at a trot

// where he waits: [from which stop, to which, x, height, z, what he faces]. No place means that he isn't there
const WAITS = [
  [0.45, 1.5, 1.15, ROAD, null, 'you'],
  [1.5, 2.52, -1.2, ROAD, 120.8, 'you'],
  [2.52, 3.42, 40.2, 0.04, 97.4, 'you'],
  [4.5, 5.42, 1.2, ROAD, 67, 'star'],
];

export function guide(w) {
  const { M } = w,
    dog = fetch({
      mat: new T.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.42,
        clearcoat: 0.5,
        clearcoatRoughness: 0.25,
      }),
    }),
    g = dog.group,
    lantern = new T.Group();
  g.scale.setScalar(1.35);
  // the lantern hangs level, whatever his head does
  lantern.add(
    mesh(
      join([
        at(can(0.12, 0.15, 0.05, 8, false), 0, -0.42, 0),
        at(can(0.05, 0.14, 0.09, 8, false), 0, -0.04, 0),
        at(new T.TorusGeometry(0.09, 0.014, 5, 12), 0, 0.07, 0),
        ...[0, 1, 2, 3].map((i) =>
          at(box(0.018, 0.36, 0.018), Math.cos(i * 1.571) * 0.115, -0.23, Math.sin(i * 1.571) * 0.115),
        ),
      ]),
      M.gold,
    ),
  );
  const flame = new T.Mesh(can(0.075, 0.075, 0.27, 8, false), new T.MeshBasicMaterial());
  flame.position.y = -0.23;
  lantern.add(flame);
  dog.joints.head.add(lantern);
  lantern.position.set(0, -0.12, 0.6);
  g.visible = false;
  w.scene.add(g);

  const to = new T.Vector3();
  let run = 0;
  w.every((dt, u) => {
    const wait = WAITS.find(([a, b]) => u >= a && u < b);
    if (!wait) {
      g.visible = false;
      return;
    }
    const [, , x, y, z, faces] = wait;
    to.set(x, y, z ?? Math.max(119, w.P.z - 15.5));
    let far = g.position.distanceTo(to);
    // he was somewhere else altogether: let him come from a little way off
    if (!g.visible || far > 30) {
      g.position.copy(to);
      if (!w.still && z !== null) g.position.z += faces === 'star' ? 9 : 0;
      far = g.position.distanceTo(to);
      g.visible = true;
    }
    run = far > (run ? 0.12 : 1.2) ? 1 : 0;
    let turn;
    if (run) {
      const step = Math.min(far, dt * PACE * smooth(0, 2.5, far + 0.4));
      turn = Math.atan2(to.x - g.position.x, to.z - g.position.z);
      g.position.lerp(to, step / far);
    } else
      turn =
        faces === 'star' && !w.star2.on ? Math.PI : Math.atan2(w.P.x - g.position.x, w.P.z - g.position.z);
    const off = Math.atan2(Math.sin(turn - g.rotation.y), Math.cos(turn - g.rotation.y));
    g.rotation.y += off * (w.still ? 1 : Math.min(1, dt * 7));
    dog
      .pose(run ? 'trot' : w.star2.on && u > 4 && w.star2.t < 9 ? 'bow' : 'sit')
      .look(Math.sin(w.t * 0.5) * 0.25, 0)
      .tick(dt || 0.5);
    const { head, body } = dog.joints;
    lantern.rotation.set(
      -head.rotation.x - body.rotation.x + Math.sin(w.t * (run ? 9 : 1.7)) * (run ? 0.16 : 0.05),
      0,
      0,
    );
    const flick = 0.88 + 0.08 * Math.sin(w.t * 11) + 0.04 * Math.sin(w.t * 27 + 1);
    flame.material.color.setRGB(5.2 * flick, 2.7 * flick, 0.85 * flick);
    // the foundry's fire has nothing to do out here, so its light goes with him
    lantern.getWorldPosition(w.forge.position).y -= 0.2;
    w.forge.intensity = mix(7.5, 3, U.uWake.value) * flick;
  });
  return dog;
}
