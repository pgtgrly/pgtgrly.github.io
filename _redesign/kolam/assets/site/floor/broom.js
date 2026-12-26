/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Washing the floor, with a broom of coconut sticks and a bucket of water.
import { rng, TAU, paint, pipe, V, at, T, mesh, join, painted } from './things.js';
import { scene, F, view, every, flour, time, air } from '../stage.js';
import { tomorrow } from '../tick.js';
import { still, clamp } from '../page.js';
import { sound } from '../voice.js';
import { scare } from '../animals/sparrows.js';
import { places } from '../line/place.js';

const broom = (() => {
  const r = rng(9),
    P = [];
  for (let i = 0; i < 74; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 0.02,
      f = 3 + r() * 1.4,
      l = 0.4 + r() * 0.1;
    P.push(
      paint(
        pipe(
          [
            V(Math.cos(a) * d * 0.5, 0, 0.12),
            V(Math.cos(a) * d, Math.sin(a) * d, 0),
            V(Math.cos(a) * d * f, Math.sin(a) * d * 1.2, -l * 0.6),
            V(Math.cos(a) * d * f * 1.5 + (r() - 0.5) * 0.02, Math.sin(a) * d - 0.02, -l),
          ],
          (t) => 0.0016 * (1 - t * 0.6),
          4,
          6,
        ),
        r() < 0.3 ? '#a98650' : '#7a5a30',
        0.7,
      ),
    );
  }
  P.push(paint(at(new T.CylinderGeometry(0.022, 0.022, 0.05, 18), 0, 0, 0.03, Math.PI / 2), '#9c2430', 0.8));
  const m = mesh(join(P), painted({ side: T.DoubleSide }));
  m.visible = false;
  scene.add(m);
  return m;
})();
const water = { on: false };
let washButton;
export function washFloor(button) {
  washButton = button;
  if (water.on) return;
  if (water.clean) {
    water.clean = false;
    F.uSweep.value.w = 0;
    washButton.textContent = 'Wash the floor';
    tomorrow();
    return;
  }
  if (still) {
    tomorrow();
    return;
  }
  water.on = true;
  water.t = 0;
  water.k = Math.max(1, view.h / 1.3);
  water.from = view.z - view.h * 0.5 - 0.1;
  water.to = view.z + view.h * 0.5 + 0.6 * water.k;
  water.z = water.wiped = water.from;
  sound.play('wash');
  scare(view.x, view.z, 99);
}
every.push((dt) => {
  const s = F.uSweep.value;
  if (water.clean) {
    s.z += dt;
    s.w = Math.max(0, s.w - dt * 0.4);
  }
  if (!water.on) return;
  water.t += dt;
  s.z += dt;
  const span = water.to - water.from,
    k = clamp(water.t / 3.8),
    z = (water.z = water.from + span * k),
    back = z - 0.3;
  s.set(0, z, s.z, 1);
  {
    const n = 64,
      dx = (view.w * 1.1) / n;
    for (let i = 0; i < n; i++) {
      const x = view.x - view.w * 0.55 + i * dx,
        q = 0.07 * Math.sin(x * 6.1 + 1) + 0.035 * Math.sin(x * 17.3) + 0.012 * Math.sin(x * 61) - 0.02;
      flour.wipe(x, water.wiped - 0.01 + q, x + dx, back + q);
    }
  }
  for (const p of places) for (const j of p.jobs) j.over = true;
  water.wiped = back;
  const x = Math.sin(water.t * 5.2) * view.w * 0.36,
    vx = Math.cos(water.t * 5.2);
  broom.visible = z < view.z + view.h * 0.5 + 0.3;
  broom.scale.setScalar(Math.min(2.2, water.k));
  broom.position.set(x, 0.035, z + 0.36 * water.k);
  broom.rotation.set(-0.12, -vx * 0.55, vx * 0.2);
  const t = time.value;
  for (let i = 0; i < 40; i++) {
    const q = view.x + (Math.random() - 0.5) * view.w;
    air.add(
      t,
      0.3 + Math.random() * 0.2,
      q,
      0.006,
      z - Math.random() * 0.04,
      (Math.random() - 0.5) * 0.4,
      0.3 + Math.random() * 0.7,
      0.3 + Math.random() * 0.5,
      0.7,
      0.78,
      0.85,
    );
  }
  for (let i = 0; i < 18; i++)
    air.add(
      t,
      0.35,
      x + (Math.random() - 0.5) * 0.12,
      0.01,
      z - 0.03,
      vx * (0.6 + Math.random()),
      0.3 + Math.random() * 0.8,
      0.2 + Math.random() * 0.4,
      0.7,
      0.78,
      0.85,
    );
  if (k >= 1) {
    water.on = false;
    water.clean = true;
    broom.visible = false;
    washButton.textContent = 'See tomorrow’s floor';
  }
});
