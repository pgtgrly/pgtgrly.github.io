/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing, on a plantain leaf.
import { lots, R } from '../floor/flowers.js';
import { paint, ball, painted, mesh, leaf, leafStuff } from '../floor/things.js';
import { phone, scene } from '../stage.js';
import { live } from '../live.js';
import { letters } from '../line/pour.js';
import { $ } from '../page.js';
import { lamp } from '../floor/lamps.js';

const drops = lots(paint(ball(1, 14, 10), '#0b1a0a', 0.02), painted({}), 70);
let leafMesh = null;
export function writing(p) {
  const small = phone(),
    b = p.box('.leaf'),
    U = live.U,
    X = live.plan.X * U,
    Z = live.plan.Z * U;
  letters(p, $('h2', p.el));
  if (leafMesh) {
    scene.remove(leafMesh);
    leafMesh.geometry.dispose();
  }
  leafMesh = mesh(
    small ? leaf(b.h, b.w, true) : leaf(b.w, b.h, false),
    small ? (writing.a ||= leafStuff(true)) : (writing.b ||= leafStuff(false)),
  );
  leafMesh.position.set(b.x, 0, b.z);
  if (small) leafMesh.rotation.y = Math.PI / 2;
  else leafMesh.rotation.y = 0.012;
  scene.add(leafMesh);
  for (let i = 0; i < 46; i++) {
    const s = R() < 0.5 ? -1 : 1,
      x = b.x + (R() - 0.5) * b.w * 0.86,
      z = b.z + s * b.h * (small ? 0.5 : 0.33 + R() * 0.12) * (small ? R() : 1),
      r = 0.0022 + R() * R() * 0.005;
    drops.put(x, 0.008 + r * 0.3, z, 0, 0, 0, r, r * 0.62, r);
  }
  if (!small) {
    for (const [x, z, t] of [
      [-1, -0.95, 0.7],
      [1, -0.95, -0.7],
      [-1, 0.95, 2.3],
      [1, 0.95, -2.3],
    ])
      lamp(p.x + X * x, p.y + Z * z, { turn: t, r: 0.044 });
  } else
    for (const s of [-1, 1])
      lamp(p.x + X * 0.84 * s, p.y - Z * 1.04, { turn: -0.6 * s, r: 0.032, power: 0.5 });
}
