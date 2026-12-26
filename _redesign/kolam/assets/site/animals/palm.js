/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The palm at the edge of the yard is never seen, only its shadow.
import { rng, geo, T, V } from '../floor/things.js';
import { scene, F, time, phone } from '../stage.js';
import { now } from '../hours.js';
import { live } from '../live.js';
import { still } from '../page.js';

const frond = (() => {
    const P = [],
      I = [],
      q = (a, b, c, d) => {
        const o = P.length / 3;
        P.push(...a, ...b, ...c, ...d);
        I.push(o, o + 1, o + 2, o, o + 2, o + 3);
      },
      r = rng(3);
    for (let i = 0; i < 40; i++) {
      const t = i / 40,
        y = t * 1.5,
        bx = 0.2 * t * t,
        l = (0.36 * Math.sin(Math.PI * Math.min(0.97, 0.16 + t * 0.86)) + 0.03) * (0.9 + r() * 0.2);
      q(
        [bx - 0.01 * (1 - t), y, 0],
        [bx + 0.01 * (1 - t), y, 0],
        [0.2 * (t + 0.026) ** 2 + 0.009 * (1 - t), y + 0.04, 0],
        [0.2 * (t + 0.026) ** 2 - 0.009 * (1 - t), y + 0.04, 0],
      );
      for (const s of [-1, 1]) {
        const a = 0.62 + t * 0.35 + (r() - 0.5) * 0.14,
          ex = bx + s * l * Math.cos(a * 0.8),
          ey = y + l * Math.sin(a),
          wd = 0.011;
        q(
          [bx, y - wd, 0],
          [bx + s * l * 0.5, (y + ey) / 2 - wd - 0.006, 0],
          [ex, ey, 0],
          [bx + s * l * 0.45, (y + ey) / 2 + wd, 0],
        );
      }
    }
    const g = geo(P, null, I),
      m = new T.InstancedMesh(
        g,
        new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }),
        6,
      );
    m.castShadow = true;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  })(),
  M = new T.Matrix4(),
  X = V(),
  Z = V();
export function palm() {
  frond.visible = now.sun[0] > 0.01;
  if (!live.supper) frond.visible = false;
  if (!frond.visible) return;
  const { rx: h, rz: v, z: z0 } = live.supper,
    d = F.uSunD.value,
    t = time.value,
    K = Math.min(1, h / 2),
    S = [
      [h * 1.06, -v * (phone() ? 1.3 : 1.15), 2.5, 1.7 * K],
      [h * 1.28, v * (phone() ? 0.85 : 0.3), 2.2, 1.5 * K],
      [h * 0.55, -v * 1.55, 2.8, 1.3 * K],
      [-h * 0.75, -v * 1.55, 2.6, 1.4 * K],
      [h * 1.3, v * 1.0, 2.6, 1.4 * K],
      [-h * 1.25, v * 0.2, 0.5, 1.2 * K],
    ];
  X.set(d.z, 0, -d.x).normalize();
  S.forEach(([x, z, a, k], i) => {
    const sw = still ? 0 : 0.05 * Math.sin(t * 0.7 + i * 2) + 0.02 * Math.sin(t * 1.9 + i),
      A = a + sw,
      c = Math.cos(A),
      s = Math.sin(A);
    /* laid out on the floor first, then pushed back along the light */ const u1 = V(c, 0, s).multiplyScalar(
        k,
      ),
      u2 = V(-s, 0, c).multiplyScalar(k),
      up = (q) => {
        const a = q.dot(d),
          r = q.clone().addScaledVector(d, -a);
        return r;
      },
      ux = up(u1),
      uy = up(u2);
    Z.copy(d);
    M.makeBasis(ux, uy, Z).setPosition(x + d.x * 2.9, d.y * 2.9, z0 + z + d.z * 2.9);
    frond.setMatrixAt(i, M);
  });
  frond.instanceMatrix.needsUpdate = true;
}
